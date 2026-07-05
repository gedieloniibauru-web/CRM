import { create } from 'zustand'

interface AuthState {
  token: string | null
  setToken: (token: string | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('crm_token'),
  setToken: (token) => {
    if (token) {
      localStorage.setItem('crm_token', token)
    } else {
      localStorage.removeItem('crm_token')
    }
    set({ token })
  },
}))
