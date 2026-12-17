import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  Search,
  Package,
  CheckCircle2,
  ShoppingBag,
  Truck,
  Home,
  Clock,
  Phone,
  MapPin,
} from 'lucide-react'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

const STATUS_STEPS = [
  { key: 'received', label: 'Received', icon: Package },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'shopping', label: 'Shopping', icon: ShoppingBag },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Home },
]

async function findOrder(ref) {
  if (!ref || !ref.trim()) return null
  const cleaned = ref.trim().toUpperCase()

  try {
    const data = await api.track(cleaned)
    if (data?.data) {
      return { ...data.data, source: data.type || 'order' }
    }
  } catch {
    // fall through to localStorage
  }

  const orders = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]')
  const quotes = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]')

  const fromOrders = orders.find(
    (o) => o.reference && o.reference.toUpperCase() === cleaned
  )
  if (fromOrders) return { ...fromOrders, source: 'order' }

  const fromQuotes = quotes.find(
    (q) =>
      (q.reference && q.reference.toUpperCase() === cleaned) ||
      (q.id && String(q.id).toUpperCase() === cleaned)
  )
  if (fromQuotes) return { ...fromQuotes, source: 'quote' }

  return null
}

function getStatusIndex(status) {
  const idx = STATUS_STEPS.findIndex((s) => s.key === status)
  return idx >= 0 ? idx : 0
}

export default function TrackPage() {
  const [searchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('ref') || '')
  const [result, setResult] = useState(null)
  const [searched, setSearched] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const ref = searchParams.get('ref')
    if (ref) {
      setQuery(ref)
      performSearch(ref)
    }
  }, [searchParams])

  const performSearch = async (value) => {
    setError('')
    setSearched(true)
    const found = await findOrder(value)
    if (found) {
      setResult(found)
    } else {
      setResult(null)
      setError('No order found with that reference. Please check and try again.')
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) {
      setError('Please enter your order reference')
      setSearched(false)
      setResult(null)
      return
    }
    performSearch(query)
  }

  const currentStatus = result?.status || 'received'
  const currentIndex = getStatusIndex(currentStatus)

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      <div className="max-w-2xl mx-auto">
        <h1 className="font-heading text-2xl md:text-3xl font-bold mb-1">Track Order</h1>
        <p className="text-sm text-[rgb(var(--muted-foreground))] mb-6">
          Enter the order reference you received after placing your order
        </p>

        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. DY12345678"
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary uppercase"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors shrink-0"
            >
              Track
            </button>
          </div>
          {error && <p className="text-sm text-red-500 mt-2">{error}</p>}
        </form>

        {searched && result && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
              <div className="flex items-start justify-between gap-3 mb-1">
                <div>
                  <p className="text-xs text-[rgb(var(--muted-foreground))] uppercase tracking-wide">
                    Order Reference
                  </p>
                  <p className="font-heading font-bold text-lg text-primary">
                    {result.reference || 'Quote'}
                  </p>
                </div>
                <span
                  className={cn(
                    'px-3 py-1 rounded-full text-xs font-semibold capitalize',
                    currentStatus === 'delivered'
                      ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400'
                      : 'bg-primary/10 text-primary'
                  )}
                >
                  {STATUS_STEPS[currentIndex]?.label || currentStatus}
                </span>
              </div>
              <p className="text-sm text-[rgb(var(--muted-foreground))]">
                {result.source === 'quote' ? 'Quote request' : 'Fulfil order'} •{' '}
                {result.createdAt
                  ? new Date(result.createdAt).toLocaleString('en-NG', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : ''}
              </p>
            </div>

            <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
              <h2 className="font-heading font-semibold mb-5">Status Timeline</h2>
              <div className="space-y-0">
                {STATUS_STEPS.map((step, index) => {
                  const Icon = step.icon
                  const isCompleted = index <= currentIndex
                  const isCurrent = index === currentIndex

                  return (
                    <div key={step.key} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                          className={cn(
                            'w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors',
                            isCompleted
                              ? 'bg-primary text-white'
                              : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                          )}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        {index < STATUS_STEPS.length - 1 && (
                          <div
                            className={cn(
                              'w-0.5 flex-1 min-h-[28px]',
                              index < currentIndex
                                ? 'bg-primary'
                                : 'bg-[rgb(var(--border))]'
                            )}
                          />
                        )}
                      </div>
                      <div className={cn('pb-6', index === STATUS_STEPS.length - 1 && 'pb-0')}>
                        <p
                          className={cn(
                            'font-medium text-sm',
                            isCurrent && 'text-primary',
                            !isCompleted && 'text-[rgb(var(--muted-foreground))]'
                          )}
                        >
                          {step.label}
                        </p>
                        {isCurrent && (
                          <p className="text-xs text-[rgb(var(--muted-foreground))] mt-0.5">
                            Current status
                          </p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {result.customer && (
              <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
                <h2 className="font-heading font-semibold mb-4">Details</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <Phone className="w-4 h-4 text-[rgb(var(--muted-foreground))] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-medium">{result.customer.fullName}</p>
                      <p className="text-[rgb(var(--muted-foreground))]">
                        {result.customer.phone}
                        {result.customer.whatsapp &&
                          result.customer.whatsapp !== result.customer.phone &&
                          ` • WhatsApp: ${result.customer.whatsapp}`}
                      </p>
                    </div>
                  </div>
                  {(result.customer.address || result.customer.area) && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[rgb(var(--muted-foreground))] mt-0.5 shrink-0" />
                      <div>
                        {result.customer.address && (
                          <p className="font-medium">{result.customer.address}</p>
                        )}
                        <p className="text-[rgb(var(--muted-foreground))]">
                          {[result.customer.area, result.customer.landmark]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {result.items && result.items.length > 0 && (
              <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
                <h2 className="font-heading font-semibold mb-4">
                  Items ({result.items.length})
                </h2>
                <div className="space-y-2.5 mb-4">
                  {result.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-[rgb(var(--muted-foreground))] truncate pr-3">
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
                    <span>{formatPrice(result.subtotal || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[rgb(var(--muted-foreground))]">Delivery</span>
                    <span>
                      {result.freeDelivery ? (
                        <span className="text-primary font-medium">Free</span>
                      ) : (
                        formatPrice(result.deliveryFee || 0)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between font-heading font-bold text-base pt-1">
                    <span>Grand Total</span>
                    <span className="text-primary">
                      {formatPrice(result.grandTotal || 0)}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {(result.status === 'delivered') && (
              <Link
                to={`/praise?ref=${encodeURIComponent(result.reference || '')}`}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Rate this order
              </Link>
            )}

            <p className="text-center text-xs text-[rgb(var(--muted-foreground))]">
              Need help? Call or WhatsApp{' '}
              <a href="tel:08036278780" className="text-primary font-medium">
                0803 627 8780
              </a>
            </p>
          </div>
        )}

        {!searched && (
          <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-10 text-center">
            <Package className="w-12 h-12 mx-auto text-[rgb(var(--muted-foreground))] mb-3 opacity-40" />
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Enter your order reference above to see live status, items and delivery details.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
