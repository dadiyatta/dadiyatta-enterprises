import { Link, useLocation } from 'react-router-dom'
import { Home, Store, ShoppingBag, MapPin, MoreHorizontal } from 'lucide-react'
import { useShopListStore } from '../../store/shopListStore.js'
import { cn } from '../../lib/utils.js'

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/shop', label: 'Shop', icon: Store },
  { path: '/shop-list', label: 'List', icon: ShoppingBag },
  { path: '/track', label: 'Track', icon: MapPin },
  { path: '/more', label: 'More', icon: MoreHorizontal },
]

export default function BottomNav() {
  const location = useLocation()
  const itemCount = useShopListStore((state) => state.getItemCount())

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-[rgb(var(--border))] bg-[rgb(var(--card))]/95 backdrop-blur-lg">
      <div className="flex items-center justify-around h-[68px] px-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          const Icon = item.icon

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 w-[68px] h-14 rounded-2xl transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-[rgb(var(--muted-foreground))]'
              )}
            >
              <div className="relative">
                <Icon className={cn('w-6 h-6', isActive && 'stroke-[2.5px]')} />
                {item.path === '/shop-list' && itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 bg-accent text-[10px] font-bold rounded-full flex items-center justify-center text-black">
                    {itemCount > 99 ? '99+' : itemCount}
                  </span>
                )}
              </div>
              <span className={cn('text-[11px] font-medium', isActive && 'font-semibold')}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
