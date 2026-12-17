import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  Store,
  FileText,
  CreditCard,
  PackagePlus,
} from 'lucide-react'
import { useShopListStore } from '../store/shopListStore.js'
import { useSettingsStore } from '../store/settingsStore.js'
import { formatPrice } from '../data/products.js'
import AddCustomItemModal from '../components/shop/AddCustomItemModal.jsx'

export default function ShopListPage() {
  const { items, updateQuantity, removeItem, getSubtotal, clearList } = useShopListStore()
  const {
    freeDelivery,
    deliveryPercentage,
    promoActive,
    promoName,
    discountPercent,
    calculateDeliveryFee,
    calculateDiscount,
    calculateGrandTotal,
    getEffectiveDeliveryPercentage,
    loadFromApi,
  } = useSettingsStore()

  const [showCustomModal, setShowCustomModal] = useState(false)

  useEffect(() => {
    loadFromApi()
  }, [loadFromApi])

  const subtotal = getSubtotal()
  const discount = calculateDiscount(subtotal)
  const afterDiscount = Math.max(0, subtotal - discount)
  const deliveryFee = calculateDeliveryFee(afterDiscount)
  const grandTotal = calculateGrandTotal(subtotal)
  const effectiveDeliveryPct = getEffectiveDeliveryPercentage()

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto text-center">
          <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-[rgb(var(--muted-foreground))]" />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">Your Shop List is empty</h1>
          <p className="text-[rgb(var(--muted-foreground))] mb-6">
            Browse the shop and add rice, beans, oil, garri and more, or add a custom item.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors"
            >
              <Store className="w-5 h-5" />
              Go to Shop
            </Link>
            <button
              onClick={() => setShowCustomModal(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[rgb(var(--border))] font-semibold hover:bg-[rgb(var(--muted))] transition-colors"
            >
              <PackagePlus className="w-5 h-5" />
              Add Custom Item
            </button>
          </div>
        </div>

        <AddCustomItemModal
          isOpen={showCustomModal}
          onClose={() => setShowCustomModal(false)}
        />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-36 md:pb-10">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold">Your Shop List</h1>
          <p className="text-sm text-[rgb(var(--muted-foreground))]">
            {items.length} item{items.length !== 1 ? 's' : ''} • Live totals
          </p>
        </div>
        <button
          onClick={clearList}
          className="text-sm text-[rgb(var(--muted-foreground))] hover:text-red-500 transition-colors"
        >
          Clear all
        </button>
      </div>

      <div className="space-y-3 mb-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex gap-3 p-3 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
          >
            <div className="w-20 h-20 rounded-xl bg-[rgb(var(--muted))] overflow-hidden shrink-0">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ShoppingBag className="w-8 h-8 text-[rgb(var(--muted-foreground))] opacity-40" />
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-sm leading-snug line-clamp-2">
                    {item.name}
                  </h3>
                  {item.isCustom && (
                    <span className="inline-block mt-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-accent/20 text-accent-dark">
                      Custom
                    </span>
                  )}
                  {item.unit && !item.isCustom && (
                    <p className="text-xs text-[rgb(var(--muted-foreground))] mt-0.5">
                      {item.unit}
                    </p>
                  )}
                </div>
                <p className="font-heading font-bold text-sm shrink-0">
                  {formatPrice(item.price * item.quantity)}
                </p>
              </div>

              <p className="text-xs text-[rgb(var(--muted-foreground))] mt-1">
                {formatPrice(item.price)} each
              </p>

              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-lg border border-[rgb(var(--border))] flex items-center justify-center hover:bg-[rgb(var(--muted))] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-lg border border-[rgb(var(--border))] flex items-center justify-center hover:bg-[rgb(var(--muted))] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => removeItem(item.id)}
                  className="p-2 rounded-lg text-[rgb(var(--muted-foreground))] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => setShowCustomModal(true)}
        className="w-full mb-6 flex items-center justify-center gap-2 py-3.5 rounded-2xl border-2 border-dashed border-[rgb(var(--border))] text-sm font-medium text-[rgb(var(--muted-foreground))] hover:border-primary/40 hover:text-primary hover:bg-primary/5 transition-colors"
      >
        <PackagePlus className="w-5 h-5" />
        Add Custom Item (name + photo + price)
      </button>

      <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5 mb-5">
        <h2 className="font-heading font-semibold mb-4">Order Summary</h2>

        {promoActive && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-accent/15 text-xs font-medium">
            Promo active{promoName ? `: ${promoName}` : ''}
            {discountPercent > 0 ? ` · ${discountPercent}% off` : ''}
            {freeDelivery ? ' · Free delivery' : ''}
          </div>
        )}

        <div className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-[rgb(var(--muted-foreground))]">Subtotal</span>
            <span className="font-medium">{formatPrice(subtotal)}</span>
          </div>

          {discount > 0 && (
            <div className="flex items-center justify-between text-primary">
              <span>Promo discount ({discountPercent}%)</span>
              <span className="font-medium">−{formatPrice(discount)}</span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-[rgb(var(--muted-foreground))]">
              Delivery
              {!freeDelivery && (
                <span className="text-xs ml-1">({effectiveDeliveryPct}%)</span>
              )}
            </span>
            <span className="font-medium">
              {freeDelivery ? (
                <span className="text-primary font-semibold">Free Delivery</span>
              ) : (
                formatPrice(deliveryFee)
              )}
            </span>
          </div>

          <div className="border-t border-[rgb(var(--border))] pt-2.5 mt-2.5">
            <div className="flex items-center justify-between">
              <span className="font-heading font-semibold">Grand Total</span>
              <span className="font-heading font-bold text-xl text-primary">
                {formatPrice(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {(() => {
        const hasCustom = items.some((item) => item.isCustom)
        return (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                to="/quote"
                className="flex items-center justify-center gap-2 py-4 rounded-2xl border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-colors"
              >
                <FileText className="w-5 h-5" />
                Submit as Quote
              </Link>

              {hasCustom ? (
                <button
                  type="button"
                  disabled
                  title="Fulfil is only available when all items are from the shop catalog"
                  className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))] font-semibold cursor-not-allowed opacity-60"
                >
                  <CreditCard className="w-5 h-5" />
                  Fulfil Order
                </button>
              ) : (
                <Link
                  to="/fulfil"
                  className="flex items-center justify-center gap-2 py-4 rounded-2xl bg-primary hover:bg-primary-dark text-white font-semibold transition-colors shadow-sm"
                >
                  <CreditCard className="w-5 h-5" />
                  Fulfil Order
                </Link>
              )}
            </div>

            <p className="text-center text-xs text-[rgb(var(--muted-foreground))] mt-4">
              {hasCustom
                ? 'Your list has custom items — use Submit as Quote so a sales rep can confirm prices. Fulfil is for catalog-only lists.'
                : 'Quote = sales rep calls you to finalize. Fulfil = pay now and we deliver.'}
            </p>
          </>
        )
      })()}

      <div className="mt-4 text-center">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline"
        >
          <Store className="w-4 h-4" />
          Continue Shopping
        </Link>
      </div>

      <AddCustomItemModal
        isOpen={showCustomModal}
        onClose={() => setShowCustomModal(false)}
      />
    </div>
  )
}
