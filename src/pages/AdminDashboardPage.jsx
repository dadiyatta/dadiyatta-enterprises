import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  TrendingUp,
  FileText,
  CreditCard,
  Clock,
  Package,
  Truck,
  ChevronRight,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

function loadLocalEntries() {
  const orders = JSON.parse(localStorage.getItem('dadiyatta-orders') || '[]').map((o) => ({
    ...o,
    _type: 'order',
  }))
  const quotes = JSON.parse(localStorage.getItem('dadiyatta-quotes') || '[]').map((q) => ({
    ...q,
    _type: 'quote',
  }))
  return [...orders, ...quotes]
}

function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function isInRange(dateStr, range) {
  if (!dateStr) return false
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return false
  const now = new Date()
  const todayStart = startOfDay(now)
  if (range === 'today') return date >= todayStart
  if (range === 'week') {
    const weekStart = new Date(todayStart)
    weekStart.setDate(weekStart.getDate() - 6)
    return date >= weekStart
  }
  if (range === 'month') {
    const monthStart = new Date(todayStart)
    monthStart.setDate(1)
    return date >= monthStart
  }
  return true
}

function getLast7Days() {
  const days = []
  const now = startOfDay(new Date())
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    days.push(d)
  }
  return days
}

function normalizeEntry(entry, type) {
  return {
    ...entry,
    _type: type || entry._type || (entry.reference?.startsWith('Q') ? 'quote' : 'order'),
    reference: entry.reference,
    customer: entry.customer || {},
    items: entry.items || [],
    grandTotal: entry.grandTotal || 0,
    status: entry.status || 'received',
    createdAt: entry.createdAt,
  }
}

