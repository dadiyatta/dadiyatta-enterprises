import { useState, useRef, useEffect } from 'react'
import { X, ImagePlus } from 'lucide-react'
import { useShopListStore } from '../../store/shopListStore.js'
import { uploadImageFile } from '../../lib/upload.js'

export default function AddCustomItemModal({ isOpen, onClose }) {
  const addCustomItem = useShopListStore((state) => state.addCustomItem)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }

    if (file.size > 8 * 1024 * 1024) {
      setError('Image must be less than 8MB')
      return
    }

    setError('')
    setUploading(true)
    try {
      const data = await uploadImageFile(file, { folder: 'dadiyatta/custom', guest: true })
      setImagePreview(data.url)
    } catch (err) {
      const reader = new FileReader()
      reader.onload = () => {
        setImagePreview(reader.result)
        setError(
          err.message
            ? `Cloudinary unavailable (${err.message}). Using local image.`
            : 'Using local image'
        )
      }
      reader.readAsDataURL(file)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    const trimmedName = name.trim()
    const numPrice = Number(price)

    if (!trimmedName) {
      setError('Please enter the product name')
      return
    }

    if (!price || isNaN(numPrice) || numPrice <= 0) {
      setError('Please enter a valid price greater than 0')
      return
    }

    addCustomItem({
      name: trimmedName,
      price: numPrice,
      image: imagePreview,
      quantity: Math.max(1, Number(quantity) || 1),
    })

    setName('')
    setPrice('')
    setQuantity(1)
    setImagePreview(null)
    setError('')
    onClose()
  }

  const handleClose = () => {
    setName('')
    setPrice('')
    setQuantity(1)
    setImagePreview(null)
    setError('')
    setUploading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={handleClose} aria-hidden="true" />

      <div
        className="relative w-full sm:max-w-md bg-[rgb(var(--card))] rounded-t-3xl sm:rounded-3xl shadow-soft-lg flex flex-col overflow-hidden"
        style={{
          maxHeight: 'min(92dvh, 92vh)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-item-title"
      >
        {/* Sticky header */}
        <div className="shrink-0 sticky top-0 z-10 bg-[rgb(var(--card))] border-b border-[rgb(var(--border))] px-5 py-4 flex items-center justify-between rounded-t-3xl">
          <h2 id="custom-item-title" className="font-heading font-bold text-lg">
            Add Custom Item
          </h2>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-full hover:bg-[rgb(var(--muted))]"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable form body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div
            className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 space-y-4"
            style={{ WebkitOverflowScrolling: 'touch' }}
          >
            {/* Photo */}
            <div>
              <label className="block text-sm font-medium mb-2">Photo (optional)</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <div className="relative rounded-xl overflow-hidden border border-[rgb(var(--border))]">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-40 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImagePreview(null)
                      if (fileInputRef.current) fileInputRef.current.value = ''
                    }}
                    className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/60 text-white text-xs"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full h-36 rounded-xl border-2 border-dashed border-[rgb(var(--border))] flex flex-col items-center justify-center gap-2 text-[rgb(var(--muted-foreground))] hover:border-primary/40 hover:text-primary transition-colors"
                >
                  <ImagePlus className="w-8 h-8 opacity-60" />
                  <span className="text-sm">
                    {uploading ? 'Uploading…' : 'Tap to add photo'}
                  </span>
                </button>
              )}
            </div>

            {/* Name */}
            <div>
              <label htmlFor="custom-name" className="block text-sm font-medium mb-2">
                Product name <span className="text-red-500">*</span>
              </label>
              <input
                id="custom-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Peak Milk 400g, Indomie Carton..."
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            {/* Price */}
            <div>
              <label htmlFor="custom-price" className="block text-sm font-medium mb-2">
                Your price / budget (₦) <span className="text-red-500">*</span>
              </label>
              <input
                id="custom-price"
                type="number"
                inputMode="numeric"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="e.g. 5000"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            {/* Quantity */}
            <div>
              <label htmlFor="custom-qty" className="block text-sm font-medium mb-2">
                Quantity
              </label>
              <input
                id="custom-qty"
                type="number"
                inputMode="numeric"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            {/* Spacer so last fields aren't hidden under sticky footer on tiny screens */}
            <div className="h-2" />
          </div>

          {/* Sticky footer – always visible */}
          <div className="shrink-0 sticky bottom-0 z-10 border-t border-[rgb(var(--border))] bg-[rgb(var(--card))] px-5 pt-3 pb-4 sm:pb-5">
            <button
              type="submit"
              disabled={uploading}
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {uploading ? 'Please wait…' : 'Add to Shop List'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
