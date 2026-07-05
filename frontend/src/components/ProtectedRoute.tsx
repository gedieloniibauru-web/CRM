import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '../store/auth'
import { me } from '../features/auth/api'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = useAuthStore((s) => s.token)
  const user = useAuthStore((s) => s.user)
  const setSession = useAuthStore((s) => s.setSession)

  const { isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const fetchedUser = await me()
      setSession(token, fetchedUser)
      return fetchedUser
    },
    enabled: !!token && !user,
    retry: false,
  })

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (!user && isLoading) {
    return <div className="flex min-h-screen items-center justify-center text-slate-500">Carregando...</div>
  }

  if (!user && isError) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}
