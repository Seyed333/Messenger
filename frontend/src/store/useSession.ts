import { create } from 'zustand'
import type { AuthSession } from '../types'
import { api } from '../api'

type State = {
  session: AuthSession | null
  isLoading: boolean
  error: string | null
  bootstrap: () => Promise<void>
  login: (displayName: string) => Promise<void>
  logout: () => Promise<void>
}

export const useSession = create<State>((set, get) => ({
  session: null,
  isLoading: true,
  error: null,
  bootstrap: async () => {
    set({ isLoading: true, error: null })
    try {
      const s = await api.auth.me()
      set({ session: s, isLoading: false })
    } catch (e: any) {
      set({ error: e?.message ?? 'Failed to load session', isLoading: false })
    }
  },
  login: async (displayName: string) => {
    set({ error: null })
    const s = await api.auth.login(displayName)
    set({ session: s })
  },
  logout: async () => {
    await api.auth.logout()
    set({ session: null })
  },
}))
