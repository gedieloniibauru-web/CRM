import { create } from 'zustand'
import type { User } from '../types'

interface AuthState {
  token: string | null
  user: User | null
  setSession: (token: string | null, user: User | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('crm_token'),
  user: null,
  setSession: (token, user) => {
    if (token) {
      localStorage.setItem('crm_token', token)
    } else {
      localStorage.removeItem('crm_token')
    }
    set({ token, user })
  },
}))
