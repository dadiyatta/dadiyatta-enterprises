import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  categories as seedCategories,
  brands as seedBrands,
  products as seedProducts,
} from '../data/products.js'

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

export const useCatalogStore = create(
  persist(
    (set, get) => ({
      categories: seedCategories,
      brands: seedBrands,
      products: seedProducts,
      seeded: true,

      // ---------- Categories ----------
      addCategory: ({ name, slug }) => {
        const id = generateId('cat')
        const finalSlug =
          slug?.trim() ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        set({
          categories: [
            ...get().categories,
            { id, name: name.trim(), slug: finalSlug },
          ],
        })
        return id
      },

      updateCategory: (id, data) => {
        set({
          categories: get().categories.map((c) =>
            c.id === id
              ? {
                  ...c,
                  name: data.name?.trim() || c.name,
                  slug:
                    data.slug?.trim() ||
                    data.name
                      ?.toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '') ||
                    c.slug,
                }
              : c
          ),
        })
      },

      deleteCategory: (id) => {
        const used = get().products.some((p) => p.categoryId === id)
        if (used) {
          return { ok: false, message: 'Category is used by products. Reassign or delete those products first.' }
        }
        set({ categories: get().categories.filter((c) => c.id !== id) })
        return { ok: true }
      },

      // ---------- Brands ----------
      addBrand: ({ name, slug }) => {
        const id = generateId('brand')
        const finalSlug =
          slug?.trim() ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        set({
          brands: [...get().brands, { id, name: name.trim(), slug: finalSlug }],
        })
        return id
      },

      updateBrand: (id, data) => {
        set({
          brands: get().brands.map((b) =>
            b.id === id
              ? {
                  ...b,
                  name: data.name?.trim() || b.name,
                  slug:
                    data.slug?.trim() ||
                    data.name
                      ?.toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '') ||
                    b.slug,
                }
              : b
          ),
        })
      },

      deleteBrand: (id) => {
        const used = get().products.some((p) => p.brandId === id)
        if (used) {
          return { ok: false, message: 'Brand is used by products. Reassign or delete those products first.' }
        }
        set({ brands: get().brands.filter((b) => b.id !== id) })
        return { ok: true }
      },

      // ---------- Products ----------
      addProduct: (data) => {
        const id = generateId('prod')
        const product = {
          id,
          name: data.name.trim(),
          slug:
            data.slug?.trim() ||
            data.name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, ''),
          description: data.description?.trim() || '',
          price: Number(data.price) || 0,
          categoryId: data.categoryId || '',
          brandId: data.brandId || '',
          images: (data.images || []).filter(Boolean).slice(0, 3),
          unit: data.unit?.trim() || '',
          inStock: data.inStock !== false,
        }
        set({ products: [product, ...get().products] })
        return id
      },

      updateProduct: (id, data) => {
        set({
          products: get().products.map((p) => {
            if (p.id !== id) return p
            return {
              ...p,
              name: data.name?.trim() ?? p.name,
              slug:
                data.slug?.trim() ||
                data.name
                  ?.toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/(^-|-$)/g, '') ||
                p.slug,
              description: data.description !== undefined ? data.description.trim() : p.description,
              price: data.price !== undefined ? Number(data.price) || 0 : p.price,
              categoryId: data.categoryId !== undefined ? data.categoryId : p.categoryId,
              brandId: data.brandId !== undefined ? data.brandId : p.brandId,
              images:
                data.images !== undefined
                  ? data.images.filter(Boolean).slice(0, 3)
                  : p.images,
              unit: data.unit !== undefined ? data.unit.trim() : p.unit,
              inStock: data.inStock !== undefined ? data.inStock : p.inStock,
            }
          }),
        })
      },

      deleteProduct: (id) => {
        set({ products: get().products.filter((p) => p.id !== id) })
      },

      getCategoryById: (id) => get().categories.find((c) => c.id === id) || null,
      getBrandById: (id) => get().brands.find((b) => b.id === id) || null,
      getProductById: (id) => get().products.find((p) => p.id === id) || null,
    }),
    {
      name: 'dadiyatta-catalog',
    }
  )
)
