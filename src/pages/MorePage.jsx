import { Link, useNavigate } from 'react-router-dom'
import { useThemeStore } from '../store/themeStore.js'
import { useAuthStore } from '../store/authStore.js'
import {
  Moon,
  Sun,
  Phone,
  MessageCircle,
  Settings,
  ClipboardList,
  Package,
  LayoutDashboard,
  LogIn,
  LogOut,
  Rocket,
  Star,
  MessageSquare,
  Users,
  User,
  Home,
  Store,
  ShoppingBag,
} from 'lucide-react'

export default function MorePage() {
  const { resolvedTheme, setTheme } = useThemeStore()
  const { user, token, logout, isSuperAdmin, isAdmin, hasPermission, hasAnyPermission } =
    useAuthStore()
  const navigate = useNavigate()

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = () => {
    logout()
    navigate('/more')
  }

  const staff = Boolean(token && user && isAdmin())
  const showDashboard = isSuperAdmin() || hasPermission('dashboard.view')
  const showOrders =
    isSuperAdmin() ||
    hasAnyPermission(['orders.view', 'orders.edit', 'quotes.view', 'quotes.edit'])
  const showReviews =
    isSuperAdmin() || hasAnyPermission(['reviews.view', 'reviews.edit'])
  const showCatalog = isSuperAdmin() || hasPermission('catalog.manage')
  const showPromos = isSuperAdmin() || hasPermission('promos.manage')

  return (
    <div className="container mx-auto px-4 py-6 pb-20">
      <h1 className="text-2xl md:text-3xl font-heading font-bold mb-6">More</h1>

      <div className="space-y-3">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center justify-between p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
        >
          <span className="font-medium">Dark Mode</span>
          <div className="flex items-center gap-2">
            {resolvedTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="text-sm text-[rgb(var(--muted-foreground))] capitalize">
              {resolvedTheme}
            </span>
          </div>
        </button>

        {/* Customer / general links always useful */}
        {!staff && (
          <>
            <Link
              to="/praise"
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
            >
              <Star className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">Praise Wall</p>
                <p className="text-sm text-[rgb(var(--muted-foreground))]">
                  Customer reviews and praise
                </p>
              </div>
            </Link>

            <Link
              to="/account"
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
            >
              <User className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">My Account</p>
                <p className="text-sm text-[rgb(var(--muted-foreground))]">
                  Login, register & order history
                </p>
              </div>
            </Link>
          </>
        )}

        <a
          href="tel:08036278780"
          className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
        >
          <Phone className="w-5 h-5 text-primary" />
          <div>
            <p className="font-medium">Call Us</p>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">0803 627 8780</p>
          </div>
        </a>

        <a
          href="https://wa.me/2348036278780"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
        >
          <MessageCircle className="w-5 h-5 text-primary" />
          <div>
            <p className="font-medium">WhatsApp</p>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Chat with us</p>
          </div>
        </a>

        {/* Staff section */}
        {staff ? (
          <>
            <div className="pt-4 pb-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] px-1 mb-2">
                Admin
              </p>
            </div>

            <div className="w-full flex items-center justify-between p-4 rounded-2xl bg-primary/5 border border-primary/20">
              <div>
                <p className="font-medium text-sm">{user.fullName}</p>
                <p className="text-xs text-[rgb(var(--muted-foreground))] capitalize">
                  {user.role?.replace('_', ' ')} · {user.email}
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

            {/* On mobile, full admin menu lives here */}
            <div className="md:hidden space-y-3">
              {showDashboard && (
                <Link
                  to="/admin/dashboard"
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <LayoutDashboard className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Dashboard</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Revenue, quotes, orders & activity
                    </p>
                  </div>
                </Link>
              )}
              {showOrders && (
                <Link
                  to="/admin/orders"
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <ClipboardList className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Orders & Quotes</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      View, update status, convert quotes
                    </p>
                  </div>
                </Link>
              )}
              {showReviews && (
                <Link
                  to="/admin/reviews"
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Reviews & Praise</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Moderate feedback and complaints
                    </p>
                  </div>
                </Link>
              )}
              {showCatalog && (
                <Link
                  to="/admin/catalog"
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <Package className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Catalog Management</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Products, categories & brands
                    </p>
                  </div>
                </Link>
              )}
              {showPromos && (
                <Link
                  to="/admin/promos"
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <Rocket className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Promo Landing Pages</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Festive campaigns & homepage toggle
                    </p>
                  </div>
                </Link>
              )}
              {isSuperAdmin() && (
                <>
                  <Link
                    to="/admin/team"
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                  >
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Team & Permissions</p>
                      <p className="text-sm text-[rgb(var(--muted-foreground))]">
                        Sales reps and page access
                      </p>
                    </div>
                  </Link>
                  <Link
                    to="/admin/settings"
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                  >
                    <Settings className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Delivery Settings</p>
                      <p className="text-sm text-[rgb(var(--muted-foreground))]">
                        Delivery fee % & Free Delivery toggle
                      </p>
                    </div>
                  </Link>
                </>
              )}
            </div>

            {/* Desktop: remaining links that are secondary */}
            <div className="hidden md:block space-y-3">
              {showReviews && (
                <Link
                  to="/admin/reviews"
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                >
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Reviews & Praise</p>
                    <p className="text-sm text-[rgb(var(--muted-foreground))]">
                      Moderate feedback
                    </p>
                  </div>
                </Link>
              )}
              {isSuperAdmin() && (
                <>
                  <Link
                    to="/admin/team"
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                  >
                    <Users className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Team & Permissions</p>
                      <p className="text-sm text-[rgb(var(--muted-foreground))]">
                        Sales reps and page access
                      </p>
                    </div>
                  </Link>
                  <Link
                    to="/admin/settings"
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
                  >
                    <Settings className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium">Delivery Settings</p>
                      <p className="text-sm text-[rgb(var(--muted-foreground))]">
                        Delivery fee % & Free Delivery
                      </p>
                    </div>
                  </Link>
                </>
              )}
            </div>

            <Link
              to="/"
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
            >
              <Home className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">Storefront</p>
                <p className="text-sm text-[rgb(var(--muted-foreground))]">
                  View customer-facing site
                </p>
              </div>
            </Link>
          </>
        ) : null}
      </div>
    </div>
  )
}
