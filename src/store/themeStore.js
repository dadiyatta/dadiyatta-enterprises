import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const getSystemTheme = () => {
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'system',
      resolvedTheme: getSystemTheme(),
      setTheme: (theme) => {
        const resolved = theme === 'system' ? getSystemTheme() : theme
        set({ theme, resolvedTheme: resolved })

        const root = document.documentElement
        root.classList.remove('light', 'dark')
        root.classList.add(resolved)
      },
    }),
    {
      name: 'dadiyatta-theme',
      onRehydrateStorage: () => (state) => {
        if (state) {
          const resolved = state.theme === 'system' ? getSystemTheme() : state.theme
          document.documentElement.classList.remove('light', 'dark')
          document.documentElement.classList.add(resolved)
          state.resolvedTheme = resolved
        }
      },
    }
  )
)
