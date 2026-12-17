import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, FileText } from 'lucide-react'
import { useShopListStore } from '../store/shopListStore.js'
import { useSettingsStore } from '../store/settingsStore.js'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'
import { sanitizeListItems } from '../lib/orderPayload.js'

export default function QuotePage() {
  const navigate = useNavigate()
  const { items, getSubtotal, clearList } = useShopListStore()
  const { freeDelivery, deliveryPercentage, promoActive, discountPercent, calculateDeliveryFee, calculateDiscount, calculateGrandTotal, getEffectiveDeliveryPercentage, loadFromApi } =
    useSettingsStore()

  useEffect(() => { loadFromApi() }, [loadFromApi])

  const subtotal = getSubtotal()
  const discount = calculateDiscount(subtotal)
  const afterDiscount = Math.max(0, subtotal - discount)
  const deliveryFee = calculateDeliveryFee(afterDiscount)
  const grandTotal = calculateGrandTotal(subtotal)

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    whatsapp: '',
    area: '',
    preferredTime: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitNote, setSubmitNote] = useState('')
  const [quoteRef, setQuoteRef] = useState('')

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
    if (!form.area.trim()) next.area = 'Area / location is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (items.length === 0) {
      navigate('/shop-list')
      return
    }
    if (!validate()) return

    setSubmitting(true)
    setSubmitNote('')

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
      const data = await api.createQuote(payload)
      setQuoteRef(data.quote?.reference || '')
      setSubmitNote('Saved to server')
      setSubmitted(true)
      clearList()
    } catch (err) {
      const quotePayload = {
        type: 'quote',
        reference: 'Q' + Date.now().toString().slice(-8),
        customer: { ...form },
        items: payload.items,
        subtotal,
        deliveryFee,
        deliveryPercentage: freeDelivery ? 0 : getEffectiveDeliveryPercentage(),
        freeDelivery,
        grandTotal,
        createdAt: new Date().toISOString(),
        status: 'received',
      }
      const existing = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]')
      existing.unshift(quotePayload)
      localStorage.setItem('dadiyatta-quotes', JSON.stringify(existing))
      setQuoteRef(quotePayload.reference)
      setSubmitNote(err.message ? `API unavailable (${err.message}). Saved locally.` : 'API unavailable. Saved locally.')
      setSubmitted(true)
      clearList()
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-primary/10 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Quote Submitted!</h1>
          <p className="text-[rgb(var(--muted-foreground))] mb-2">Thank you, {form.fullName.split(' ')[0]}.</p>
          {quoteRef && (
            <p className="text-sm font-medium mb-2">
              Reference: <span className="text-primary">{quoteRef}</span>
            </p>
          )}
          {submitNote && <p className="text-xs text-[rgb(var(--muted-foreground))] mb-2">{submitNote}</p>}
          <p className="text-[rgb(var(--muted-foreground))] mb-8">
            A sales representative will contact you shortly on <strong>{form.whatsapp || form.phone}</strong> to finalize your order.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/" className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-colors">Back to Home</Link>
            <Link to="/shop" className="px-6 py-3 rounded-xl border border-[rgb(var(--border))] font-semibold hover:bg-[rgb(var(--muted))] transition-colors">Continue Shopping</Link>
          </div>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="font-heading text-2xl font-bold mb-2">No items in your list</h1>
        <p className="text-[rgb(var(--muted-foreground))] mb-6">Add products to your Shop List before submitting a quote.</p>
        <Link to="/shop" className="inline-flex px-6 py-3 rounded-xl bg-primary text-white font-semibold">Go to Shop</Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      <Link to="/shop-list" className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5">
        <ArrowLeft className="w-4 h-4" />
        Back to Shop List
      </Link>

      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">Submit as Quote</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">A sales rep will call you to finalize</p>
          </div>
        </div>

        <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4 mb-6">
          <h3 className="font-semibold text-sm mb-3">Your List ({items.length} items)</h3>
          <div className="space-y-2 max-h-40 overflow-y-auto mb-3">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-[rgb(var(--muted-foreground))] truncate pr-2">{item.quantity}× {item.name}</span>
                <span className="font-medium shrink-0">{formatPrice(item.price * item.quantity)}</span>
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
              <span>{freeDelivery ? <span className="text-primary font-medium">Free</span> : formatPrice(deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-heading font-bold text-base pt-1">
              <span>Grand Total</span>
              <span className="text-primary">{formatPrice(grandTotal)}</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Full Name <span className="text-red-500">*</span></label>
            <input type="text" name="fullName" value={form.fullName} onChange={handleChange} placeholder="Your full name" className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            {errors.fullName && <p className="text-xs text-red-500 mt-1">{errors.fullName}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone Number <span className="text-red-500">*</span></label>
              <input type="tel" name="phone" value={form.phone} onChange={handleChange} placeholder="0803 000 0000" className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">WhatsApp Number</label>
              <input type="tel" name="whatsapp" value={form.whatsapp} onChange={handleChange} placeholder="Same as phone if empty" className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Area / Location <span className="text-red-500">*</span></label>
            <input type="text" name="area" value={form.area} onChange={handleChange} placeholder="e.g. Lekki Phase 1, Surulere, Ikeja GRA..." className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary" />
            {errors.area && <p className="text-xs text-red-500 mt-1">{errors.area}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Preferred Contact Time</label>
            <select name="preferredTime" value={form.preferredTime} onChange={handleChange} className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
              <option value="">Any time</option>
              <option value="morning">Morning (8am – 12pm)</option>
              <option value="afternoon">Afternoon (12pm – 4pm)</option>
              <option value="evening">Evening (4pm – 8pm)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Additional Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} placeholder="Any special instructions or requests..." className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none" />
          </div>

          <button type="submit" disabled={submitting} className="w-full py-4 rounded-2xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors disabled:opacity-60">
            {submitting ? 'Submitting...' : 'Submit Quote'}
          </button>
        </form>
      </div>
    </div>
  )
}
