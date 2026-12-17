import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Pencil,
  Trash2,
  X,
  ImagePlus,
  Package,
  Tag,
  Layers,
  Check,
  Search,
} from 'lucide-react'
import { useCatalogStore } from '../store/catalogStore.js'
import { api } from '../lib/api.js'
import { uploadImageFile } from '../lib/upload.js'
import { formatPrice } from '../data/products.js'
import { cn } from '../lib/utils.js'

const TABS = [
  { id: 'products', label: 'Products', icon: Package },
  { id: 'categories', label: 'Categories', icon: Layers },
  { id: 'brands', label: 'Brands', icon: Tag },
]

function Modal({ title, onClose, children, footer, wide }) {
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
        className={cn(
          'relative w-full bg-[rgb(var(--card))] rounded-t-3xl sm:rounded-3xl shadow-soft-lg flex flex-col overflow-hidden',
          wide ? 'sm:max-w-2xl' : 'sm:max-w-md'
        )}
        style={{
          maxHeight: 'min(92dvh, 92vh)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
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
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 sticky bottom-0 z-10 border-t border-[rgb(var(--border))] bg-[rgb(var(--card))] px-5 pt-3 pb-4 sm:pb-5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default function AdminCatalogPage() {
  const {
    categories,
    brands,
    products,
    addCategory,
    updateCategory,
    deleteCategory,
    addBrand,
    updateBrand,
    deleteBrand,
    addProduct,
    updateProduct,
    deleteProduct,
  } = useCatalogStore()

  const [apiSource, setApiSource] = useState('')
  const [apiError, setApiError] = useState('')

  const loadCatalogFromApi = async () => {
    setApiError('')
    try {
      const [prodRes, catRes, brandRes] = await Promise.all([
        api.getAllProductsAdmin().catch(() => api.getProducts()),
        api.getCategories(),
        api.getBrands(),
      ])
      const products = (prodRes.products || []).map((p) => ({
        id: p._id || p.id,
        name: p.name,
        slug: p.slug,
        description: p.description || '',
        price: p.price,
        categoryId: typeof p.category === 'object' ? p.category?._id : (p.category || p.categoryId || ''),
        brandId: typeof p.brand === 'object' ? p.brand?._id : (p.brand || p.brandId || ''),
        images: p.images || [],
        unit: p.unit || '',
        inStock: p.inStock !== false,
        _serverId: p._id,
      }))
      const categories = (catRes.categories || []).map((c) => ({
        id: c._id || c.id,
        name: c.name,
        slug: c.slug,
        _serverId: c._id,
      }))
      const brands = (brandRes.brands || []).map((b) => ({
        id: b._id || b.id,
        name: b.name,
        slug: b.slug,
        _serverId: b._id,
      }))
      useCatalogStore.setState({ products, categories, brands })
      setApiSource('server')
    } catch (err) {
      setApiSource('local')
      setApiError(err.message || 'Using local catalog')
    }
  }

  useEffect(() => {
    loadCatalogFromApi()
  }, [])

  const [tab, setTab] = useState('products')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const fileRefs = [useRef(null), useRef(null), useRef(null)]

  const showMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 3000)
  }

  const openCreate = (type) => {
    setError('')
    // Normalize plural tab ids if ever passed
    if (type === 'categories' || type === 'categorie') type = 'category'
    if (type === 'brands') type = 'brand'
    if (type === 'products') type = 'product'
    if (type === 'category') {
      setForm({ name: '', slug: '' })
    } else if (type === 'brand') {
      setForm({ name: '', slug: '' })
    } else {
      setForm({
        name: '',
        description: '',
        price: '',
        unit: '',
        categoryId: categories[0]?.id || '',
        brandId: brands[0]?.id || '',
        images: ['', '', ''],
        inStock: true,
      })
    }
    setModal({ type, mode: 'create' })
  }

  const openEdit = (type, item) => {
    setError('')
    if (type === 'category' || type === 'brand') {
      setForm({ name: item.name, slug: item.slug })
    } else {
      const imgs = [...(item.images || [])]
      while (imgs.length < 3) imgs.push('')
      setForm({
        name: item.name,
        description: item.description || '',
        price: String(item.price),
        unit: item.unit || '',
        categoryId: item.categoryId || '',
        brandId: item.brandId || '',
        images: imgs.slice(0, 3),
        inStock: item.inStock !== false,
      })
    }
    setModal({ type, mode: 'edit', item })
  }

  const closeModal = () => {
    setModal(null)
    setForm({})
    setError('')
  }

  const [uploadingIndex, setUploadingIndex] = useState(null)

  const handleImageFile = async (index, e) => {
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
    setUploadingIndex(index)
    try {
      const data = await uploadImageFile(file, { folder: 'dadiyatta/products' })
      const images = [...(form.images || ['', '', ''])]
      images[index] = data.url
      setForm((prev) => ({ ...prev, images }))
      showMessage('Image uploaded to Cloudinary')
    } catch (err) {
      // Fallback: local data URL so admin can still save offline
      const reader = new FileReader()
      reader.onload = () => {
        const images = [...(form.images || ['', '', ''])]
        images[index] = reader.result
        setForm((prev) => ({ ...prev, images }))
        setError(err.message ? `Cloudinary: ${err.message}. Using local preview.` : 'Upload failed; using local preview')
      }
      reader.readAsDataURL(file)
    } finally {
      setUploadingIndex(null)
    }
  }

  const removeImage = (index) => {
    const images = [...(form.images || ['', '', ''])]
    images[index] = ''
    setForm((prev) => ({ ...prev, images }))
    if (fileRefs[index].current) fileRefs[index].current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (modal.type === 'category') {
      if (!form.name?.trim()) {
        setError('Category name is required')
        return
      }
      const payload = {
        name: form.name.trim(),
        slug: form.slug?.trim() || undefined,
      }
      try {
        if (modal.mode === 'create') {
          await api.createCategory(payload)
          showMessage('Category created on server')
        } else {
          const sid = modal.item._serverId || modal.item.id
          await api.updateCategory(sid, payload)
          showMessage('Category updated on server')
        }
        await loadCatalogFromApi()
        closeModal()
      } catch (err) {
        setError(err.message || 'Could not save category')
        // Keep modal open so admin can fix and retry
      }
      return
    }

    if (modal.type === 'brand') {
      if (!form.name?.trim()) {
        setError('Brand name is required')
        return
      }
      const payload = {
        name: form.name.trim(),
        slug: form.slug?.trim() || undefined,
      }
      try {
        if (modal.mode === 'create') {
          await api.createBrand(payload)
          showMessage('Brand created on server')
        } else {
          const sid = modal.item._serverId || modal.item.id
          await api.updateBrand(sid, payload)
          showMessage('Brand updated on server')
        }
        await loadCatalogFromApi()
        closeModal()
      } catch (err) {
        setError(err.message || 'Could not save brand')
      }
      return
    }

    if (!form.name?.trim()) {
      setError('Product name is required')
      return
    }
    if (!form.price || Number(form.price) <= 0) {
      setError('Valid price is required')
      return
    }
    if (!form.categoryId) {
      setError('Please select a category')
      return
    }

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      unit: form.unit,
      category: form.categoryId,
      brand: form.brandId || null,
      images: (form.images || []).filter(Boolean),
      inStock: form.inStock !== false,
    }

    try {
      if (modal.mode === 'create') {
        await api.createProduct(payload)
        showMessage('Product created on server')
      } else {
        const sid = modal.item._serverId || modal.item.id
        await api.updateProduct(sid, payload)
        showMessage('Product updated on server')
      }
      await loadCatalogFromApi()
    } catch (err) {
      if (modal.mode === 'create') {
        addProduct({ ...form, price: Number(form.price), images: payload.images })
      } else {
        updateProduct(modal.item.id, { ...form, price: Number(form.price), images: payload.images })
      }
      showMessage(err.message ? `Saved locally (${err.message})` : 'Saved locally')
    }
    closeModal()
  }

  const handleDeleteCategory = async (item) => {
    if (!window.confirm(`Delete category "${item.name}"?`)) return
    try {
      await api.deleteCategory(item._serverId || item.id)
      await loadCatalogFromApi()
      showMessage('Category deleted on server')
    } catch (err) {
      const result = deleteCategory(item.id)
      if (!result.ok) {
        alert(result.message || err.message)
        return
      }
      showMessage(err.message ? `Deleted locally (${err.message})` : 'Deleted locally')
    }
  }

  const handleDeleteBrand = async (item) => {
    if (!window.confirm(`Delete brand "${item.name}"?`)) return
    try {
      await api.deleteBrand(item._serverId || item.id)
      await loadCatalogFromApi()
      showMessage('Brand deleted on server')
    } catch (err) {
      const result = deleteBrand(item.id)
      if (!result.ok) {
        alert(result.message || err.message)
        return
      }
      showMessage(err.message ? `Deleted locally (${err.message})` : 'Deleted locally')
    }
  }

  const handleDeleteProduct = async (item) => {
    if (!window.confirm(`Delete product "${item.name}"?`)) return
    try {
      await api.deleteProduct(item._serverId || item.id)
      await loadCatalogFromApi()
      showMessage('Product deleted on server')
    } catch (err) {
      deleteProduct(item.id)
      showMessage(err.message ? `Deleted locally (${err.message})` : 'Deleted locally')
    }
  }

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.unit?.toLowerCase().includes(q)
    )
  })

  const filteredCategories = categories.filter((c) =>
    !search.trim() ? true : c.name.toLowerCase().includes(search.toLowerCase())
  )

  const filteredBrands = brands.filter((b) =>
    !search.trim() ? true : b.name.toLowerCase().includes(search.toLowerCase())
  )

  const getCatName = (id) => categories.find((c) => c.id === id)?.name || '—'
  const getBrandName = (id) => brands.find((b) => b.id === id)?.name || '—'

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-5xl mx-auto">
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
              Catalog Management
            </h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Products, categories and brands for the Shop
            </p>
          </div>
          <button
            onClick={() => openCreate(tab === 'products' ? 'product' : tab === 'categories' ? 'category' : 'brand')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add {tab === 'products' ? 'Product' : tab === 'categories' ? 'Category' : 'Brand'}
          </button>
        </div>

        {message && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-primary/10 text-primary text-sm font-medium">
            <Check className="w-4 h-4" />
            {message}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl bg-[rgb(var(--muted))] mb-5 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                onClick={() => {
                  setTab(t.id)
                  setSearch('')
                }}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap',
                  tab === t.id
                    ? 'bg-[rgb(var(--card))] text-primary shadow-sm'
                    : 'text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))]'
                )}
              >
                <Icon className="w-4 h-4" />
                {t.label}
                <span className="text-xs opacity-70">
                  (
                  {t.id === 'products'
                    ? products.length
                    : t.id === 'categories'
                      ? categories.length
                      : brands.length}
                  )
                </span>
              </button>
            )
          })}
        </div>

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>

        {/* ========== PRODUCTS TAB ========== */}
        {tab === 'products' && (
          <div className="space-y-3">
            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-12 text-center text-[rgb(var(--muted-foreground))]">
                No products found
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-3 p-3 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <div className="w-16 h-16 rounded-xl bg-[rgb(var(--muted))] overflow-hidden shrink-0">
                    {product.images?.[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-6 h-6 opacity-30" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
                    <p className="text-xs text-[rgb(var(--muted-foreground))]">
                      {getCatName(product.categoryId)} • {getBrandName(product.brandId)}
                      {product.unit ? ` • ${product.unit}` : ''}
                    </p>
                    <p className="font-heading font-bold text-primary text-sm mt-0.5">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      onClick={() => openEdit('product', product)}
                      className="p-2 rounded-lg hover:bg-[rgb(var(--muted))] transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ========== CATEGORIES TAB ========== */}
        {tab === 'categories' && (
          <div className="space-y-2">
            {filteredCategories.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-12 text-center text-[rgb(var(--muted-foreground))]">
                No categories found
              </div>
            ) : (
              filteredCategories.map((cat) => {
                const count = products.filter((p) => p.categoryId === cat.id).length
                return (
                  <div
                    key={cat.id}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      {cat.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{cat.name}</p>
                      <p className="text-xs text-[rgb(var(--muted-foreground))]">
                        {count} product{count !== 1 ? 's' : ''} • {cat.slug}
                      </p>
                    </div>
                    <button
                      onClick={() => openEdit('category', cat)}
                      className="p-2 rounded-lg hover:bg-[rgb(var(--muted))]"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(cat)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* ========== BRANDS TAB ========== */}
        {tab === 'brands' && (
          <div className="space-y-2">
            {filteredBrands.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-12 text-center text-[rgb(var(--muted-foreground))]">
                No brands found
              </div>
            ) : (
              filteredBrands.map((brand) => {
                const count = products.filter((p) => p.brandId === brand.id).length
                return (
                  <div
                    key={brand.id}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                  >
                    <div className="w-10 h-10 rounded-xl bg-accent/15 text-accent-dark flex items-center justify-center font-bold text-sm">
                      {brand.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{brand.name}</p>
                      <p className="text-xs text-[rgb(var(--muted-foreground))]">
                        {count} product{count !== 1 ? 's' : ''} • {brand.slug}
                      </p>
                    </div>
                    <button
                      onClick={() => openEdit('brand', brand)}
                      className="p-2 rounded-lg hover:bg-[rgb(var(--muted))]"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBrand(brand)}
                      className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>

      {/* ========== MODALS ========== */}
      {modal && (modal.type === 'category' || modal.type === 'brand') && (
        <Modal
          title={
            modal.mode === 'create'
              ? `Add ${modal.type === 'category' ? 'Category' : 'Brand'}`
              : `Edit ${modal.type === 'category' ? 'Category' : 'Brand'}`
          }
          onClose={closeModal}
          footer={
            <button
              type="submit"
              form="catalog-category-brand-form"
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors"
            >
              {modal.mode === 'create' ? 'Create' : 'Save Changes'}
            </button>
          }
        >
          <form id="catalog-category-brand-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name || ''}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder={modal.type === 'category' ? 'e.g. Rice' : 'e.g. Royal Stallion'}
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Slug (optional)</label>
              <input
                type="text"
                value={form.slug || ''}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="auto-generated if empty"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
            {error && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
          </form>
        </Modal>
      )}

      {modal && modal.type === 'product' && (
        <Modal
          title={modal.mode === 'create' ? 'Add Product' : 'Edit Product'}
          onClose={closeModal}
          wide
          footer={
            <button
              type="submit"
              form="catalog-product-form"
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors"
            >
              {modal.mode === 'create' ? 'Create Product' : 'Save Changes'}
            </button>
          }
        >
          <form id="catalog-product-form" onSubmit={handleSubmit} className="space-y-4">
            {/* Images */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Images (max 3){uploadingIndex !== null ? (
                      <span className="ml-2 text-primary font-normal">Uploading…</span>
                    ) : null}
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[0, 1, 2].map((idx) => (
                  <div key={idx}>
                    <input
                      ref={fileRefs[idx]}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageFile(idx, e)}
                    />
                    {form.images?.[idx] ? (
                      <div className="relative aspect-square rounded-xl overflow-hidden bg-[rgb(var(--muted))]">
                        <img
                          src={form.images[idx]}
                          alt={`Preview ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileRefs[idx].current?.click()}
                        className="w-full aspect-square rounded-xl border-2 border-dashed border-[rgb(var(--border))] flex flex-col items-center justify-center gap-1 hover:border-primary/40 hover:bg-primary/5 transition-colors"
                      >
                        <ImagePlus className="w-5 h-5 text-[rgb(var(--muted-foreground))]" />
                        <span className="text-[10px] text-[rgb(var(--muted-foreground))]">
                          Image {idx + 1}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Product Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name || ''}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Royal Stallion Rice 50kg"
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Price (₦) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.price || ''}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                  placeholder="85000"
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Unit</label>
                <input
                  type="text"
                  value={form.unit || ''}
                  onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))}
                  placeholder="e.g. 50kg bag"
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.categoryId || ''}
                  onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Brand</label>
                <select
                  value={form.brandId || ''}
                  onChange={(e) => setForm((p) => ({ ...p, brandId: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                >
                  <option value="">Select brand</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Description</label>
              <textarea
                value={form.description || ''}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                rows={3}
                placeholder="Short product description..."
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.inStock !== false}
                onChange={(e) => setForm((p) => ({ ...p, inStock: e.target.checked }))}
                className="w-4 h-4 rounded border-[rgb(var(--border))] text-primary focus:ring-primary"
              />
              In stock
            </label>

            {error && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
          </form>
        </Modal>
      )}
    </div>
  )
}
