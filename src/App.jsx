import { Routes, Route } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout.jsx'
import ProtectedRoute from './components/auth/ProtectedRoute.jsx'
import HomePage from './pages/HomePage.jsx'
import ShopPage from './pages/ShopPage.jsx'
import ProductDetailPage from './pages/ProductDetailPage.jsx'
import ShopListPage from './pages/ShopListPage.jsx'
import TrackPage from './pages/TrackPage.jsx'
import QuotePage from './pages/QuotePage.jsx'
import FulfilOrderPage from './pages/FulfilOrderPage.jsx'
import MorePage from './pages/MorePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import PraiseWallPage from './pages/PraiseWallPage.jsx'
import AdminSettingsPage from './pages/AdminSettingsPage.jsx'
import AdminOrdersPage from './pages/AdminOrdersPage.jsx'
import AdminCatalogPage from './pages/AdminCatalogPage.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminPromosPage from './pages/AdminPromosPage.jsx'
import AdminReviewsPage from './pages/AdminReviewsPage.jsx'
import AdminTeamPage from './pages/AdminTeamPage.jsx'
import AccountPage from './pages/AccountPage.jsx'

function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/shop/product/:id" element={<ProductDetailPage />} />
        <Route path="/shop-list" element={<ShopListPage />} />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/quote" element={<QuotePage />} />
        <Route path="/fulfil" element={<FulfilOrderPage />} />
        <Route path="/more" element={<MorePage />} />
        <Route path="/praise" element={<PraiseWallPage />} />
        <Route path="/account" element={<AccountPage />} />
        <Route path="/admin/login" element={<LoginPage />} />

        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute
              roles={['super_admin', 'sales_rep']}
              permissions={['dashboard.view']}
            >
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <ProtectedRoute
              roles={['super_admin', 'sales_rep']}
              permissions={['orders.view', 'orders.edit', 'quotes.view', 'quotes.edit']}
            >
              <AdminOrdersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <ProtectedRoute
              roles={['super_admin', 'sales_rep']}
              permissions={['reviews.view', 'reviews.edit']}
            >
              <AdminReviewsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/catalog"
          element={
            <ProtectedRoute
              roles={['super_admin', 'sales_rep']}
              permissions={['catalog.manage']}
            >
              <AdminCatalogPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/promos"
          element={
            <ProtectedRoute
              roles={['super_admin', 'sales_rep']}
              permissions={['promos.manage']}
            >
              <AdminPromosPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute superAdminOnly>
              <AdminSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/team"
          element={
            <ProtectedRoute superAdminOnly>
              <AdminTeamPage />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  )
}

export default App
