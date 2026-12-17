import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useShopListStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        const existing = get().items.find((item) => item.id === product.id)

        if (existing) {
          set({
            items: get().items.map((item) =>
              item.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          })
        } else {
          set({
            items: [
              ...get().items,
              {
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.images?.[0] || null,
                unit: product.unit || '',
                quantity,
                isCustom: false,
              },
            ],
          })
        }
      },

      addCustomItem: ({ name, price, image = null, quantity = 1 }) => {
        const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        set({
          items: [
            ...get().items,
            {
              id,
              name,
              price: Number(price) || 0,
              image,
              unit: '',
              quantity,
              isCustom: true,
            },
          ],
        })
      },

      removeItem: (id) => {
        set({
          items: get().items.filter((item) => item.id !== id),
        })
      },

      updateQuantity: (id, quantity) => {
        if (quantity < 1) {
          get().removeItem(id)
          return
        }
        set({
          items: get().items.map((item) =>
            item.id === id ? { ...item, quantity } : item
          ),
        })
      },

      clearList: () => set({ items: [] }),

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        )
      },
    }),
    {
      name: 'dadiyatta-shop-list',
    }
  )
)
