import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, Check, Plus } from 'lucide-react'
import { useShopListStore } from '../../store/shopListStore.js'
import { useCatalogStore } from '../../store/catalogStore.js'
import { formatPrice } from '../../data/products.js'
import { cn } from '../../lib/utils.js'

export default function ProductCard({ product }) {
  const [justAdded, setJustAdded] = useState(false)
  const addItem = useShopListStore((state) => state.addItem)
  const items = useShopListStore((state) => state.items)
  const getCategoryById = useCatalogStore((state) => state.getCategoryById)
  const getBrandById = useCatalogStore((state) => state.getBrandById)

  const category = getCategoryById(product.categoryId)
  const brand = getBrandById(product.brandId)
  const images = product.images?.length > 0 ? product.images : []
  const inList = items.some((item) => item.id === product.id)
  const listItem = items.find((item) => item.id === product.id)
  const detailPath = `/shop/product/${product.id || product._id || product.slug}`

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 1500)
  }

  return (
    <div className="group bg-[rgb(var(--card))] rounded-2xl border border-[rgb(var(--border))] overflow-hidden hover:shadow-soft-lg hover:border-primary/20 transition-all duration-300 flex flex-col h-full min-w-0">
      <Link to={detailPath} className="block relative aspect-square bg-[rgb(var(--muted))] overflow-hidden shrink-0">
        {images.length > 0 ? (
          <img
            src={images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[rgb(var(--muted-foreground))]">
            <ShoppingBag className="w-10 h-10 sm:w-12 sm:h-12 opacity-30" />
          </div>
        )}

        {category && (
          <span className="absolute top-2 left-2 max-w-[85%] truncate px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-primary/90 text-white text-[10px] sm:text-[11px] font-semibold backdrop-blur-sm">
            {category.name}
          </span>
        )}
      </Link>

      <div className="p-2.5 sm:p-4 flex flex-col flex-1 min-w-0 gap-1">
        {brand && (
          <p className="text-[10px] sm:text-[11px] font-medium text-[rgb(var(--muted-foreground))] uppercase tracking-wide truncate">
            {brand.name}
          </p>
        )}

        <Link to={detailPath} className="min-w-0">
          <h3 className="font-heading font-semibold text-sm sm:text-[15px] leading-snug line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        {product.unit && (
          <p className="text-[11px] sm:text-xs text-[rgb(var(--muted-foreground))] truncate">
            {product.unit}
          </p>
        )}

        {product.description && (
          <p className="text-[11px] sm:text-xs text-[rgb(var(--muted-foreground))] line-clamp-2 hidden xs:block sm:block">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-2 space-y-2 min-w-0">
          <p className="font-heading font-bold text-base sm:text-lg text-primary truncate">
            {formatPrice(product.price)}
          </p>

          <button
            type="button"
            onClick={handleAdd}
            className={cn(
              'w-full min-h-[40px] sm:min-h-[44px] flex items-center justify-center gap-1 sm:gap-2 px-2 py-2 rounded-xl text-[11px] sm:text-sm font-semibold transition-all leading-tight',
              justAdded || inList
                ? 'bg-primary/10 text-primary border border-primary/20'
                : 'bg-primary hover:bg-primary-dark text-white shadow-sm'
            )}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">Added</span>
              </>
            ) : inList ? (
              <>
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate">Add more ({listItem?.quantity || 0})</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="truncate sm:hidden">Add</span>
                <span className="truncate hidden sm:inline">Add to Shop List</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
