import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Star,
  RefreshCw,
  Check,
  X,
  MessageSquare,
  AlertTriangle,
  Trash2,
  Pin,
} from 'lucide-react'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

const STATUS_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'resolved', label: 'Resolved' },
]

function Stars({ value }) {
  return (
    <span className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn('w-3.5 h-3.5', n <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-300')}
        />
      ))}
    </span>
  )
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState([])
  const [stats, setStats] = useState(null)
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const showMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 2500)
  }

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const params = filter === 'all' ? {} : { status: filter }
      const [listRes, statsRes] = await Promise.all([
        api.listAdminReviews(params),
        api.getReviewStats().catch(() => null),
      ])
      setReviews(listRes.reviews || [])
      if (statsRes?.stats) setStats(statsRes.stats)
    } catch (err) {
      setError(err.message || 'Failed to load reviews')
      setReviews([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [filter])

  const moderate = async (review, status) => {
    try {
      await api.updateReview(review._id, { status })
      showMessage(`Marked as ${status}`)
      await load()
    } catch (err) {
      setError(err.message || 'Update failed')
    }
  }

  const toggleFeatured = async (review) => {
    try {
      await api.updateReview(review._id, { featured: !review.featured, status: review.status })
      showMessage(review.featured ? 'Unpinned' : 'Featured on wall')
      await load()
    } catch (err) {
      setError(err.message || 'Update failed')
    }
  }

  const remove = async (review) => {
    if (!window.confirm('Delete this feedback permanently?')) return
    try {
      await api.deleteReview(review._id)
      showMessage('Deleted')
      await load()
    } catch (err) {
      setError(err.message || 'Delete failed')
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/more"
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold">Reviews & Praise</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Moderate feedback · Complaints stay private
            </p>
          </div>
          <button
            onClick={load}
            className="p-2.5 rounded-xl border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
            <div className="rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-3">
              <p className="text-[10px] text-[rgb(var(--muted-foreground))] uppercase">Pending</p>
              <p className="font-heading text-xl font-bold text-amber-600">{stats.pending}</p>
            </div>
            <div className="rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-3">
              <p className="text-[10px] text-[rgb(var(--muted-foreground))] uppercase">Approved</p>
              <p className="font-heading text-xl font-bold">{stats.approved}</p>
            </div>
            <div className="rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-3">
              <p className="text-[10px] text-[rgb(var(--muted-foreground))] uppercase">Complaints</p>
              <p className="font-heading text-xl font-bold text-red-600">{stats.complaints}</p>
            </div>
            <div className="rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-3">
              <p className="text-[10px] text-[rgb(var(--muted-foreground))] uppercase">Avg rating</p>
              <p className="font-heading text-xl font-bold text-primary">{stats.averageRating || '—'}</p>
            </div>
          </div>
        )}

        <div className="flex gap-1 p-1 rounded-xl bg-[rgb(var(--muted))] mb-5 overflow-x-auto">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'flex-1 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors',
                filter === f.id
                  ? 'bg-[rgb(var(--card))] text-primary shadow-sm'
                  : 'text-[rgb(var(--muted-foreground))]'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {message && (
          <div className="mb-3 flex items-center gap-2 text-sm text-primary bg-primary/10 px-3 py-2 rounded-lg">
            <Check className="w-4 h-4" />
            {message}
          </div>
        )}
        {error && (
          <div className="mb-3 text-sm text-red-600 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Loading...</p>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-10 text-center text-[rgb(var(--muted-foreground))]">
            No feedback in this filter
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r._id}
                className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Stars value={r.rating} />
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-[10px] font-bold uppercase',
                      r.type === 'complaint'
                        ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                        : r.type === 'praise'
                          ? 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300'
                          : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                    )}
                  >
                    {r.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[rgb(var(--muted))] capitalize">
                    {r.status}
                  </span>
                  {r.featured && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/20 text-accent-dark">
                      Featured
                    </span>
                  )}
                </div>

                <p className="text-sm font-medium">
                  {r.customerName || r.displayName || 'Customer'} · {r.reference}
                </p>
                <p className="text-xs text-[rgb(var(--muted-foreground))] mb-2">{r.phone}</p>
                {r.comment && (
                  <p className="text-sm text-[rgb(var(--muted-foreground))] mb-3 leading-relaxed">
                    “{r.comment}”
                  </p>
                )}

                <div className="flex flex-wrap gap-2 pt-2 border-t border-[rgb(var(--border))]">
                  {r.status === 'pending' && r.type !== 'complaint' && (
                    <button
                      onClick={() => moderate(r, 'approved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary text-white"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}
                  {r.status === 'pending' && (
                    <button
                      onClick={() => moderate(r, 'rejected')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[rgb(var(--muted))]"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                  )}
                  {r.type === 'complaint' && r.status !== 'resolved' && (
                    <button
                      onClick={() => moderate(r, 'resolved')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" /> Resolve
                    </button>
                  )}
                  {r.status === 'approved' && (
                    <button
                      onClick={() => toggleFeatured(r)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[rgb(var(--muted))]"
                    >
                      <Pin className="w-3.5 h-3.5" />
                      {r.featured ? 'Unpin' : 'Feature'}
                    </button>
                  )}
                  <button
                    onClick={() => remove(r)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
