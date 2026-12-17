import { useState, useRef, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ShoppingBag,
  Moon,
  Sun,
  LayoutDashboard,
  ClipboardList,
  Package,
  Rocket,
  MessageSquare,
  Users,
  Settings,
  Menu,
  X,
  Star,
  Phone,
  MessageCircle,
  User,
  LogOut,
} from 'lucide-react'
import { useThemeStore } from '../../store/themeStore.js'
import { useShopListStore } from '../../store/shopListStore.js'
import { useAuthStore } from '../../store/authStore.js'
import { cn } from '../../lib/utils.js'

const CUSTOMER_PRIMARY = [
  { path: '/', label: 'Home' },
  { path: '/shop', label: 'Shop' },
  { path: '/shop-list', label: 'Shop List' },
  { path: '/track', label: 'Track Order' },
]

const CUSTOMER_EXTRA = [
  { path: '/praise', label: 'Praise Wall', icon: Star },
  { path: '/account', label: 'My Account', icon: User },
]

/** Primary admin links — each has optional permission gate */
const ADMIN_NAV = [
  {
    path: '/admin/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    permissions: ['dashboard.view'],
    superOnly: false,
  },
  {
    path: '/admin/orders',
    label: 'Orders',
    icon: ClipboardList,
    permissions: ['orders.view', 'orders.edit', 'quotes.view', 'quotes.edit'],
    superOnly: false,
  },
  {
    path: '/admin/reviews',
    label: 'Reviews',
    icon: MessageSquare,
    permissions: ['reviews.view', 'reviews.edit'],
    superOnly: false,
  },
  {
    path: '/admin/catalog',
    label: 'Catalog',
    icon: Package,
    permissions: ['catalog.manage'],
    superOnly: false,
  },
  {
    path: '/admin/promos',
    label: 'Promos',
    icon: Rocket,
    permissions: ['promos.manage'],
    superOnly: false,
  },
  {
    path: '/admin/team',
    label: 'Team',
    icon: Users,
    permissions: [],
    superOnly: true,
  },
  {
    path: '/admin/settings',
    label: 'Settings',
    icon: Settings,
    permissions: [],
    superOnly: true,
  },
]

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { resolvedTheme, setTheme } = useThemeStore()
  const itemCount = useShopListStore((state) => state.getItemCount())
  const {
    user,
    token,
    logout,
    isAdmin,
    isSuperAdmin,
    hasAnyPermission,
    refreshMe,
  } = useAuthStore()

  const [extraOpen, setExtraOpen] = useState(false)
  const extraRef = useRef(null)

  const staffLoggedIn = Boolean(token && user && isAdmin())

  // Keep permissions fresh after admin updates a sales rep
  useEffect(() => {
    if (token && user && isAdmin()) {
      refreshMe().catch(() => {})
    }
  }, [])

  useEffect(() => {
    function onDocClick(e) {
      if (extraRef.current && !extraRef.current.contains(e.target)) {
        setExtraOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = () => {
    logout()
    setExtraOpen(false)
    navigate('/')
  }

  const canAccess = (link) => {
    if (isSuperAdmin()) return true
    if (link.superOnly) return false
    if (!link.permissions || link.permissions.length === 0) return false
    return hasAnyPermission(link.permissions)
  }

  const staffLinks = ADMIN_NAV.filter(canAccess)
  // Put main ops in top bar; overflow (if many) still all in top on desktop
  const primaryLinks = staffLoggedIn ? staffLinks : CUSTOMER_PRIMARY

  return (
    <header className="sticky top-0 z-50 hidden md:block border-b border-[rgb(var(--border))] bg-[rgb(var(--card))]/95 backdrop-blur supports-[backdrop-filter]:bg-[rgb(var(--card))]/80">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link
          to={staffLoggedIn ? '/admin/dashboard' : '/'}
          className="flex items-center gap-2.5 shrink-0"
        >
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-lg shadow-sm">
            D
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-lg leading-tight text-primary">
              Dadiyatta
            </span>
            <span className="text-[10px] text-[rgb(var(--muted-foreground))] leading-none tracking-wide">
              {staffLoggedIn ? 'Admin' : 'Enterprises Nigeria'}
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-0.5 flex-1 justify-center flex-wrap">
          {primaryLinks.map((link) => (
            <Link
              key={link.path + link.label}
              to={link.path}
              className={cn(
                'px-2.5 lg:px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap',
                location.pathname === link.path ||
                  (link.path !== '/' && location.pathname.startsWith(link.path))
                  ? 'bg-primary/10 text-primary'
                  : 'text-[rgb(var(--muted-foreground))] hover:text-[rgb(var(--foreground))] hover:bg-[rgb(var(--muted))]'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 shrink-0">
          <div className="relative" ref={extraRef}>
            <button
              type="button"
              onClick={() => setExtraOpen((v) => !v)}
              className={cn(
                'p-2.5 rounded-xl transition-colors',
                extraOpen
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
              )}
              aria-label="More links"
            >
              {extraOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            {extraOpen && (
              <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl border border-[rgb(var(--border))] bg-[rgb(var(--card))] shadow-soft-lg py-2 z-50">
                {staffLoggedIn ? (
                  <>
                    <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
                      More
                    </p>
                    <Link
                      to="/"
                      onClick={() => setExtraOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-[rgb(var(--muted))]"
                    >
                      <ShoppingBag className="w-4 h-4 text-primary" />
                      Storefront
                    </Link>
                    <div className="border-t border-[rgb(var(--border))] my-1" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))]">
                      More
                    </p>
                    {CUSTOMER_EXTRA.map((link) => (
                      <Link
                        key={link.path + link.label}
                        to={link.path}
                        onClick={() => setExtraOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-[rgb(var(--muted))]"
                      >
                        <link.icon className="w-4 h-4 text-primary" />
                        {link.label}
                      </Link>
                    ))}
                    <a
                      href="tel:08036278780"
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-[rgb(var(--muted))]"
                    >
                      <Phone className="w-4 h-4 text-primary" />
                      Call Us
                    </a>
                    <a
                      href="https://wa.me/2348036278780"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 px-3 py-2.5 text-sm hover:bg-[rgb(var(--muted))]"
                    >
                      <MessageCircle className="w-4 h-4 text-primary" />
                      WhatsApp
                    </a>
                    {token && user?.role === 'customer' && (
                      <>
                        <div className="border-t border-[rgb(var(--border))] my-1" />
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <LogOut className="w-4 h-4" />
                          Logout
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2.5 rounded-xl hover:bg-[rgb(var(--muted))] transition-colors"
            aria-label="Toggle dark mode"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
          </button>

          {!staffLoggedIn && (
            <Link
              to="/shop-list"
              className="relative p-2.5 rounded-xl hover:bg-[rgb(var(--muted))] transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-black text-[10px] font-bold flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
          )}

          {!staffLoggedIn && (
            <Link
              to="/quote"
              className="ml-1 px-4 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors"
            >
              Get a Quote
            </Link>
          )}

          {staffLoggedIn && user && (
            <span className="hidden lg:inline text-xs text-[rgb(var(--muted-foreground))] max-w-[120px] truncate ml-1">
              {user.fullName?.split(' ')[0]}
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
