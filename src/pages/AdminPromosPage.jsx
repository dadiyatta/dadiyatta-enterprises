import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  Rocket,
  ImagePlus,
  Percent,
  Truck,
  ChevronUp,
  ChevronDown,
  Layers,
} from 'lucide-react'
import { api } from '../lib/api.js'
import { uploadImageFile } from '../lib/upload.js'
import { cn } from '../lib/utils.js'
import { useSettingsStore } from '../store/settingsStore.js'

const SECTION_TYPES = [
  { value: 'text', label: 'Text block' },
  { value: 'image', label: 'Image' },
  { value: 'cta', label: 'Call to action' },
  { value: 'feature', label: 'Feature / highlight' },
]

const emptySection = () => ({
  id: 'sec-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  type: 'text',
  title: '',
  subtitle: '',
  body: '',
  imageUrl: '',
  buttonText: '',
  buttonUrl: '/shop',
  buttonColor: '#0d9488',
  backgroundColor: '',
  textColor: '',
  order: 0,
})

const emptyForm = () => ({
  name: '',
  headline: 'Festive Special Offer',
  subheadline: 'Rice, beans, oil and more — delivered free',
  description:
    'Shop staple foods and household essentials with exclusive promo pricing.',
  heroImage: '',
  badgeText: 'Limited Time',
  primaryCtaText: 'Shop Now',
  primaryCtaUrl: '/shop',
  secondaryCtaText: 'Make Your List',
  secondaryCtaUrl: '/shop-list',
  discountPercent: 0,
  freeDelivery: true,
  deliveryPercentageOverride: '',
  themePrimary: '#0d9488',
  themeAccent: '#fbbf24',
  isActive: true,
  isLanding: false,
  startsAt: '',
  endsAt: '',
  sections: [],
})

