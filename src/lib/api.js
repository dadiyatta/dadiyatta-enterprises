const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '/api' : 'http://localhost:5000/api')

function getToken() {
  try {
    const raw = localStorage.getItem('dadiyatta-auth')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed?.state?.token || null
  } catch {
    return null
  }
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  const token = getToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const config = {
    ...options,
    headers,
  }

  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    config.body = JSON.stringify(options.body)
  }

  let res
  try {
    res = await fetch(`${API_URL}${path}`, config)
  } catch (networkErr) {
    const error = new Error(
      `Cannot reach API at ${API_URL}${path}. Check that the server is running and VITE_API_URL is correct (e.g. http://localhost:5000/api). ${networkErr.message || ''}`
    )
    error.status = 0
    error.cause = networkErr
    throw error
  }

  let data = null
  const text = await res.text()
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { message: text || 'Invalid response' }
  }

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`)
    error.status = res.status
    error.data = data
    throw error
  }

  return data
}

export const api = {
  health: () => request('/health'),

  // Auth
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: { email, password } }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: payload }),
  me: () => request('/auth/me'),
  createSalesRep: (payload) =>
    request('/auth/sales-reps', { method: 'POST', body: payload }),
  listUsers: () => request('/auth/users'),
  updateUser: (id, body) => request(`/auth/users/${id}`, { method: 'PUT', body }),

  // Catalog
  getCategories: () => request('/catalog/categories'),
  getBrands: () => request('/catalog/brands'),
  getProducts: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/catalog/products${q ? `?${q}` : ''}`)
  },
  getProduct: (id) => request(`/catalog/products/${id}`),
  getAllProductsAdmin: () => request('/catalog/admin/products'),
  createCategory: (body) => request('/catalog/categories', { method: 'POST', body }),
  updateCategory: (id, body) => request(`/catalog/categories/${id}`, { method: 'PUT', body }),
  deleteCategory: (id) => request(`/catalog/categories/${id}`, { method: 'DELETE' }),
  createBrand: (body) => request('/catalog/brands', { method: 'POST', body }),
  updateBrand: (id, body) => request(`/catalog/brands/${id}`, { method: 'PUT', body }),
  deleteBrand: (id) => request(`/catalog/brands/${id}`, { method: 'DELETE' }),
  createProduct: (body) => request('/catalog/products', { method: 'POST', body }),
  updateProduct: (id, body) => request(`/catalog/products/${id}`, { method: 'PUT', body }),
  deleteProduct: (id) => request(`/catalog/products/${id}`, { method: 'DELETE' }),

  // Quotes & Orders
  createQuote: (body) => request('/quotes', { method: 'POST', body }),
  createOrder: (body) => request('/orders', { method: 'POST', body }),
  getMyOrders: () => request('/my-orders'),
  track: (ref) => request(`/track/${encodeURIComponent(ref)}`),
  listOrders: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/orders${q ? `?${q}` : ''}`)
  },
  listQuotes: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/quotes${q ? `?${q}` : ''}`)
  },
  updateOrderStatus: (id, body) =>
    request(`/orders/${id}/status`, { method: 'PUT', body }),
  updateQuoteStatus: (id, body) =>
    request(`/quotes/${id}/status`, { method: 'PUT', body }),
  convertQuote: (id, body = {}) =>
    request(`/quotes/${id}/convert`, { method: 'POST', body }),
  dashboard: (range = 'week') => request(`/dashboard?range=${range}`),

  // Settings
  getSettings: () => request('/settings'),
  updateSettings: (body) => request('/settings', { method: 'PUT', body }),




  // Uploads (Cloudinary via server)
  uploadImageBase64: (body) => request('/uploads/image-base64', { method: 'POST', body }),
  deleteUploadedImage: (body) => request('/uploads/image', { method: 'DELETE', body }),
  getUploadSignature: (folder = 'dadiyatta') => request(`/uploads/signature?folder=${encodeURIComponent(folder)}`),
  // Reviews
  listPublicReviews: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/reviews/public${q ? `?${q}` : ''}`)
  },
  createReview: (body) => request('/reviews', { method: 'POST', body }),
  listAdminReviews: (params = {}) => {
    const q = new URLSearchParams(params).toString()
    return request(`/reviews${q ? `?${q}` : ''}`)
  },
  getReviewStats: () => request('/reviews/stats'),
  updateReview: (id, body) => request(`/reviews/${id}`, { method: 'PUT', body }),
  deleteReview: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),
  // Promos
  getActiveLanding: () => request('/promos/active-landing'),
  listPromos: () => request('/promos'),
  getPromo: (id) => request(`/promos/${id}`),
  createPromo: (body) => request('/promos', { method: 'POST', body }),
  updatePromo: (id, body) => request(`/promos/${id}`, { method: 'PUT', body }),
  togglePromoLanding: (id, body) => request(`/promos/${id}/toggle-landing`, { method: 'POST', body }),
  deletePromo: (id) => request(`/promos/${id}`, { method: 'DELETE' }),
  // Payments
  initPayment: (body) => request('/payments/initialize', { method: 'POST', body }),
  verifyPayment: (reference) => request(`/payments/verify/${encodeURIComponent(reference)}`),
  sendInvoice: (orderId, body = {}) =>
    request(`/orders/${orderId}/invoice`, { method: 'POST', body }),
}

export { API_URL }
