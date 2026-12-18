import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, CreditCard, MapPin, Loader2 } from 'lucide-react'
import { useShopListStore } from '../store/shopListStore.js'
import { useSettingsStore } from '../store/settingsStore.js'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'
import { sanitizeListItems } from '../lib/orderPayload.js'
import { openPaystackCheckout, getPaystackPublicKey } from '../lib/paystack.js'

export default function FulfilOrderPage() {
  const navigate = useNavigate()
  const { items, getSubtotal, clearList } = useShopListStore()
  const hasCustomItems = items.some((item) => item.isCustom)
  const { freeDelivery, deliveryPercentage, promoActive, discountPercent, calculateDeliveryFee, calculateDiscount, calculateGrandTotal, getEffectiveDeliveryPercentage, loadFromApi } =
    useSettingsStore()

  useEffect(() => { loadFromApi() }, [loadFromApi])

  /**
   * Session key for pending Paystack after order create.
   * - New fulfilment (shop list has items): clear session → always show delivery form
   * - Empty list + saved pending payment: restore success screen (return from Paystack)
   * - Paid: clear session
   */
  useEffect(() => {
    const KEY = 'dadiyatta-last-payment'
    try {
      const raw = sessionStorage.getItem(KEY)
      if (!raw) return

      // Starting a new order with items in the list → discard old payment session
      if (items.length > 0) {
        sessionStorage.removeItem(KEY)
        return
      }

      const saved = JSON.parse(raw)
      if (!saved?.orderRef) {
        sessionStorage.removeItem(KEY)
        return
      }

      // Empty cart + saved session = user may be returning from Paystack
      setOrderId(saved.orderId || null)
      setOrderRef(saved.orderRef)
      setOrderTotal(Number(saved.orderTotal) || 0)
      setPaymentUrl(saved.paymentUrl || '')
      setAccessCode(saved.accessCode || '')
      setPayPublicKey(saved.publicKey || '')
      setSubmitted(true)
      setSubmitNote(
        saved.paymentUrl
          ? 'Continue payment with Paystack if needed.'
          : 'Order saved. You can track it below.'
      )
      if (saved.fullName || saved.phone) {
        setForm((prev) => ({
          ...prev,
          fullName: saved.fullName || prev.fullName,
          phone: saved.phone || prev.phone,
          email: saved.email || prev.email,
        }))
      }
    } catch {
      try {
        sessionStorage.removeItem('dadiyatta-last-payment')
      } catch {
        /* ignore */
      }
    }
  }, [items.length])

  const subtotal = getSubtotal()
  const discount = calculateDiscount(subtotal)
  const afterDiscount = Math.max(0, subtotal - discount)
  const deliveryFee = calculateDeliveryFee(afterDiscount)
  const grandTotal = calculateGrandTotal(subtotal)

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    whatsapp: '',
    address: '',
    landmark: '',
    area: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [paying, setPaying] = useState(false)
  const [orderRef, setOrderRef] = useState('')
  const [orderId, setOrderId] = useState(null)
  const [submitNote, setSubmitNote] = useState('')
  const [paymentUrl, setPaymentUrl] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [accessCode, setAccessCode] = useState('')
  const [payPublicKey, setPayPublicKey] = useState('')
  const [orderTotal, setOrderTotal] = useState(0)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const validate = () => {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required'
    if (!form.phone.trim()) next.phone = 'Phone number is required'
    else if (!/^[0-9+\s-]{10,15}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number'
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address'
    }
    if (!form.address.trim()) next.address = 'Delivery address is required'
    if (!form.area.trim()) next.area = 'Area is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const startPaystack = async ({
    orderMongoId,
    reference,
    amount,
    customerPhone,
    customerName,
    authUrl,
    access_code,
    publicKey,
  }) => {
    setPaying(true)
    setPaymentStatus('opening')
    try {
      const digits = String(customerPhone).replace(/\D/g, '') || 'guest'
      const email =
        (form.email && form.email.trim()) ||
        `customer.${digits}@dadiyatta.com`
      const response = await openPaystackCheckout({
        email,
        amount,
        reference,
        accessCode: access_code,
        publicKey: publicKey || getPaystackPublicKey(),
        authorizationUrl: authUrl || undefined,
        metadata: {
          orderId: orderMongoId,
          orderReference: reference,
          customerName,
          customerPhone,
        },
        onSuccess: async (res) => {
          setPaymentStatus('verifying')
          try {
            const verify = await api.verifyPayment(res.reference || reference)
            if (verify.paymentStatus === 'success' || verify.order?.paymentStatus === 'paid') {
              setPaymentStatus('paid')
              setSubmitNote('Payment successful. Order confirmed.')
              try {
                sessionStorage.removeItem('dadiyatta-last-payment')
              } catch {
                /* ignore */
              }
            } else {
              setPaymentStatus('pending')
              setSubmitNote('Payment recorded. Awaiting confirmation.')
            }
          } catch (verr) {
            setPaymentStatus('pending')
            setSubmitNote(
              `Payment completed in Paystack. Verification pending: ${verr.message || ''}`
            )
          }
        },
      })

      if (response?.redirected) {
        setPaymentStatus('redirecting')
        setSubmitNote('Redirecting to Paystack secure checkout…')
        if (authUrl) setPaymentUrl(authUrl)
        return
      }
      if (response?.closed && paymentStatus !== 'paid') {
        setPaymentStatus('closed')
        setSubmitNote('Payment window closed. You can pay later with the link below.')
        if (authUrl) setPaymentUrl(authUrl)
      }
    } catch (err) {
      setPaymentStatus('failed')
      setSubmitNote(err.message || 'Could not open Paystack. Use the payment link if available.')
      if (authUrl) setPaymentUrl(authUrl)
    } finally {
      setPaying(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
  if (hasCustomItems) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">Fulfil not available</h1>
        <p className="text-[rgb(var(--muted-foreground))] mb-6 max-w-md mx-auto">
          Your shop list includes custom items. Please use Submit as Quote so a sales representative can confirm prices before fulfilment.
        </p>
        <Link to="/quote" className="inline-flex px-6 py-3 rounded-xl bg-primary text-white font-semibold">
          Submit as Quote
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
      navigate('/shop-list')
      return
    }
    if (!validate()) return

    setSubmitting(true)
    setSubmitNote('')
    setPaymentUrl('')
    setPaymentStatus('')
    setAccessCode('')

    const payload = {
      customer: { ...form },
      items: sanitizeListItems(items),
      subtotal,
      deliveryFee,
      deliveryPercentage: freeDelivery ? 0 : getEffectiveDeliveryPercentage(),
      freeDelivery,
      grandTotal,
    }

    try {
      const data = await api.createOrder(payload)
      const order = data.order
      setOrderRef(order.reference)
      setOrderTotal(Number(order.grandTotal) || grandTotal)
      setOrderId(order._id)
      setSubmitNote('Order saved on server')
      setSubmitted(true)
      clearList()

      let initResult = null
      try {
        initResult = await api.initPayment({ orderId: order._id, email: form.email.trim() || undefined })
        const payUrl = initResult.authorization_url || ''
        if (payUrl) {
          setPaymentUrl(payUrl)
          try {
            sessionStorage.setItem(
              'dadiyatta-last-payment',
              JSON.stringify({
                orderId: order._id,
                orderRef: order.reference,
                orderTotal: order.grandTotal,
                paymentUrl: payUrl,
                accessCode: initResult.access_code || '',
                publicKey: initResult.publicKey || '',
                fullName: form.fullName,
                phone: form.phone,
                email: form.email,
              })
            )
          } catch {
            /* ignore */
          }
        }
        if (initResult.access_code) setAccessCode(initResult.access_code)
        if (initResult.publicKey) setPayPublicKey(initResult.publicKey)

        // Brief pause so "Open Paystack Link" can render before mobile redirect
        await new Promise((r) => setTimeout(r, 150))

        await startPaystack({
          orderMongoId: order._id,
          reference: initResult.reference || order.reference,
          amount: order.grandTotal,
          customerPhone: form.phone,
          customerName: form.fullName,
          authUrl: payUrl,
          access_code: initResult.access_code,
          publicKey: initResult.publicKey,
        })
      } catch (payErr) {
        setSubmitNote(
          `Order saved. Payment setup: ${payErr.message || 'Paystack not fully configured'}. You can still track your order.`
        )
        if (initResult?.authorization_url) setPaymentUrl(initResult.authorization_url)
      }
    } catch (err) {
      const ref = 'DY' + Date.now().toString().slice(-8)
      const orderPayload = {
        type: 'fulfil',
        reference: ref,
        customer: { ...form },
        items: payload.items,
        subtotal,
        deliveryFee,
        deliveryPercentage: freeDelivery ? 0 : getEffectiveDeliveryPercentage(),
        freeDelivery,
        grandTotal,
        createdAt: new Date().toISOString(),
        status: 'received',
        paymentStatus: 'pending',
      }
      const existing = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]')
      existing.unshift(orderPayload)
      localStorage.setItem('dadiyatta-orders', JSON.stringify(existing))
      setOrderRef(ref)
      setSubmitNote(
        err.message
          ? `API unavailable (${err.message}). Order saved locally — payment requires the server.`
          : 'API unavailable. Order saved locally.'
      )
      setSubmitted(true)
      clearList()
    } finally {
      setSubmitting(false)
    }
  }

  const retryPayment = async () => {
    if (!orderId && !orderRef) return
    setPaying(true)
    setSubmitNote('')
    setPaymentStatus('opening')
    try {
      let initResult
      if (orderId) {
        // Always re-initialize so Paystack gets a fresh unique reference
        initResult = await api.initPayment({ orderId, email: form.email.trim() || undefined })
        if (initResult?.authorization_url) setPaymentUrl(initResult.authorization_url)
        if (initResult?.access_code) setAccessCode(initResult.access_code)
        if (initResult?.publicKey) setPayPublicKey(initResult.publicKey)
      }
      await startPaystack({
        orderMongoId: orderId,
        reference: initResult?.reference || orderRef,
        amount: Number(initResult?.amount) || orderTotal || grandTotal,
        customerPhone: form.phone,
        customerName: form.fullName,
        authUrl: initResult?.authorization_url || paymentUrl,
        access_code: initResult?.access_code || accessCode,
        publicKey: initResult?.publicKey || payPublicKey,
      })
      if (initResult?.authorization_url) setPaymentUrl(initResult.authorization_url)
    } catch (err) {
      setSubmitNote(err.message || 'Could not restart payment')
    } finally {
      setPaying(false)
    }
  }

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-primary/10 flex items-center justify-center">
            {paymentStatus === 'paid' ? (
              <CheckCircle2 className="w-10 h-10 text-primary" />
            ) : paying ? (
              <Loader2 className="w-10 h-10 text-primary animate-spin" />
            ) : (
              <CheckCircle2 className="w-10 h-10 text-primary" />
            )}
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">
            {paymentStatus === 'paid' ? 'Payment Successful!' : 'Order Received!'}
          </h1>
          <p className="text-[rgb(var(--muted-foreground))] mb-1">
            Thank you, {form.fullName.split(' ')[0] || 'customer'}.
          </p>
          <p className="text-sm font-medium mb-2">
            Order Reference: <span className="text-primary">{orderRef}</span>
          </p>
          <p className="text-[rgb(var(--muted-foreground))] mb-2">
            Grand Total: <strong className="text-primary">{formatPrice(orderTotal || grandTotal)}</strong>
          </p>
          {paymentStatus && (
            <p className="text-xs font-medium uppercase tracking-wide mb-2 text-[rgb(var(--muted-foreground))]">
              Payment: {paymentStatus}
            </p>
          )}
          {submitNote && (
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-4">{submitNote}</p>
          )}
          <div className="flex flex-col gap-3 justify-center">
            {paymentStatus !== 'paid' && orderId && (
              <button
                type="button"
                onClick={retryPayment}
                disabled={paying}
                className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {paying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Opening Paystack...
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Pay with Paystack
                  </>
                )}
              </button>
            )}
            <Link
              to={`/track?ref=${orderRef}`}
              className="px-6 py-3 rounded-xl border border-[rgb(var(--border))] font-semibold hover:bg-[rgb(var(--muted))] transition-colors"
            >
              Track Order
            </Link>
            <Link
              to="/"
              className="px-6 py-3 rounded-xl border border-[rgb(var(--border))] font-semibold hover:bg-[rgb(var(--muted))] transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  
  if (hasCustomItems) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">Fulfil not available</h1>
        <p className="text-[rgb(var(--muted-foreground))] mb-6 max-w-md mx-auto">
          Your shop list includes custom items. Please use Submit as Quote so a sales representative can confirm prices before fulfilment.
        </p>
        <Link to="/quote" className="inline-flex px-6 py-3 rounded-xl bg-primary text-white font-semibold">
          Submit as Quote
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">No items in your list</h1>
        <p className="text-[rgb(var(--muted-foreground))] mb-6">
          Add products to your Shop List before fulfilling an order.
        </p>
        <Link to="/shop" className="inline-flex px-6 py-3 rounded-xl bg-primary text-white font-semibold">
          Go to Shop
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      <Link
        to="/shop-list"
        className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shop List
      </Link>

      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">Fulfil Order</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Delivery details, then Paystack payment
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4 mb-6">
          <h3 className="font-semibold text-sm mb-3">Order Summary ({items.length} items)</h3>
          <div className="space-y-2 max-h-36 overflow-y-auto mb-3">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-[rgb(var(--muted-foreground))] truncate pr-2">
                  {item.quantity}× {item.name}
                </span>
                <span className="font-medium shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-[rgb(var(--border))] pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-[rgb(var(--muted-foreground))]">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[rgb(var(--muted-foreground))]">Delivery</span>
              <span>
                {freeDelivery ? (
                  <span className="text-primary font-medium">Free Delivery</span>
                ) : (
                  formatPrice(deliveryFee)
                )}
              </span>
            </div>
            <div className="flex justify-between font-heading font-bold text-base pt-1">
              <span>Grand Total</span>
              <span className="text-primary">{formatPrice(grandTotal)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <MapPin className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-sm">Delivery Details</h3>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Your full name"
              className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="0803 000 0000"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Email <span className="text-[rgb(var(--muted-foreground))] font-normal">(recommended for Paystack)</span>
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
              <p className="text-[11px] text-[rgb(var(--muted-foreground))] mt-1">
                If empty, we use a valid proxy email from your phone for Paystack only.
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">WhatsApp Number</label>
              <input
                type="tel"
                name="whatsapp"
                value={form.whatsapp}
                onChange={handleChange}
                placeholder="Same as phone if empty"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">
              Full Delivery Address <span className="text-red-500">*</span>
            </label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={2}
              placeholder="House number, street, estate..."
              className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
            />
            {errors.address && <p className="text-xs text-red-500 mt-1">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Area / City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="area"
                value={form.area}
                onChange={handleChange}
                placeholder="e.g. Lekki, Yaba, Abuja..."
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              {errors.area && <p className="text-xs text-red-500 mt-1">{errors.area}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Landmark</label>
              <input
                type="text"
                name="landmark"
                value={form.landmark}
                onChange={handleChange}
                placeholder="Near shop, church, bus stop..."
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Delivery Notes</label>
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows={2}
              placeholder="Gate code, call on arrival, etc."
              className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || paying}
            className="w-full py-4 rounded-2xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {submitting || paying ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {submitting ? 'Creating order...' : 'Opening Paystack...'}
              </>
            ) : (
              <>
                <CreditCard className="w-5 h-5" />
                Place Order & Pay · {formatPrice(grandTotal)}
              </>
            )}
          </button>
          <p className="text-center text-xs text-[rgb(var(--muted-foreground))]">
            Secure payment via Paystack (card, bank, USSD). Test keys work in test mode.
          </p>
        </form>
      </div>
    </div>
  )
}
