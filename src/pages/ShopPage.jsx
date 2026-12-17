import { useState, useMemo, useEffect } from 'react'
import { Search, X, SlidersHorizontal, Package } from 'lucide-react'
import ProductCard from '../components/shop/ProductCard.jsx'
import { useCatalogStore } from '../store/catalogStore.js'
import { api } from '../lib/api.js'
import { cn } from '../lib/utils.js'

export default function ShopPage() {
  const products = useCatalogStore((s) => s.products)
  const categories = useCatalogStore((s) => s.categories)
  const brands = useCatalogStore((s) => s.brands)
  const [apiStatus, setApiStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    async function loadFromApi() {
      try {
        const [prodRes, catRes, brandRes] = await Promise.all([
          api.getProducts(),
          api.getCategories(),
          api.getBrands(),
        ])
        if (cancelled) return
        // Map API products into catalog store shape when possible
        if (prodRes?.products?.length) {
          const mapped = prodRes.products.map((p) => ({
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
          }))
          useCatalogStore.setState({
            products: mapped,
            categories: (catRes.categories || []).map((c) => ({
              id: c._id || c.id,
              name: c.name,
              slug: c.slug,
            })),
            brands: (brandRes.brands || []).map((b) => ({
              id: b._id || b.id,
              name: b.name,
              slug: b.slug,
            })),
          })
          setApiStatus('live')
        }
      } catch {
        if (!cancelled) setApiStatus('local')
      }
    }
    loadFromApi()
    return () => { cancelled = true }
  }, [])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [showFilters, setShowFilters] = useState(false)

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        searchQuery.trim() === '' ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description && product.description.toLowerCase().includes(searchQuery.toLowerCase()))

      const matchesCategory =
        selectedCategory === 'all' || product.categoryId === selectedCategory

      const matchesBrand =
        selectedBrand === 'all' || product.brandId === selectedBrand

      return matchesSearch && matchesCategory && matchesBrand
    })
  }, [products, searchQuery, selectedCategory, selectedBrand])

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedBrand('all')
  }

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'all' ||
    selectedBrand !== 'all'

  return (
    <div className="w-full min-h-full">
      {/* Page Header */}
      <div className="sticky top-0 md:top-16 z-30 bg-[rgb(var(--background))]/95 backdrop-blur border-b border-[rgb(var(--border))]">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-heading text-xl md:text-2xl font-bold">Shop</h1>
                <p className="text-sm text-[rgb(var(--muted-foreground))]">
                  {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} available
                </p>
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  'md:hidden flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium border transition-colors',
                  showFilters || hasActiveFilters
                    ? 'bg-primary text-white border-primary'
                    : 'bg-[rgb(var(--card))] border-[rgb(var(--border))]'
                )}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[rgb(var(--muted-foreground))]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search rice, beans, oil, garri..."
                className="w-full pl-11 pr-10 py-3 rounded-xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-[rgb(var(--muted))]"
                >
                  <X className="w-4 h-4 text-[rgb(var(--muted-foreground))]" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-5">
        <div className="flex gap-6">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden md:block w-56 shrink-0">
            <div className="sticky top-36 space-y-6">
              <div>
                <h3 className="font-heading font-semibold text-sm mb-3">Categories</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                      selectedCategory === 'all'
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'
                    )}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                        selectedCategory === cat.id
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'
                      )}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-heading font-semibold text-sm mb-3">Brands</h3>
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  <button
                    onClick={() => setSelectedBrand('all')}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                      selectedBrand === 'all'
                        ? 'bg-primary/10 text-primary font-medium'
                        : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'
                    )}
                  >
                    All Brands
                  </button>
                  {brands.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => setSelectedBrand(brand.id)}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                        selectedBrand === brand.id
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-[rgb(var(--muted-foreground))] hover:bg-[rgb(var(--muted))]'
                      )}
                    >
                      {brand.name}
                    </button>
                  ))}
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="w-full py-2.5 rounded-xl text-sm font-medium text-primary border border-primary/30 hover:bg-primary/5 transition-colors"
                >
                  Clear all filters
                </button>
              )}
            </div>
          </aside>

          {/* Mobile Filters Panel */}
          {showFilters && (
            <div className="md:hidden fixed inset-0 z-50 bg-black/40" onClick={() => setShowFilters(false)}>
              <div
                className="absolute bottom-0 left-0 right-0 bg-[rgb(var(--card))] rounded-t-3xl max-h-[75vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 bg-[rgb(var(--card))] border-b border-[rgb(var(--border))] px-4 py-4 flex items-center justify-between">
                  <h3 className="font-heading font-semibold text-lg">Filters</h3>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="p-2 rounded-full hover:bg-[rgb(var(--muted))]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 space-y-6">
                  <div>
                    <h4 className="font-semibold text-sm mb-3">Category</h4>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedCategory('all')}
                        className={cn(
                          'px-3.5 py-2 rounded-full text-sm font-medium transition-colors',
                          selectedCategory === 'all'
                            ? 'bg-primary text-white'
                            : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                        )}
                      >
                        All
                      </button>
                      {categories.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategory(cat.id)}
                          className={cn(
                            'px-3.5 py-2 rounded-full text-sm font-medium transition-colors',
                            selectedCategory === cat.id
                              ? 'bg-primary text-white'
                              : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                          )}
                        >
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-sm mb-3">Brand</h4>
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setSelectedBrand('all')}
                        className={cn(
                          'px-3.5 py-2 rounded-full text-sm font-medium transition-colors',
                          selectedBrand === 'all'
                            ? 'bg-primary text-white'
                            : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                        )}
                      >
                        All
                      </button>
                      {brands.map((brand) => (
                        <button
                          key={brand.id}
                          onClick={() => setSelectedBrand(brand.id)}
                          className={cn(
                            'px-3.5 py-2 rounded-full text-sm font-medium transition-colors',
                            selectedBrand === brand.id
                              ? 'bg-primary text-white'
                              : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                          )}
                        >
                          {brand.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    {hasActiveFilters && (
                      <button
                        onClick={clearFilters}
                        className="flex-1 py-3 rounded-xl text-sm font-medium border border-[rgb(var(--border))]"
                      >
                        Clear
                      </button>
                    )}
                    <button
                      onClick={() => setShowFilters(false)}
                      className="flex-1 py-3 rounded-xl text-sm font-semibold bg-primary text-white"
                    >
                      Show {filteredProducts.length} results
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {selectedCategory !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {categories.find((c) => c.id === selectedCategory)?.name}
                    <button onClick={() => setSelectedCategory('all')}>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {selectedBrand !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    {brands.find((b) => b.id === selectedBrand)?.name}
                    <button onClick={() => setSelectedBrand('all')}>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {searchQuery && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                    "{searchQuery}"
                    <button onClick={() => setSearchQuery('')}>
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                <button
                  onClick={clearFilters}
                  className="text-xs text-[rgb(var(--muted-foreground))] hover:text-primary underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-full bg-[rgb(var(--muted))] flex items-center justify-center mb-4">
                  <Package className="w-8 h-8 text-[rgb(var(--muted-foreground))]" />
                </div>
                <h3 className="font-heading font-semibold text-lg mb-1">No products found</h3>
                <p className="text-sm text-[rgb(var(--muted-foreground))] mb-4 max-w-xs">
                  Try adjusting your search or filters to find what you need.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 md:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
