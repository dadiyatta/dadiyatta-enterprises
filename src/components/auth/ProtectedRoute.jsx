import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore.js'
import { userHasAnyPermission } from '../../lib/permissions.js'

/**
 * roles: allowed roles (e.g. ['super_admin', 'sales_rep'])
 * permissions: if set, sales_rep must have at least one of these keys
 * superAdminOnly: only super_admin may access
 */
export default function ProtectedRoute({
  children,
  roles,
  permissions,
  superAdminOnly = false,
}) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  if (!token || !user) {
    return <Navigate to="/account" replace state={{ from: location.pathname }} />
  }

  if (superAdminOnly && user.role !== 'super_admin') {
    return <Navigate to="/more" replace />
  }

  if (roles && roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/more" replace />
  }

  if (permissions && permissions.length > 0 && user.role === 'sales_rep') {
    if (!userHasAnyPermission(user, permissions)) {
      return <Navigate to="/more" replace />
    }
  }

  return children
}
