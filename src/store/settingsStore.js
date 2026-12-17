import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '../lib/api.js'

/**
 * Global delivery settings + active landing promo rules.
 * When a promo is the active homepage, its freeDelivery / delivery % / discount
 * override the global settings for Shop List, Quote, and Fulfil totals.
 */
export const useSettingsStore = create(
  persist(
    (set, get) => ({
      deliveryPercentage: 15,
      freeDelivery: false,
      freeDeliveryThreshold: 0,

      // Active landing promo commercial rules
      promoActive: false,
      promoName: '',
      discountPercent: 0,
      promoDeliveryOverride: null, // number | null

      setDeliveryPercentage: (value) => {
        const num = Math.min(100, Math.max(0, Number(value) || 0))
        set({ deliveryPercentage: num })
      },

      setFreeDelivery: (enabled) => {
        set({ freeDelivery: Boolean(enabled) })
      },

      /**
       * Effective delivery % for calculations:
       * - If free delivery → 0
       * - Else if active promo has override → use override
       * - Else global deliveryPercentage
       */
      getEffectiveDeliveryPercentage: () => {
        const {
          freeDelivery,
          deliveryPercentage,
          promoActive,
          promoDeliveryOverride,
        } = get()
        if (freeDelivery) return 0
        if (
          promoActive &&
          promoDeliveryOverride !== null &&
          promoDeliveryOverride !== undefined &&
          promoDeliveryOverride !== ''
        ) {
          return Number(promoDeliveryOverride) || 0
        }
        return deliveryPercentage
      },

      calculateDeliveryFee: (subtotal) => {
        const { freeDelivery } = get()
        if (freeDelivery) return 0
        const pct = get().getEffectiveDeliveryPercentage()
        return Math.round((Number(subtotal) * pct) / 100)
      },

      /**
       * Discount applied on item subtotal when promo is active landing.
       */
      calculateDiscount: (subtotal) => {
        const { promoActive, discountPercent } = get()
        if (!promoActive || !discountPercent || discountPercent <= 0) return 0
        return Math.round((Number(subtotal) * Number(discountPercent)) / 100)
      },

      calculateGrandTotal: (subtotal) => {
        const discount = get().calculateDiscount(subtotal)
        const afterDiscount = Math.max(0, Number(subtotal) - discount)
        const delivery = get().calculateDeliveryFee(afterDiscount)
        return afterDiscount + delivery
      },

      /**
       * Load global settings from API, then overlay active landing promo rules.
       */
      loadFromApi: async () => {
        try {
          const settingsData = await api.getSettings()
          const s = settingsData.settings || settingsData
          if (s) {
            set({
              deliveryPercentage:
                s.deliveryPercentage !== undefined
                  ? Number(s.deliveryPercentage)
                  : get().deliveryPercentage,
              freeDelivery:
                s.freeDelivery !== undefined
                  ? Boolean(s.freeDelivery)
                  : get().freeDelivery,
              freeDeliveryThreshold:
                s.freeDeliveryThreshold !== undefined
                  ? Number(s.freeDeliveryThreshold)
                  : get().freeDeliveryThreshold,
            })
          }
        } catch {
          // keep persisted values
        }

        try {
          const landing = await api.getActiveLanding()
          const promo = landing?.promo
          if (promo) {
            const override =
              promo.deliveryPercentageOverride !== null &&
              promo.deliveryPercentageOverride !== undefined
                ? Number(promo.deliveryPercentageOverride)
                : null
            set({
              promoActive: true,
              promoName: promo.name || promo.headline || 'Promo',
              discountPercent: Number(promo.discountPercent) || 0,
              promoDeliveryOverride: Number.isFinite(override) ? override : null,
              // Promo free delivery overrides global when landing is active
              freeDelivery: Boolean(promo.freeDelivery) || get().freeDelivery,
            })
          } else {
            set({
              promoActive: false,
              promoName: '',
              discountPercent: 0,
              promoDeliveryOverride: null,
            })
            // Re-sync free delivery from settings only (already loaded above)
            try {
              const settingsData = await api.getSettings()
              const s = settingsData.settings || settingsData
              if (s && s.freeDelivery !== undefined) {
                set({ freeDelivery: Boolean(s.freeDelivery) })
              }
            } catch {
              /* ignore */
            }
          }
        } catch {
          set({
            promoActive: false,
            promoName: '',
            discountPercent: 0,
            promoDeliveryOverride: null,
          })
        }
      },
    }),
    {
      name: 'dadiyatta-settings',
      partialize: (state) => ({
        deliveryPercentage: state.deliveryPercentage,
        freeDelivery: state.freeDelivery,
        freeDeliveryThreshold: state.freeDeliveryThreshold,
      }),
    }
  )
)
