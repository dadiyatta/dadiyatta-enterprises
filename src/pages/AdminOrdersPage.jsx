import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  FileText,
  CreditCard,
  Search,
  ChevronDown,
  ChevronUp,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  Package,
  StickyNote,
  RefreshCw,
  Trash2,
} from 'lucide-react'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

const STATUS_OPTIONS = [
  { value: 'received', label: 'Received', color: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' },
  { value: 'contacted', label: 'Contacted', color: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' },
  { value: 'shopping', label: 'Shopping', color: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300' },
  { value: 'delivered', label: 'Delivered', color: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300' },
  { value: 'converted', label: 'Converted', color: 'bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' },
]

function loadLocalEntries() {
  const orders = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]').map((o) => ({
    ...o,
    _type: 'order',
    _id: o._id || o.reference || o.createdAt,
  }))
  const quotes = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]').map((q, idx) => ({
    ...q,
    _type: 'quote',
    _id: q._id || q.reference || `QUOTE-${q.createdAt || idx}`,
    reference: q.reference || `Q-${String(idx + 1).padStart(4, '0')}`,
  }))
  return [...orders, ...quotes].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
}

function normalizeApiOrder(o) {
  return {
    ...o,
    _type: 'order',
    _id: o._id,
    isServer: true,
  }
}

function normalizeApiQuote(q) {
  return {
    ...q,
    _type: 'quote',
    _id: q._id,
    isServer: true,
  }
}