export default function AdminDashboardPage() {
  const [entries, setEntries] = useState([])
  const [range, setRange] = useState('week')
  const [loading, setLoading] = useState(true)
  const [source, setSource] = useState('')
  const [error, setError] = useState('')
  const [apiStats, setApiStats] = useState(null)

  const refresh = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.dashboard(range)
      setApiStats(data.stats || null)
      const combined = [
        ...(data.recent || []).map((e) =>
          normalizeEntry(e, e.type === 'quote' || e.reference?.startsWith?.('Q') ? 'quote' : 'order')
        ),
      ]
      // Prefer pending from API when available
      if (data.pending?.length) {
        const pendingNorm = data.pending.map((e) =>
          normalizeEntry(e, e.type === 'quote' || !e.paymentStatus ? 'quote' : 'order')
        )
        const map = new Map()
        ;[...pendingNorm, ...combined].forEach((e) => {
          const key = e.reference || e._id || e.createdAt
          if (key && !map.has(key)) map.set(key, e)
        })
        setEntries(Array.from(map.values()))
      } else {
        setEntries(combined)
      }
      setSource('server')
    } catch (err) {
      setApiStats(null)
      setEntries(loadLocalEntries())
      setSource('local')
      setError(err.message || 'API unavailable. Showing local data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
  }, [range])

  const filtered = useMemo(
    () => entries.filter((e) => isInRange(e.createdAt, range)),
    [entries, range]
  )

  const stats = useMemo(() => {
    if (apiStats && source === 'server') {
      return {
        quotesCount: apiStats.quotesCount || 0,
        ordersCount: apiStats.ordersCount || 0,
        pendingCount: apiStats.pendingCount || 0,
        deliveredCount: apiStats.deliveredCount || 0,
        revenue: apiStats.revenue || 0,
        deliveryFees: apiStats.deliveryFees || 0,
        subtotalSum: apiStats.revenue - (apiStats.deliveryFees || 0),
        pendingList: filtered
          .filter((e) => ['received', 'confirmed', 'shopping', 'contacted'].includes(e.status))
          .slice(0, 8),
        recent: filtered.slice(0, 10),
      }
    }

    const quotes = filtered.filter((e) => e._type === 'quote')
    const orders = filtered.filter((e) => e._type === 'order')
    const activeOrders = orders.filter((e) => e.status !== 'cancelled')
    const pending = filtered.filter((e) =>
      ['received', 'confirmed', 'shopping', 'contacted'].includes(e.status)
    )
    const delivered = orders.filter((e) => e.status === 'delivered')
    const revenue = activeOrders.reduce((sum, e) => sum + (Number(e.grandTotal) || 0), 0)
    const deliveryFees = activeOrders.reduce(
      (sum, e) => sum + (e.freeDelivery ? 0 : Number(e.deliveryFee) || 0),
      0
    )
    const subtotalSum = activeOrders.reduce((sum, e) => sum + (Number(e.subtotal) || 0), 0)

    return {
      quotesCount: quotes.length,
      ordersCount: orders.length,
      pendingCount: pending.length,
      deliveredCount: delivered.length,
      revenue,
      deliveryFees,
      subtotalSum,
      pendingList: pending.slice(0, 8),
      recent: filtered.slice(0, 10),
    }
  }, [filtered, apiStats, source])

  const chartDays = useMemo(() => {
    const days = getLast7Days()
    return days.map((day) => {
      const dayEnd = new Date(day)
      dayEnd.setHours(23, 59, 59, 999)
      const dayOrders = entries.filter((e) => {
        if (e._type !== 'order' || e.status === 'cancelled') return false
        const d = new Date(e.createdAt)
        return d >= day && d <= dayEnd
      })
      const dayQuotes = entries.filter((e) => {
        if (e._type !== 'quote') return false
        const d = new Date(e.createdAt)
        return d >= day && d <= dayEnd
      })
      return {
        label: day.toLocaleDateString('en-NG', { weekday: 'short' }),
        orders: dayOrders.length,
        quotes: dayQuotes.length,
        revenue: dayOrders.reduce((s, e) => s + (Number(e.grandTotal) || 0), 0),
      }
    })
  }, [entries])

  const maxChartValue = Math.max(1, ...chartDays.map((d) => d.orders + d.quotes))

  const popularProducts = useMemo(() => {
    const map = {}
    filtered
      .filter((e) => e._type === 'order' && e.status !== 'cancelled')
      .forEach((order) => {
        ;(order.items || []).forEach((item) => {
          const key = item.name || 'Unknown'
          if (!map[key]) map[key] = { name: key, quantity: 0, revenue: 0 }
          map[key].quantity += Number(item.quantity) || 0
          map[key].revenue += (Number(item.price) || 0) * (Number(item.quantity) || 0)
        })
      })
    return Object.values(map)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 6)
  }, [filtered])

  const maxPopularQty = Math.max(1, ...popularProducts.map((p) => p.quantity))

  const rangeLabel =
    range === 'today' ? 'Today' : range === 'week' ? 'Last 7 days' : range === 'month' ? 'This month' : 'All time'

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-5xl mx-auto">
        <Link to="/more" className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold">Dashboard</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Overview of quotes, orders and revenue
              {source && <span className="ml-1">· {source === 'server' ? 'API' : 'Local data'}</span>}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl bg-[rgb(var(--muted))] p-1">
              {[
                { id: 'today', label: 'Today' },
                { id: 'week', label: 'Week' },
                { id: 'month', label: 'Month' },
                { id: 'all', label: 'All' },
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => setRange(r.id)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors',
                    range === r.id
                      ? 'bg-[rgb(var(--card))] text-primary shadow-sm'
                      : 'text-[rgb(var(--muted-foreground))]'
                  )}
                >
                  {r.label}
                </button>
              ))}
            </div>
            <button
              onClick={refresh}
              className="p-2.5 rounded-xl border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))] transition-colors"
              title="Refresh"
            >
              <RefreshCw className={cn('w-4 h-4', loading && 'animate-spin')} />
            </button>
          </div>
        </div>

        {error && (
          <p className="mb-4 text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-lg">
            {error}
          </p>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <div className="flex items-center gap-2 text-[rgb(var(--muted-foreground))] mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-xs font-medium">Revenue</span>
            </div>
            <p className="font-heading text-xl md:text-2xl font-bold text-primary">{formatPrice(stats.revenue)}</p>
            <p className="text-[10px] text-[rgb(var(--muted-foreground))] mt-1">{rangeLabel}</p>
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <div className="flex items-center gap-2 text-[rgb(var(--muted-foreground))] mb-2">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium">Orders</span>
            </div>
            <p className="font-heading text-xl md:text-2xl font-bold">{stats.ordersCount}</p>
            <p className="text-[10px] text-[rgb(var(--muted-foreground))] mt-1">{stats.deliveredCount} delivered</p>
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <div className="flex items-center gap-2 text-[rgb(var(--muted-foreground))] mb-2">
              <FileText className="w-4 h-4" />
              <span className="text-xs font-medium">Quotes</span>
            </div>
            <p className="font-heading text-xl md:text-2xl font-bold">{stats.quotesCount}</p>
            <p className="text-[10px] text-[rgb(var(--muted-foreground))] mt-1">{rangeLabel}</p>
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4">
            <div className="flex items-center gap-2 text-[rgb(var(--muted-foreground))] mb-2">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-medium">Pending</span>
            </div>
            <p className="font-heading text-xl md:text-2xl font-bold text-amber-600">{stats.pendingCount}</p>
            <p className="text-[10px] text-[rgb(var(--muted-foreground))] mt-1">Need attention</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[rgb(var(--muted-foreground))]">Goods value</p>
              <p className="font-heading font-bold">{formatPrice(stats.subtotalSum)}</p>
            </div>
            <Package className="w-8 h-8 text-primary/20" />
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[rgb(var(--muted-foreground))]">Delivery fees collected</p>
              <p className="font-heading font-bold">{formatPrice(stats.deliveryFees)}</p>
            </div>
            <Truck className="w-8 h-8 text-primary/20" />
          </div>
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-[rgb(var(--muted-foreground))]">Quotes vs Orders</p>
              <p className="font-heading font-bold">{stats.quotesCount} / {stats.ordersCount}</p>
            </div>
            <ShoppingBag className="w-8 h-8 text-primary/20" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
            <h2 className="font-heading font-semibold mb-1">Activity (Last 7 days)</h2>
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-5">Quotes and orders per day</p>
            <div className="flex items-end justify-between gap-2 h-40">
              {chartDays.map((day) => {
                const total = day.orders + day.quotes
                const heightPct = Math.max(4, (total / maxChartValue) * 100)
                return (
                  <div key={day.label} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[10px] font-medium text-[rgb(var(--muted-foreground))]">{total > 0 ? total : ''}</span>
                    <div className="w-full flex flex-col justify-end items-center h-28">
                      <div
                        className="w-full max-w-[36px] rounded-t-lg bg-primary/80 hover:bg-primary transition-colors"
                        style={{ height: `${heightPct}%`, minHeight: total > 0 ? '8px' : '2px' }}
                        title={`${day.orders} orders, ${day.quotes} quotes`}
                      />
                    </div>
                    <span className="text-[10px] text-[rgb(var(--muted-foreground))]">{day.label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
            <h2 className="font-heading font-semibold mb-1">Popular Products</h2>
            <p className="text-xs text-[rgb(var(--muted-foreground))] mb-4">By quantity sold ({rangeLabel})</p>
            {popularProducts.length === 0 ? (
              <div className="h-40 flex items-center justify-center text-sm text-[rgb(var(--muted-foreground))]">
                No order data in this period
              </div>
            ) : (
              <div className="space-y-3">
                {popularProducts.map((p) => (
                  <div key={p.name}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="truncate pr-2 font-medium">{p.name}</span>
                      <span className="text-[rgb(var(--muted-foreground))] shrink-0">{p.quantity} sold</span>
                    </div>
                    <div className="h-2 rounded-full bg-[rgb(var(--muted))] overflow-hidden">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(6, (p.quantity / maxPopularQty) * 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading font-semibold">Needs Attention</h2>
              <p className="text-xs text-[rgb(var(--muted-foreground))]">Pending quotes and orders</p>
            </div>
            <Link to="/admin/orders" className="text-sm font-medium text-primary inline-flex items-center gap-1 hover:underline">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {stats.pendingList.length === 0 ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))] py-6 text-center">Nothing pending. Great work.</p>
          ) : (
            <div className="space-y-2">
              {stats.pendingList.map((entry, idx) => (
                <Link key={entry.reference || entry.createdAt || idx} to="/admin/orders" className="flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--muted))]/60 transition-colors">
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', entry._type === 'quote' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-primary/10 text-primary')}>
                    {entry._type === 'quote' ? <FileText className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entry.customer?.fullName || 'Unknown'}</p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))] truncate">
                      {entry.reference || '—'} • {entry.status}
                    </p>
                  </div>
                  <p className="font-heading font-bold text-sm text-primary shrink-0">{formatPrice(entry.grandTotal || 0)}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">Recent Activity</h2>
            <Link to="/admin/orders" className="text-sm font-medium text-primary inline-flex items-center gap-1 hover:underline">
              Manage <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          {stats.recent.length === 0 ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))] py-6 text-center">No activity in this period.</p>
          ) : (
            <div className="space-y-2">
              {stats.recent.map((entry, idx) => (
                <div key={entry.reference || entry.createdAt || idx} className="flex items-center gap-3 p-3 rounded-xl border border-[rgb(var(--border))]">
                  <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', entry._type === 'quote' ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300' : 'bg-primary/10 text-primary')}>
                    {entry._type === 'quote' ? <FileText className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {entry.customer?.fullName || 'Unknown'}{' '}
                      <span className="text-[rgb(var(--muted-foreground))] font-normal capitalize">· {entry._type}</span>
                    </p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">
                      {entry.status} · {entry.createdAt ? new Date(entry.createdAt).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                    </p>
                  </div>
                  <p className="font-heading font-bold text-sm shrink-0">{formatPrice(entry.grandTotal || 0)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
