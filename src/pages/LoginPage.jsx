import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { LogIn, ArrowLeft } from 'lucide-react'
import { useAuthStore } from '../store/authStore.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((s) => s.login)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(email.trim(), password)
      const user = data?.user
      if (user?.role === 'super_admin' || user?.role === 'sales_rep') {
        const from = location.state?.from
        if (from && String(from).startsWith('/admin')) {
          navigate(from, { replace: true })
        } else {
          navigate('/admin/dashboard', { replace: true })
        }
      } else {
        navigate('/account', { replace: true })
      }
    } catch (err) {
      setError(
        err.message || 'Login failed. Check your credentials and that the API is running.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-10 pb-24">
      <div className="max-w-md mx-auto">
        <Link
          to="/more"
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="rounded-3xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-6 md:p-8 shadow-soft">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <LogIn className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold">Login</h1>
              <p className="text-sm text-[rgb(var(--muted-foreground))]">
                One login for customers, admin & sales reps
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
                required
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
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
              className="w-full py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-xs text-[rgb(var(--muted-foreground))] mt-5 text-center">
            New customer?{' '}
            <Link to="/account" className="text-primary font-medium hover:underline">
              Create an account
            </Link>
            <br />
            After login you are sent to your dashboard (admin) or account (customer).
          </p>
        </div>
      </div>
    </div>
  )
}
