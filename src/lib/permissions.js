/**
 * Permission keys used across Sales Rep access control.
 * Super Admin bypasses all checks.
 */
export const PERMISSIONS = [
  {
    key: 'dashboard.view',
    label: 'Dashboard',
    description: 'View revenue and activity overview',
  },
  {
    key: 'orders.view',
    label: 'View orders',
    description: 'See fulfil orders list and details',
  },
  {
    key: 'orders.edit',
    label: 'Manage orders',
    description: 'Update order status, notes, convert flow',
  },
  {
    key: 'quotes.view',
    label: 'View quotes',
    description: 'See quote requests',
  },
  {
    key: 'quotes.edit',
    label: 'Manage quotes',
    description: 'Update quote status and convert to order',
  },
  {
    key: 'reviews.view',
    label: 'View reviews',
    description: 'See customer feedback and complaints',
  },
  {
    key: 'reviews.edit',
    label: 'Moderate reviews',
    description: 'Approve, reject, resolve feedback',
  },
  {
    key: 'catalog.manage',
    label: 'Catalog',
    description: 'Manage products, categories and brands',
  },
  {
    key: 'promos.manage',
    label: 'Promos',
    description: 'Manage promotional landing pages',
  },
]

export const DEFAULT_SALES_REP_PERMISSIONS = [
  'dashboard.view',
  'orders.view',
  'orders.edit',
  'quotes.view',
  'quotes.edit',
  'reviews.view',
  'reviews.edit',
]

/** Map route path → required permission (any of listed) */
export const ROUTE_PERMISSIONS = {
  '/admin/dashboard': ['dashboard.view'],
  '/admin/orders': ['orders.view', 'orders.edit', 'quotes.view', 'quotes.edit'],
  '/admin/reviews': ['reviews.view', 'reviews.edit'],
  '/admin/catalog': ['catalog.manage'],
  '/admin/promos': ['promos.manage'],
  '/admin/settings': [],
  '/admin/team': [],
}

export function userHasPermission(user, permissionKey) {
  if (!user) return false
  if (user.role === 'super_admin') return true
  if (user.role !== 'sales_rep') return false
  const perms = user.permissions || []
  return perms.includes(permissionKey)
}

export function userHasAnyPermission(user, keys = []) {
  if (!user) return false
  if (user.role === 'super_admin') return true
  if (!keys || keys.length === 0) return false
  return keys.some((k) => userHasPermission(user, k))
}
