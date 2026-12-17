import { useState, useEffect, useRef, useCallback } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ShoppingBag,
  Share2,
  Check,
  Plus,
  Package,
} from 'lucide-react'
import { useCatalogStore } from '../store/catalogStore.js'
import { useShopListStore } from '../store/shopListStore.js'
import { formatPrice } from '../data/products.js'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

const AUTO_MS = 3500

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const products = useCatalogStore((s) => s.products)
  const getCategoryById = useCatalogStore((s) => s.getCategoryById)
  const getBrandById = useCatalogStore((s) => s.getBrandById)
  const addItem = useShopListStore((s) => s.addItem)
  const items = useShopListStore((s) => s.items)

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [current, setCurrent] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)
  const [justAdded, setJustAdded] = useState(false)
  const [shareNote, setShareNote] = useState('')
  const touchStartX = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      const local = products.find(
        (p) => String(p.id) === String(id) || String(p._id) === String(id) || p.slug === id
      )
      if (local) {
        if (!cancelled) {
          setProduct(local)
          setLoading(false)
        }
        return
      }
      try {
        const data = await api.getProduct(id)
        if (cancelled) return
        if (data.product) {
          const p = data.product
          setProduct({
            id: p._id || p.id,
            name: p.name,
            slug: p.slug,
            description: p.description || '',
            price: p.price,
            categoryId: p.category?._id || p.category || p.categoryId || '',
            brandId: p.brand?._id || p.brand || p.brandId || '',
            images: p.images || [],
            unit: p.unit || '',
            inStock: p.inStock !== false,
          })
        } else {
          setProduct(null)
        }
      } catch {
        if (!cancelled) setProduct(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id, products])

  const images = product?.images?.length ? product.images : []

  const stopAuto = useCallback(() => {
    setAutoPlay(false)
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!autoPlay || images.length < 2) return
    timerRef.current = setInterval(() => {
      setCurrent((c) => (c + 1) % images.length)
    }, AUTO_MS)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [autoPlay, images.length])

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
    stopAuto()
  }

  const onTouchEnd = (e) => {
    if (touchStartX.current == null || images.length < 2) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(dx) > 40) {
      if (dx < 0) setCurrent((c) => (c + 1) % images.length)
      else setCurrent((c) => (c - 1 + images.length) % images.length)
    }
    touchStartX.current = null
  }

  const handleAdd = () => {
    if (!product) return
    addItem(product, 1)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1500)
  }

  const handleShare = async () => {
    const url = window.location.href
    const title = product?.name || 'Dadiyatta product'
    try {
      if (navigator.share) {
        await navigator.share({ title, text: title, url })
        setShareNote('Shared')
      } else {
        await navigator.clipboard.writeText(url)
        setShareNote('Link copied')
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url)
        setShareNote('Link copied')
      } catch {
        setShareNote('Could not share')
      }
    }
    setTimeout(() => setShareNote(''), 2000)
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center text-[rgb(var(--muted-foreground))]">
        Loading product...
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
        <p className="font-medium mb-2">Product not found</p>
        <Link to="/shop" className="text-primary text-sm font-semibold">
          Back to Shop
        </Link>
      </div>
    )
  }

  const category = getCategoryById(product.categoryId)
  const brand = getBrandById(product.brandId)
  const inList = items.some((item) => item.id === product.id)
  const listItem = items.find((item) => item.id === product.id)

  return (
    <div className="pb-28">
      <div className="container mx-auto px-4 pt-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-3"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Carousel */}
      <div
        className="relative w-full aspect-square max-h-[70vh] bg-[rgb(var(--muted))] overflow-hidden"
        onClick={stopAuto}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        role="presentation"
      >
        {images.length > 0 ? (
          <img
            src={images[current]}
            alt={`${product.name} ${current + 1}`}
            className="w-full h-full object-cover select-none"
            draggable={false}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[rgb(var(--muted-foreground))]">
            <ShoppingBag className="w-16 h-16 opacity-30" />
          </div>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  stopAuto()
                  setCurrent(idx)
                }}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  idx === current ? 'w-5 bg-white' : 'w-1.5 bg-white/50'
                )}
                aria-label={`Image ${idx + 1}`}
              />
            ))}
          </div>
        )}

        {images.length > 1 && autoPlay && (
          <span className="absolute top-3 right-3 text-[10px] font-medium bg-black/40 text-white px-2 py-1 rounded-full">
            Auto
          </span>
        )}
      </div>

      {/* Overview */}
      <div className="container mx-auto px-4 py-5">
        <div className="flex flex-wrap gap-2 mb-2">
          {category && (
            <span className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-[11px] font-semibold">
              {category.name}
            </span>
          )}
          {brand && (
            <span className="px-2.5 py-1 rounded-lg bg-[rgb(var(--muted))] text-[11px] font-medium uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
              {brand.name}
            </span>
          )}
        </div>

        <h1 className="font-heading text-xl sm:text-2xl font-bold leading-snug mb-1">
          {product.name}
        </h1>
        {product.unit && (
          <p className="text-sm text-[rgb(var(--muted-foreground))] mb-3">{product.unit}</p>
        )}

        <p className="font-heading text-2xl sm:text-3xl font-bold text-primary mb-5">
          {formatPrice(product.price)}
        </p>

        <div className="flex gap-2 sm:gap-3">
          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              'flex-1 min-h-[48px] flex items-center justify-center gap-2 px-3 py-3 rounded-2xl text-sm font-semibold transition-all',
              justAdded || inList
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'bg-primary hover:bg-primary-dark text-white'
            )}
          >
            {justAdded ? (
              <>
                <Check className="w-5 h-5 shrink-0" />
                Added
              </>
            ) : inList ? (
              <>
                <Plus className="w-5 h-5 shrink-0" />
                Add more ({listItem?.quantity || 0})
              </>
            ) : (
              <>
                <ShoppingBag className="w-5 h-5 shrink-0" />
                Add to Shop List
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[48px] min-w-[48px] px-4 rounded-2xl border border-[rgb(var(--border))] flex items-center justify-center hover:bg-[rgb(var(--muted))]"
            aria-label="Share product"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
        {shareNote && (
          <p className="text-xs text-primary text-center mt-2">{shareNote}</p>
        )}

        {/* Description */}
        <section className="mt-8 pt-6 border-t border-[rgb(var(--border))]">
          <h2 className="font-heading font-bold text-lg mb-3">Description</h2>
          {product.description ? (
            <p className="text-sm leading-relaxed text-[rgb(var(--muted-foreground))] whitespace-pre-wrap">
              {product.description}
            </p>
          ) : (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              No extra description for this product.
            </p>
          )}
        </section>

        <div className="mt-8">
          <Link
            to="/shop"
            className="text-sm font-medium text-primary hover:underline"
          >
            ← Continue shopping
          </Link>
        </div>
      </div>
    </div>
  )
}
