import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Settings, Percent, Truck, Save, CheckCircle2, ArrowLeft } from 'lucide-react'
import { useSettingsStore } from '../store/settingsStore.js'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'

export default function AdminSettingsPage() {
  const {
    deliveryPercentage,
    freeDelivery,
    setDeliveryPercentage,
    setFreeDelivery,
  } = useSettingsStore()

  const [localPercentage, setLocalPercentage] = useState(String(deliveryPercentage))
  const [localFreeDelivery, setLocalFreeDelivery] = useState(freeDelivery)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [source, setSource] = useState('')
  const [zohoInfo, setZohoInfo] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await api.getSettings()
        if (cancelled) return
        const s = data.settings
        const pct = s.deliveryPercentage ?? 15
        const free = Boolean(s.freeDelivery)
        setLocalPercentage(String(pct))
        setLocalFreeDelivery(free)
        setDeliveryPercentage(pct)
        setFreeDelivery(free)
        setSource('server')
        if (data.zoho) setZohoInfo(data.zoho)
      } catch (err) {
        if (cancelled) return
        setLocalPercentage(String(deliveryPercentage))
        setLocalFreeDelivery(freeDelivery)
        setSource('local')
        setError(err.message || 'Could not load settings from API. Using local values.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const exampleSubtotal = 50000
  const previewFee = localFreeDelivery
    ? 0
    : Math.round((exampleSubtotal * (Number(localPercentage) || 0)) / 100)
  const previewTotal = exampleSubtotal + previewFee

  const handleSave = async (e) => {
    e.preventDefault()
    const num = Number(localPercentage)
    if (isNaN(num) || num < 0 || num > 100) {
      setError('Delivery percentage must be between 0 and 100')
      return
    }
    setError('')
    setDeliveryPercentage(num)
    setFreeDelivery(localFreeDelivery)

    try {
      await api.updateSettings({
        deliveryPercentage: num,
        freeDelivery: localFreeDelivery,
      })
      setSource('server')
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } catch (err) {
      setSource('local')
      setError(err.message || 'Saved locally only. API update failed.')
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      <div className="max-w-lg mx-auto">
        <Link
          to="/more"
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">Admin Settings</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Delivery fee & promotions
              {source && (
                <span className="ml-1">· {source === 'server' ? 'Synced with API' : 'Local only'}</span>
              )}
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-[rgb(var(--muted-foreground))]">Loading settings...</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
              <div className="flex items-center gap-2 mb-4">
                <Percent className="w-4 h-4 text-primary" />
                <h2 className="font-heading font-semibold">Delivery Percentage</h2>
              </div>
              <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4">
                This percentage is added to the customer’s subtotal as the delivery fee (unless Free Delivery is enabled).
              </p>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={localPercentage}
                  onChange={(e) => setLocalPercentage(e.target.value)}
                  className="w-28 px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
                <span className="text-sm font-medium">%</span>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {[10, 12, 15, 20].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setLocalPercentage(String(val))}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      Number(localPercentage) === val
                        ? 'bg-primary text-white'
                        : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))] hover:bg-primary/10'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-primary" />
                  <div>
                    <h2 className="font-heading font-semibold">Free Delivery</h2>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      When enabled, customers see “Free Delivery” instead of a fee
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setLocalFreeDelivery(!localFreeDelivery)}
                  className={`relative w-14 h-8 rounded-full transition-colors shrink-0 ${
                    localFreeDelivery ? 'bg-primary' : 'bg-[rgb(var(--muted))]'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${
                      localFreeDelivery ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-primary/5 border border-primary/20 p-5">
              <h3 className="font-semibold text-sm mb-3">Live Preview</h3>
              <p className="text-xs text-[rgb(var(--muted-foreground))] mb-3">
                Example with subtotal of {formatPrice(exampleSubtotal)}
              </p>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[rgb(var(--muted-foreground))]">Subtotal</span>
                  <span>{formatPrice(exampleSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[rgb(var(--muted-foreground))]">Delivery</span>
                  <span>
                    {localFreeDelivery ? (
                      <span className="text-primary font-semibold">Free Delivery</span>
                    ) : (
                      formatPrice(previewFee)
                    )}
                  </span>
                </div>
                <div className="flex justify-between font-heading font-bold pt-1 border-t border-primary/20">
                  <span>Grand Total</span>
                  <span className="text-primary">{formatPrice(previewTotal)}</span>
                </div>
              </div>
            </div>

            {error && (
              <p className="text-sm text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors"
            >
              {saved ? (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  Saved
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Save Settings
                </>
              )}
            </button>
          </form>
        )}

        <p className="text-center text-xs text-[rgb(var(--muted-foreground))] mt-6">
          Changes apply to new Shop Lists, Quotes and Fulfil Orders.
        </p>
      </div>
    </div>
  )
}
