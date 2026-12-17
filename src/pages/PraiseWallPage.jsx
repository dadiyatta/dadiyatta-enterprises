import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Star,
  MessageSquarePlus,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  X,
} from 'lucide-react'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

function Stars({ value, size = 'sm' }) {
  const cls = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4'
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn(cls, n <= value ? 'fill-amber-400 text-amber-400' : 'text-gray-300')}
        />
      ))}
    </div>
  )
}

function ReviewForm({ defaultRef, onDone }) {
  const [form, setForm] = useState({
    reference: defaultRef || '',
    phone: '',
    rating: 5,
    type: 'praise',
    comment: '',
    displayName: '',
    area: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    if (!form.reference.trim() || !form.phone.trim()) {
      setError('Order reference and phone are required')
      return
    }
    setSubmitting(true)
    try {
      const data = await api.createReview({
        ...form,
        rating: Number(form.rating),
      })
      setSuccess(data.message || 'Thank you for your feedback!')
      setForm((p) => ({ ...p, comment: '', displayName: '' }))
      if (onDone) setTimeout(onDone, 1500)
    } catch (err) {
      setError(err.message || 'Could not submit review')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Order reference <span className="text-red-500">*</span>
          </label>
          <input
            value={form.reference}
            onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value.toUpperCase() }))}
            placeholder="e.g. DY12345678"
            className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">
            Phone on the order <span className="text-red-500">*</span>
          </label>
          <input
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            placeholder="0803 000 0000"
            className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Type</label>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'praise', label: 'Praise' },
            { id: 'review', label: 'Review' },
            { id: 'complaint', label: 'Complaint (private)' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setForm((p) => ({ ...p, type: t.id }))}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors',
                form.type === t.id
                  ? 'bg-primary text-white border-primary'
                  : 'border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Rating</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setForm((p) => ({ ...p, rating: n }))}
              className="p-1"
            >
              <Star
                className={cn(
                  'w-8 h-8 transition-colors',
                  n <= form.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1.5">Display name (optional)</label>
          <input
            value={form.displayName}
            onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
            placeholder="e.g. Ada from Lekki"
            className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Area (optional)</label>
          <input
            value={form.area}
            onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
            placeholder="e.g. Surulere"
            className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">Your comment</label>
        <textarea
          value={form.comment}
          onChange={(e) => setForm((p) => ({ ...p, comment: e.target.value }))}
          rows={3}
          placeholder={
            form.type === 'complaint'
              ? 'Tell us what went wrong — this stays private'
              : 'Share your experience...'
          }
          className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
        />
      </div>

      {error && (
        <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">{error}</p>
      )}
      {success && (
        <p className="text-sm text-primary bg-primary/10 px-3 py-2 rounded-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {success}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm disabled:opacity-60"
      >
        {submitting ? 'Submitting...' : 'Submit feedback'}
      </button>
      <p className="text-[11px] text-center text-[rgb(var(--muted-foreground))]">
        No account needed. We verify with your order reference and phone. Complaints are never shown publicly.
      </p>
    </form>
  )
}

export default function PraiseWallPage() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '')
  const prefillRef = params.get('ref') || ''

  const load = async () => {
    setLoading(true)
    try {
      const data = await api.listPublicReviews({ limit: 50 })
      setReviews(data.reviews || [])
    } catch {
      setReviews([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    if (prefillRef) setShowForm(true)
  }, [prefillRef])

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Home
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold">Praise Wall</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Real feedback from verified Dadiyatta customers
            </p>
          </div>
          <button
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold"
          >
            <MessageSquarePlus className="w-4 h-4" />
            Share your experience
          </button>
        </div>

        {showForm && (
          <div className="mb-8 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5 relative">
            <button
              onClick={() => setShowForm(false)}
              className="absolute top-3 right-3 p-2 rounded-full hover:bg-[rgb(var(--muted))]"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="font-heading font-semibold mb-4 pr-8">Leave feedback</h2>
            <ReviewForm
              defaultRef={prefillRef}
              onDone={() => {
                setShowForm(false)
                load()
              }}
            />
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[rgb(var(--muted-foreground))] text-center py-12">Loading...</p>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-12 text-center">
            <ShieldCheck className="w-10 h-10 mx-auto mb-3 text-primary/40" />
            <p className="font-medium mb-1">No public reviews yet</p>
            <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4">
              Be the first to share your experience after a delivery.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="inline-flex px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold"
            >
              Write a review
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <div
                key={r.id}
                className={cn(
                  'rounded-2xl bg-[rgb(var(--card))] border p-4',
                  r.featured
                    ? 'border-accent/40 bg-accent/5'
                    : 'border-[rgb(var(--border))]'
                )}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <Stars value={r.rating} />
                    <p className="font-medium text-sm mt-1">{r.displayName}</p>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-medium text-primary bg-primary/10 px-2 py-1 rounded-full shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </div>
                </div>
                {r.comment && (
                  <p className="text-sm text-[rgb(var(--muted-foreground))] leading-relaxed">
                    “{r.comment}”
                  </p>
                )}
                <p className="text-[11px] text-[rgb(var(--muted-foreground))] mt-2">
                  {r.createdAt
                    ? new Date(r.createdAt).toLocaleDateString('en-NG', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })
                    : ''}
                  {r.featured ? ' · Featured' : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
