import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '../lib/api.js'
import { userHasPermission, userHasAnyPermission } from '../lib/permissions.js'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      token: null,
      user: null,

      setAuth: (token, user) => set({ token, user }),

      logout: () => set({ token: null, user: null }),

      isAuthenticated: () => Boolean(get().token && get().user),

      isAdmin: () => {
        const role = get().user?.role
        return role === 'super_admin' || role === 'sales_rep'
      },

      isSuperAdmin: () => get().user?.role === 'super_admin',

      hasPermission: (key) => userHasPermission(get().user, key),

      hasAnyPermission: (keys) => userHasAnyPermission(get().user, keys),

      login: async (email, password) => {
        const data = await api.login(email, password)
        set({ token: data.token, user: data.user })
        return data
      },

      refreshMe: async () => {
        if (!get().token) return null
        try {
          const data = await api.me()
          set({ user: data.user })
          return data.user
        } catch {
          set({ token: null, user: null })
          return null
        }
      },
    }),
    {
      name: 'dadiyatta-auth',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
)