export default function AdminOrdersPage() {
  const [entries, setEntries] = useState([])
  const [filterType, setFilterType] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [expandedId, setExpandedId] = useState(null)
  const [noteDrafts, setNoteDrafts] = useState({})
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState('')
  const [error, setError] = useState('')
  const [actionMsg, setActionMsg] = useState('')

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      const [ordersRes, quotesRes] = await Promise.all([
        api.listOrders(),
        api.listQuotes(),
      ])
      const orders = (ordersRes.orders || []).map(normalizeApiOrder)
      const quotes = (quotesRes.quotes || []).map(normalizeApiQuote)
      const combined = [...orders, ...quotes].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      )
      setEntries(combined)
      setSource('server')
    } catch (err) {
      setEntries(loadLocalEntries())
      setSource('local')
      setError(err.message || 'API unavailable. Showing local data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [])

  const filtered = useMemo(() => {
    return entries.filter((entry) => {
      if (filterType !== 'all' && entry._type !== filterType) return false
      if (filterStatus !== 'all' && entry.status !== filterStatus) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const haystack = [
          entry.reference,
          entry.customer?.fullName,
          entry.customer?.phone,
          entry.customer?.area,
          entry.customer?.address,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [entries, filterType, filterStatus, search])

  const stats = useMemo(() => {
    const quotes = entries.filter((e) => e._type === 'quote').length
    const orders = entries.filter((e) => e._type === 'order').length
    const pending = entries.filter((e) =>
      ['received', 'confirmed', 'shopping', 'contacted'].includes(e.status)
    ).length
    const revenue = entries
      .filter((e) => e._type === 'order' && e.status !== 'cancelled')
      .reduce((sum, e) => sum + (e.grandTotal || 0), 0)
    return { quotes, orders, pending, revenue }
  }, [entries])

  const updateStatus = async (entry, newStatus) => {
    setActionMsg('')
    if (entry.isServer && entry._id) {
      try {
        if (entry._type === 'order') {
          await api.updateOrderStatus(entry._id, { status: newStatus })
        } else {
          await api.updateQuoteStatus(entry._id, { status: newStatus })
        }
        setActionMsg('Status updated on server')
        await refresh()
        return
      } catch (err) {
        setActionMsg(err.message || 'Failed to update on server')
      }
    }

    // Local fallback
    if (entry._type === 'order') {
      const orders = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]')
      const idx = orders.findIndex((o) => (o.reference || o.createdAt) === (entry.reference || entry.createdAt))
      if (idx >= 0) {
        orders[idx].status = newStatus
        localStorage.setItem('dadiyatta-orders', JSON.stringify(orders))
      }
    } else {
      const quotes = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]')
      const idx = quotes.findIndex((q) => q.createdAt === entry.createdAt || q.reference === entry.reference)
      if (idx >= 0) {
        quotes[idx].status = newStatus
        localStorage.setItem('dadiyatta-quotes', JSON.stringify(quotes))
      }
    }
    setEntries((prev) =>
      prev.map((e) => (e._id === entry._id ? { ...e, status: newStatus } : e))
    )
  }

  const sendInvoice = async (entry) => {
    if (!entry._id || entry._type !== 'order') {
      alert('Invoice can only be sent for server-saved orders')
      return
    }
    try {
      const data = await api.sendInvoice(entry._id, {})
      if (data.result?.skipped) {
        alert('Invoice skipped – Zoho CPaaS is not configured on the server')
      } else {
        alert('Invoice email requested successfully')
      }
    } catch (err) {
      alert(err.message || 'Could not send invoice')
    }
  }

  const saveNote = async (entry) => {
    const note = noteDrafts[entry._id] ?? entry.notes ?? ''
    setActionMsg('')
    if (entry.isServer && entry._id) {
      try {
        if (entry._type === 'order') {
          await api.updateOrderStatus(entry._id, { notes: note })
        } else {
          await api.updateQuoteStatus(entry._id, { notes: note })
        }
        setActionMsg('Note saved on server')
        await refresh()
        return
      } catch (err) {
        setActionMsg(err.message || 'Failed to save note on server')
      }
    }
    setEntries((prev) =>
      prev.map((e) => (e._id === entry._id ? { ...e, notes: note } : e))
    )
    setActionMsg('Note saved locally')
  }

  const handleConvert = async (entry) => {
    if (entry._type !== 'quote') return
    if (!window.confirm('Convert this quote into a fulfilled order?')) return
    setActionMsg('')
    if (entry.isServer && entry._id) {
      try {
        await api.convertQuote(entry._id, {
          address: entry.customer?.address || entry.customer?.area || '',
        })
        setActionMsg('Quote converted on server')
        setExpandedId(null)
        await refresh()
        return
      } catch (err) {
        setActionMsg(err.message || 'Convert failed on server')
        return
      }
    }
    // Local convert
    const ref = 'DY' + Date.now().toString().slice(-8)
    const order = {
      type: 'fulfil',
      reference: ref,
      customer: entry.customer,
      items: entry.items,
      subtotal: entry.subtotal,
      deliveryFee: entry.deliveryFee,
      deliveryPercentage: entry.deliveryPercentage,
      freeDelivery: entry.freeDelivery,
      grandTotal: entry.grandTotal,
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      paymentStatus: 'pending',
      convertedFromQuote: true,
    }
    const orders = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]')
    orders.unshift(order)
    localStorage.setItem('dadiyatta-orders', JSON.stringify(orders))
    const quotes = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]').filter(
      (q) => q.createdAt !== entry.createdAt
    )
    localStorage.setItem('dadiyatta-quotes', JSON.stringify(quotes))
    setActionMsg('Quote converted locally')
    setExpandedId(null)
    setEntries(loadLocalEntries())
  }

  const handleDelete = async (entry) => {
    if (!window.confirm('Permanently delete this entry?')) return
    // Server delete endpoints not defined for orders yet — local only
    if (entry._type === 'order') {
      const orders = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]').filter(
        (o) => o.reference !== entry.reference
      )
      localStorage.setItem('dadiyatta-orders', JSON.stringify(orders))
    } else {
      const quotes = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]').filter(
        (q) => q.createdAt !== entry.createdAt && q.reference !== entry.reference
      )
      localStorage.setItem('dadiyatta-quotes', JSON.stringify(quotes))
    }
    setEntries((prev) => prev.filter((e) => e._id !== entry._id))
    setExpandedId(null)
    setActionMsg('Removed from local list (server delete not enabled for this item)')
  }

  const getStatusMeta = (status) =>
    STATUS_OPTIONS.find((s) => s.value === status) || STATUS_OPTIONS[0]

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-4xl mx-auto">
        <Link to="/more" className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold">Orders & Quotes</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Manage customer requests
              {source && <span className="ml-1">· {source === 'server' ? 'API' : 'Local data'}</span>}
            </p>
          </div>
          <button onClick={refresh} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[rgb(var(--border))] text-sm font-medium hover:bg-[rgb(var(--muted))] transition-colors">
            <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            Refresh
          </button>
        </div>

        {error && (
          <p className="mb-4 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-lg">{error}</p>
        )}
        {actionMsg && (
          <p className="mb-4 text-sm text-primary bg-primary/10 px-3 py-2 rounded-lg">{actionMsg}</p>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-1">Quotes</p>
            <p className="font-heading text-2xl font-bold">{stats.quotes}</p>
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-1">Orders</p>
            <p className="font-heading text-2xl font-bold">{stats.orders}</p>
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-1">Pending</p>
            <p className="font-heading text-2xl font-bold text-amber-600">{stats.pending}</p>
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-1">Order Value</p>
            <p className="font-heading text-lg font-bold text-primary">{formatPrice(stats.revenue)}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, reference, area..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-4 py-2.5 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="all">All Types</option>
            <option value="quote">Quotes only</option>
            <option value="order">Orders only</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2.5 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="text-sm text-[rgb(var(--muted-foreground))] py-12 text-center">Loading...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-12 text-center">
            <Package className="w-12 h-12 mx-auto text-[rgb(var(--muted-foreground))] opacity-40 mb-3" />
            <p className="font-medium mb-1">No entries found</p>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Quotes and orders will appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((entry) => {
              const isExpanded = expandedId === entry._id
              const statusMeta = getStatusMeta(entry.status)
              const customer = entry.customer || {}

              return (
                <div key={entry._id} className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] overflow-hidden">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : entry._id)}
                    className="w-full p-4 text-left flex items-start gap-3 hover:bg-[rgb(var(--muted))]/50 transition-colors"
                  >
                    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', entry._type === 'quote' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-primary/10 text-primary')}>
                      {entry._type === 'quote' ? <FileText className="w-5 h-5" /> : <CreditCard className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <span className="font-semibold text-sm">{customer.fullName || 'Unknown'}</span>
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase', entry._type === 'quote' ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-primary/10 text-primary')}>
                          {entry._type}
                        </span>
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-semibold', statusMeta.color)}>
                          {statusMeta.label}
                        </span>
                        {entry.isServer && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">API</span>
                        )}
                      </div>
                      <p className="text-xs text-[rgb(var(--muted-foreground))] truncate">
                        {entry.reference} • {customer.phone || '—'} •{' '}
                        {entry.createdAt ? new Date(entry.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-heading font-bold text-sm text-primary">{formatPrice(entry.grandTotal || 0)}</p>
                      {isExpanded ? <ChevronUp className="w-4 h-4 ml-auto mt-1 text-[rgb(var(--muted-foreground))]" /> : <ChevronDown className="w-4 h-4 ml-auto mt-1 text-[rgb(var(--muted-foreground))]" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[rgb(var(--border))] p-4 space-y-5 bg-[rgb(var(--background))]/50">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] mb-2">Customer</h3>
                        <div className="space-y-1.5 text-sm">
                          <div className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-[rgb(var(--muted-foreground))]" />
                            <span>{customer.fullName}</span>
                            <span className="text-[rgb(var(--muted-foreground))]">{customer.phone}</span>
                          </div>
                          {(customer.address || customer.area) && (
                            <div className="flex items-start gap-2">
                              <MapPin className="w-3.5 h-3.5 text-[rgb(var(--muted-foreground))] mt-0.5" />
                              <span>{[customer.address, customer.area, customer.landmark].filter(Boolean).join(' • ')}</span>
                            </div>
                          )}
                          {customer.preferredTime && (
                            <div className="flex items-center gap-2">
                              <Clock className="w-3.5 h-3.5 text-[rgb(var(--muted-foreground))]" />
                              <span className="capitalize">Preferred: {customer.preferredTime}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] mb-2">Items ({entry.items?.length || 0})</h3>
                        <div className="space-y-1.5 text-sm">
                          {(entry.items || []).map((item, i) => (
                            <div key={i} className="flex items-center justify-between gap-3 py-2 border-b border-[rgb(var(--border))] last:border-0">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {item.image ? (
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-12 h-12 rounded-lg object-cover border border-[rgb(var(--border))] shrink-0 bg-[rgb(var(--muted))]"
                                  />
                                ) : (
                                  <div className="w-12 h-12 rounded-lg bg-[rgb(var(--muted))] flex items-center justify-center shrink-0 text-[10px] text-[rgb(var(--muted-foreground))]">
                                    —
                                  </div>
                                )}
                                <span className="min-w-0">
                                  <span className="block text-sm font-medium leading-snug truncate">
                                    {item.quantity}× {item.name}
                                  </span>
                                  {item.isCustom ? (
                                    <span className="text-[10px] uppercase font-semibold text-amber-600">Custom item</span>
                                  ) : null}
                                </span>
                              </div>
                              <span className="font-medium shrink-0 text-sm">{formatPrice(item.price * item.quantity)}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-2 pt-2 border-t border-[rgb(var(--border))] space-y-1 text-sm">
                          <div className="flex justify-between">
                            <span className="text-[rgb(var(--muted-foreground))]">Subtotal</span>
                            <span>{formatPrice(entry.subtotal || 0)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[rgb(var(--muted-foreground))]">Delivery</span>
                            <span>{entry.freeDelivery ? 'Free' : formatPrice(entry.deliveryFee || 0)}</span>
                          </div>
                          <div className="flex justify-between font-bold">
                            <span>Grand Total</span>
                            <span className="text-primary">{formatPrice(entry.grandTotal || 0)}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] mb-2">Update Status</h3>
                        <div className="flex flex-wrap gap-2">
                          {(entry._type === 'quote'
                            ? STATUS_OPTIONS.filter((s) => ['received', 'contacted', 'converted', 'cancelled'].includes(s.value))
                            : STATUS_OPTIONS.filter((s) => !['contacted', 'converted'].includes(s.value))
                          ).map((s) => (
                            <button
                              key={s.value}
                              onClick={() => updateStatus(entry, s.value)}
                              className={cn(
                                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                                entry.status === s.value
                                  ? s.color + ' ring-2 ring-offset-1 ring-primary/30'
                                  : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))] hover:opacity-80'
                              )}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] mb-2 flex items-center gap-1">
                          <StickyNote className="w-3.5 h-3.5" />
                          Internal Notes
                        </h3>
                        <textarea
                          value={noteDrafts[entry._id] ?? entry.notes ?? ''}
                          onChange={(e) => setNoteDrafts((prev) => ({ ...prev, [entry._id]: e.target.value }))}
                          rows={2}
                          placeholder="Add notes for your team..."
                          className="w-full px-3 py-2 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                        />
                        <button onClick={() => saveNote(entry)} className="mt-2 px-4 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-semibold hover:bg-primary/20 transition-colors">
                          Save Note
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {entry._type === 'quote' && entry.status !== 'converted' && (
                          <button onClick={() => handleConvert(entry)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors">
                            <CheckCircle2 className="w-4 h-4" />
                            Convert to Order
                          </button>
                        )}
                        {entry._type === 'order' && entry.reference && (
                          <Link to={`/track?ref=${entry.reference}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[rgb(var(--border))] text-sm font-medium hover:bg-[rgb(var(--muted))] transition-colors">
                            <Truck className="w-4 h-4" />
                            View Tracking
                          </Link>
                        )}
                        <button onClick={() => handleDelete(entry)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-red-600 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