function Modal({ title, onClose, children }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        className="relative w-full sm:max-w-2xl bg-[rgb(var(--card))] rounded-t-3xl sm:rounded-3xl shadow-soft-lg flex flex-col overflow-hidden"
        style={{ maxHeight: 'min(94dvh, 94vh)' }}
        role="dialog"
        aria-modal="true"
      >
        <div className="shrink-0 sticky top-0 z-10 bg-[rgb(var(--card))] border-b border-[rgb(var(--border))] px-5 py-4 flex items-center justify-between rounded-t-3xl">
          <h2 className="font-heading font-bold text-lg">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[rgb(var(--muted))]"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

export default function AdminPromosPage() {
  const loadSettingsFromApi = useSettingsStore((s) => s.loadFromApi)
  const [promos, setPromos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm())
  const [uploading, setUploading] = useState(false)
  const [sectionUploading, setSectionUploading] = useState(null)
  const fileRef = useRef(null)

  const showMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 3500)
  }

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.listPromos()
      setPromos(data.promos || [])
    } catch (err) {
      setError(err.message || 'Failed to load promos')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setForm(emptyForm())
    setError('')
    setModal({ mode: 'create' })
  }

  const openEdit = (promo) => {
    setForm({
      name: promo.name || '',
      headline: promo.headline || '',
      subheadline: promo.subheadline || '',
      description: promo.description || '',
      heroImage: promo.heroImage || '',
      badgeText: promo.badgeText || '',
      primaryCtaText: promo.primaryCtaText || 'Shop Now',
      primaryCtaUrl: promo.primaryCtaUrl || '/shop',
      secondaryCtaText: promo.secondaryCtaText || 'Make Your List',
      secondaryCtaUrl: promo.secondaryCtaUrl || '/shop-list',
      discountPercent: promo.discountPercent || 0,
      freeDelivery: Boolean(promo.freeDelivery),
      deliveryPercentageOverride:
        promo.deliveryPercentageOverride !== null &&
        promo.deliveryPercentageOverride !== undefined
          ? String(promo.deliveryPercentageOverride)
          : '',
      themePrimary: promo.themePrimary || '#0d9488',
      themeAccent: promo.themeAccent || '#fbbf24',
      isActive: promo.isActive !== false,
      isLanding: Boolean(promo.isLanding),
      startsAt: promo.startsAt
        ? new Date(promo.startsAt).toISOString().slice(0, 16)
        : '',
      endsAt: promo.endsAt ? new Date(promo.endsAt).toISOString().slice(0, 16) : '',
      sections: Array.isArray(promo.sections)
        ? promo.sections.map((s, i) => ({
            id: s.id || 'sec-' + i + '-' + Date.now().toString(36),
            type: s.type || 'text',
            title: s.title || '',
            subtitle: s.subtitle || '',
            body: s.body || '',
            imageUrl: s.imageUrl || '',
            buttonText: s.buttonText || '',
            buttonUrl: s.buttonUrl || '/shop',
            buttonColor: s.buttonColor || '#0d9488',
            backgroundColor: s.backgroundColor || '',
            textColor: s.textColor || '',
            order: s.order ?? i,
          }))
        : [],
    })
    setError('')
    setModal({ mode: 'edit', promo })
  }

  const handleHeroImage = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const data = await uploadImageFile(file, { folder: 'dadiyatta/promos' })
      setForm((p) => ({ ...p, heroImage: data.url }))
    } catch (err) {
      setError(err.message || 'Image upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleSectionImage = async (sectionId, e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setSectionUploading(sectionId)
    try {
      const data = await uploadImageFile(file, { folder: 'dadiyatta/promos/sections' })
      setForm((p) => ({
        ...p,
        sections: p.sections.map((s) =>
          s.id === sectionId ? { ...s, imageUrl: data.url } : s
        ),
      }))
    } catch (err) {
      setError(err.message || 'Section image upload failed')
    } finally {
      setSectionUploading(null)
    }
  }

  const addSection = () => {
    setForm((p) => ({
      ...p,
      sections: [
        ...p.sections,
        { ...emptySection(), order: p.sections.length },
      ],
    }))
  }

  const updateSection = (id, patch) => {
    setForm((p) => ({
      ...p,
      sections: p.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }))
  }

  const removeSection = (id) => {
    setForm((p) => ({
      ...p,
      sections: p.sections
        .filter((s) => s.id !== id)
        .map((s, i) => ({ ...s, order: i })),
    }))
  }

  const moveSection = (id, direction) => {
    setForm((p) => {
      const list = [...p.sections]
      const idx = list.findIndex((s) => s.id === id)
      if (idx < 0) return p
      const next = idx + direction
      if (next < 0 || next >= list.length) return p
      const tmp = list[idx]
      list[idx] = list[next]
      list[next] = tmp
      return {
        ...p,
        sections: list.map((s, i) => ({ ...s, order: i })),
      }
    })
  }

  const buildPayload = () => {
    const overrideRaw = form.deliveryPercentageOverride
    const override =
      overrideRaw === '' || overrideRaw === null || overrideRaw === undefined
        ? null
        : Number(overrideRaw)

    return {
      name: form.name.trim(),
      headline: form.headline,
      subheadline: form.subheadline,
      description: form.description,
      heroImage: form.heroImage,
      badgeText: form.badgeText,
      primaryCtaText: form.primaryCtaText,
      primaryCtaUrl: form.primaryCtaUrl,
      secondaryCtaText: form.secondaryCtaText,
      secondaryCtaUrl: form.secondaryCtaUrl,
      discountPercent: Number(form.discountPercent) || 0,
      freeDelivery: Boolean(form.freeDelivery),
      deliveryPercentageOverride: Number.isFinite(override) ? override : null,
      themePrimary: form.themePrimary,
      themeAccent: form.themeAccent,
      isActive: Boolean(form.isActive),
      isLanding: Boolean(form.isLanding),
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      endsAt: form.endsAt ? new Date(form.endsAt).toISOString() : null,
      sections: (form.sections || []).map((s, i) => ({
        id: s.id,
        type: s.type || 'text',
        title: s.title || '',
        subtitle: s.subtitle || '',
        body: s.body || '',
        imageUrl: s.imageUrl || '',
        buttonText: s.buttonText || '',
        buttonUrl: s.buttonUrl || '/shop',
        buttonColor: s.buttonColor || '#0d9488',
        backgroundColor: s.backgroundColor || '',
        textColor: s.textColor || '',
        order: i,
      })),
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) {
      setError('Promo name is required')
      return
    }
    const payload = buildPayload()
    try {
      if (modal.mode === 'create') {
        await api.createPromo(payload)
        showMessage('Promo created')
      } else {
        await api.updatePromo(modal.promo._id, payload)
        showMessage('Promo updated')
      }
      setModal(null)
      await load()
      await loadSettingsFromApi()
    } catch (err) {
      setError(err.message || 'Could not save promo')
    }
  }

  const handleToggleLanding = async (promo) => {
    try {
      await api.togglePromoLanding(promo._id, { isLanding: !promo.isLanding })
      showMessage(
        promo.isLanding ? 'Promo landing turned off' : 'Promo is now the homepage'
      )
      await load()
      await loadSettingsFromApi()
    } catch (err) {
      setError(err.message || 'Toggle failed')
    }
  }

  const handleDelete = async (promo) => {
    if (!window.confirm(`Delete promo "${promo.name}"?`)) return
    try {
      await api.deletePromo(promo._id)
      showMessage('Promo deleted')
      await load()
      await loadSettingsFromApi()
    } catch (err) {
      setError(err.message || 'Delete failed')
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <Link
        to="/more"
        className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold">
            Promo Landing Pages
          </h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            Campaign pages, sections, delivery rules & homepage toggle
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          New Promo
        </button>
      </div>

      {message && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-primary/10 text-primary text-sm font-medium">
          <Check className="w-4 h-4" />
          {message}
        </div>
      )}
      {error && !modal && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[rgb(var(--muted-foreground))]">Loading…</p>
      ) : promos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-10 text-center">
          <Rocket className="w-10 h-10 mx-auto mb-3 text-[rgb(var(--muted-foreground))]" />
          <p className="font-medium mb-1">No promos yet</p>
          <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4">
            Create a festive campaign and set it as the homepage.
          </p>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex px-4 py-2 rounded-xl bg-primary text-white text-sm font-semibold"
          >
            Create first promo
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {promos.map((promo) => (
            <div
              key={promo._id}
              className="rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row gap-0">
                <div
                  className="sm:w-40 h-28 sm:h-auto shrink-0"
                  style={{ background: promo.themePrimary || '#0d9488' }}
                >
                  {promo.heroImage ? (
                    <img
                      src={promo.heroImage}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/80">
                      <Rocket className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1 p-4">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h2 className="font-heading font-bold">{promo.name}</h2>
                    {promo.isLanding && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-accent text-black">
                        Homepage
                      </span>
                    )}
                    {!promo.isActive && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[rgb(var(--muted-foreground))] line-clamp-1 mb-2">
                    {promo.headline}
                  </p>
                  <div className="flex flex-wrap gap-2 text-[11px] mb-3">
                    {promo.freeDelivery && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                        <Truck className="w-3 h-3" /> Free delivery
                      </span>
                    )}
                    {promo.discountPercent > 0 && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-accent/20 text-[rgb(var(--foreground))]">
                        <Percent className="w-3 h-3" /> {promo.discountPercent}% off
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[rgb(var(--muted))]">
                      <Layers className="w-3 h-3" />{' '}
                      {(promo.sections || []).length} sections
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleLanding(promo)}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold',
                        promo.isLanding
                          ? 'bg-accent text-black'
                          : 'bg-primary/10 text-primary'
                      )}
                    >
                      {promo.isLanding ? 'Unset homepage' : 'Set as homepage'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(promo)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[rgb(var(--muted))]"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(promo)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'New Promo' : 'Edit Promo'}
          onClose={() => setModal(null)}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Christmas 2026"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Hero image</label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleHeroImage}
              />
              {form.heroImage ? (
                <div className="relative aspect-video rounded-xl overflow-hidden bg-[rgb(var(--muted))]">
                  <img
                    src={form.heroImage}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, heroImage: '' }))}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/50 text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full aspect-video rounded-xl border-2 border-dashed border-[rgb(var(--border))] flex flex-col items-center justify-center gap-2 hover:border-primary/40"
                >
                  <ImagePlus className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
                  <span className="text-xs text-[rgb(var(--muted-foreground))]">
                    {uploading ? 'Uploading…' : 'Upload hero image'}
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Badge</label>
                <input
                  value={form.badgeText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, badgeText: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Headline</label>
                <input
                  value={form.headline}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, headline: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Subheadline</label>
              <input
                value={form.subheadline}
                onChange={(e) =>
                  setForm((p) => ({ ...p, subheadline: e.target.value }))
                }
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                rows={3}
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Primary CTA text
                </label>
                <input
                  value={form.primaryCtaText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, primaryCtaText: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Primary CTA URL
                </label>
                <input
                  value={form.primaryCtaUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, primaryCtaUrl: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Secondary CTA text
                </label>
                <input
                  value={form.secondaryCtaText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, secondaryCtaText: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Secondary CTA URL
                </label>
                <input
                  value={form.secondaryCtaUrl}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, secondaryCtaUrl: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Theme primary
                </label>
                <input
                  type="color"
                  value={form.themePrimary}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, themePrimary: e.target.value }))
                  }
                  className="w-full h-11 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Theme accent
                </label>
                <input
                  type="color"
                  value={form.themeAccent}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, themeAccent: e.target.value }))
                  }
                  className="w-full h-11 rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))]"
                />
              </div>
            </div>

            {/* Pricing rules */}
            <div className="rounded-2xl border border-[rgb(var(--border))] p-4 space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <Percent className="w-4 h-4 text-primary" />
                Pricing rules (apply on Shop List while this is homepage)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Discount %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.discountPercent}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        discountPercent: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">
                    Delivery % override (optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={form.deliveryPercentageOverride}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        deliveryPercentageOverride: e.target.value,
                      }))
                    }
                    placeholder="Leave empty to use global %"
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, freeDelivery: !p.freeDelivery }))
                }
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg border border-[rgb(var(--border))]"
              >
                <span className="text-sm font-medium flex items-center gap-2">
                  <Truck className="w-4 h-4" /> Free delivery during promo
                </span>
                <span
                  className={
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ' +
                    (form.freeDelivery
                      ? 'bg-primary'
                      : 'bg-[rgb(var(--muted))] border border-[rgb(var(--border))]')
                  }
                >
                  <span
                    className={
                      'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' +
                      (form.freeDelivery ? 'translate-x-5' : 'translate-x-0.5')
                    }
                  />
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Starts at (optional)
                </label>
                <input
                  type="datetime-local"
                  value={form.startsAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, startsAt: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Ends at (optional)
                </label>
                <input
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, endsAt: e.target.value }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>

            {/* Sections editor */}
            <div className="rounded-2xl border border-[rgb(var(--border))] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  Page sections ({form.sections.length})
                </h3>
                <button
                  type="button"
                  onClick={addSection}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" /> Add section
                </button>
              </div>
              <p className="text-[11px] text-[rgb(var(--muted-foreground))]">
                Sections appear under the hero on the promo homepage. Reorder with
                the arrows.
              </p>

              {form.sections.length === 0 && (
                <p className="text-sm text-[rgb(var(--muted-foreground))] py-2">
                  No sections yet. Add text, image, CTA or feature blocks.
                </p>
              )}

              <div className="space-y-3">
                {form.sections.map((section, index) => (
                  <div
                    key={section.id}
                    className="rounded-xl border border-[rgb(var(--border))] bg-[rgb(var(--background))] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[rgb(var(--muted-foreground))]">
                        Section {index + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveSection(section.id, -1)}
                          disabled={index === 0}
                          className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSection(section.id, 1)}
                          disabled={index === form.sections.length - 1}
                          className="p-1.5 rounded-lg hover:bg-[rgb(var(--muted))] disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSection(section.id)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                          aria-label="Remove section"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Type</label>
                      <select
                        value={section.type}
                        onChange={(e) =>
                          updateSection(section.id, { type: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-sm"
                      >
                        {SECTION_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Title</label>
                      <input
                        value={section.title}
                        onChange={(e) =>
                          updateSection(section.id, { title: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">
                        Subtitle
                      </label>
                      <input
                        value={section.subtitle}
                        onChange={(e) =>
                          updateSection(section.id, { subtitle: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Body</label>
                      <textarea
                        value={section.body}
                        onChange={(e) =>
                          updateSection(section.id, { body: e.target.value })
                        }
                        rows={2}
                        className="w-full px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-sm"
                      />
                    </div>

                    {(section.type === 'image' ||
                      section.type === 'feature' ||
                      section.type === 'cta') && (
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Image
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleSectionImage(section.id, e)}
                          className="block w-full text-xs"
                        />
                        {sectionUploading === section.id && (
                          <p className="text-[11px] text-primary mt-1">
                            Uploading…
                          </p>
                        )}
                        {section.imageUrl && (
                          <div className="mt-2 relative w-full h-24 rounded-lg overflow-hidden">
                            <img
                              src={section.imageUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(section.id, { imageUrl: '' })
                              }
                              className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {(section.type === 'cta' || section.type === 'feature') && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Button text
                          </label>
                          <input
                            value={section.buttonText}
                            onChange={(e) =>
                              updateSection(section.id, {
                                buttonText: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            Button URL
                          </label>
                          <input
                            value={section.buttonUrl}
                            onChange={(e) =>
                              updateSection(section.id, {
                                buttonUrl: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Button colour
                        </label>
                        <input
                          type="color"
                          value={section.buttonColor || '#0d9488'}
                          onChange={(e) =>
                            updateSection(section.id, {
                              buttonColor: e.target.value,
                            })
                          }
                          className="w-full h-9 rounded-lg border border-[rgb(var(--border))]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Background
                        </label>
                        <input
                          type="color"
                          value={section.backgroundColor || '#ffffff'}
                          onChange={(e) =>
                            updateSection(section.id, {
                              backgroundColor: e.target.value,
                            })
                          }
                          className="w-full h-9 rounded-lg border border-[rgb(var(--border))]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          Text colour
                        </label>
                        <input
                          type="color"
                          value={section.textColor || '#111111'}
                          onChange={(e) =>
                            updateSection(section.id, {
                              textColor: e.target.value,
                            })
                          }
                          className="w-full h-9 rounded-lg border border-[rgb(var(--border))]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, isActive: !p.isActive }))
                }
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg border border-[rgb(var(--border))]"
              >
                <span className="text-sm font-medium">Active</span>
                <span
                  className={
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ' +
                    (form.isActive
                      ? 'bg-primary'
                      : 'bg-[rgb(var(--muted))] border border-[rgb(var(--border))]')
                  }
                >
                  <span
                    className={
                      'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' +
                      (form.isActive ? 'translate-x-5' : 'translate-x-0.5')
                    }
                  />
                </span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, isLanding: !p.isLanding }))
                }
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg border border-[rgb(var(--border))]"
              >
                <span className="text-sm font-medium">
                  Use as site homepage when active
                </span>
                <span
                  className={
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ' +
                    (form.isLanding
                      ? 'bg-primary'
                      : 'bg-[rgb(var(--muted))] border border-[rgb(var(--border))]')
                  }
                >
                  <span
                    className={
                      'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' +
                      (form.isLanding ? 'translate-x-5' : 'translate-x-0.5')
                    }
                  />
                </span>
              </button>
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm"
            >
              {modal.mode === 'create' ? 'Create Promo' : 'Save Changes'}
            </button>
          </form>
        </Modal>
      )}
    </div>
  )
}
