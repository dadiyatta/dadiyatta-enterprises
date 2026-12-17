import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  LogIn,
  UserPlus,
  Package,
  LogOut,
  CheckCircle2,
  Clock,
  Truck,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore.js'
import { api } from '../lib/api.js'
import { formatPrice } from '../data/products.js'
import { cn } from '../lib/utils.js'

const STATUS_LABELS = {
  received: 'Received',
  confirmed: 'Confirmed',
  shopping: 'Shopping',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export default function AccountPage() {
  const navigate = useNavigate()
  const { user, token, login, logout, setAuth } = useAuthStore()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [ordersError, setOrdersError] = useState('')

  const isCustomer = user?.role === 'customer'
  const isLoggedIn = Boolean(token && user)

  const loadOrders = async () => {
    if (!token || user?.role !== 'customer') return
    setOrdersLoading(true)
    setOrdersError('')
    try {
      const data = await api.getMyOrders()
      setOrders(data.orders || [])
    } catch (err) {
      setOrdersError(err.message || 'Could not load order history')
      setOrders([])
    } finally {
      setOrdersLoading(false)
    }
  }

  useEffect(() => {
    if (isCustomer) loadOrders()
  }, [isCustomer, token])

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await login(form.email.trim(), form.password)
      const u = data?.user || useAuthStore.getState().user
      if (u?.role === 'super_admin' || u?.role === 'sales_rep') {
        navigate('/admin/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    if (!form.fullName.trim() || !form.email.trim() || !form.password) {
      setError('Name, email and password are required')
      setLoading(false)
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }
    try {
      const data = await api.register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })
      setAuth(data.token, data.user)
      if (data.user?.role === 'super_admin' || data.user?.role === 'sales_rep') {
        navigate('/admin/dashboard', { replace: true })
      }
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    setOrders([])
    setMode('login')
  }

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-lg mx-auto">
        <Link
          to="/more"
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold">My Account</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Optional account · Guest checkout still works
            </p>
          </div>
        </div>

        {!isLoggedIn && (
          <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5 mb-6">
            <div className="flex gap-1 p-1 rounded-xl bg-[rgb(var(--muted))] mb-5">
              <button
                type="button"
                onClick={() => {
                  setMode('login')
                  setError('')
                }}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm font-semibold transition-colors',
                  mode === 'login' ? 'bg-[rgb(var(--card))] text-primary shadow-sm' : ''
                )}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register')
                  setError('')
                }}
                className={cn(
                  'flex-1 py-2 rounded-lg text-sm font-semibold transition-colors',
                  mode === 'register' ? 'bg-[rgb(var(--card))] text-primary shadow-sm' : ''
                )}
              >
                Create account
              </button>
            </div>

            {mode === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {error && (
                  <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <LogIn className="w-4 h-4" />
                  {loading ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-3">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Full name</label>
                  <input
                    name="fullName"
                    value={form.fullName}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Phone</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="0803 000 0000"
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {error && (
                  <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  {loading ? 'Creating...' : 'Create account'}
                </button>
              </form>
            )}

            <p className="text-xs text-center text-[rgb(var(--muted-foreground))] mt-4">
              You can still shop and order as a guest without an account.
            </p>
          </div>
        )}

        {isLoggedIn && (
          <>
            <div className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-5 mb-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{user.fullName}</p>
                  <p className="text-sm text-[rgb(var(--muted-foreground))]">{user.email}</p>
                  {user.phone && (
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">{user.phone}</p>
                  )}
                  <p className="text-[11px] mt-2 uppercase font-medium text-primary">
                    {user.role?.replace('_', ' ')}
                  </p>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
              {(user.role === 'super_admin' || user.role === 'sales_rep') && (
                <p className="text-xs text-[rgb(var(--muted-foreground))] mt-3 pt-3 border-t border-[rgb(var(--border))]">
                  You are signed in as staff. Use the Admin links under More for business tools.
                  Order history below is for customer accounts.
                </p>
              )}
            </div>

            {isCustomer && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-heading font-bold text-lg flex items-center gap-2">
                    <Package className="w-5 h-5 text-primary" />
                    Order history
                  </h2>
                  <button
                    type="button"
                    onClick={loadOrders}
                    className="text-xs font-medium text-primary"
                  >
                    Refresh
                  </button>
                </div>

                {ordersLoading && (
                  <p className="text-sm text-[rgb(var(--muted-foreground))]">Loading orders...</p>
                )}
                {ordersError && (
                  <p className="text-sm text-red-500 mb-3">{ordersError}</p>
                )}
                {!ordersLoading && orders.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-8 text-center">
                    <p className="text-sm text-[rgb(var(--muted-foreground))] mb-3">
                      No orders linked to this account yet.
                    </p>
                    <p className="text-xs text-[rgb(var(--muted-foreground))] mb-4">
                      Place an order while logged in to see it here. Guest orders use Track with
                      your reference.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-flex px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold"
                    >
                      Go to Shop
                    </Link>
                  </div>
                )}
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="font-semibold text-sm text-primary">{order.reference}</p>
                          <p className="text-[11px] text-[rgb(var(--muted-foreground))]">
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleString('en-NG', {
                                  dateStyle: 'medium',
                                  timeStyle: 'short',
                                })
                              : ''}
                          </p>
                        </div>
                        <span className="text-[10px] font-bold uppercase px-2 py-1 rounded-full bg-[rgb(var(--muted))]">
                          {STATUS_LABELS[order.status] || order.status}
                        </span>
                      </div>
                      <p className="text-sm mb-1">
                        {order.items?.length || 0} item(s) ·{' '}
                        <strong className="text-primary">
                          {formatPrice(order.grandTotal || 0)}
                        </strong>
                      </p>
                      <p className="text-xs text-[rgb(var(--muted-foreground))] mb-3 capitalize">
                        Payment: {order.paymentStatus || 'pending'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/track?ref=${encodeURIComponent(order.reference)}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          Track
                        </Link>
                        {order.status === 'delivered' && (
                          <Link
                            to={`/praise?ref=${encodeURIComponent(order.reference)}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-primary/10 text-primary"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Rate
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
