import { Outlet } from 'react-router-dom'
import Header from './Header.jsx'
import BottomNav from './BottomNav.jsx'

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[rgb(var(--background))]">
      <Header />
      
      <main className="flex-1 pb-[76px] md:pb-0">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  )
}
