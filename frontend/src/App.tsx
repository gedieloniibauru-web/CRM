import { useQuery } from '@tanstack/react-query'
import { api } from './lib/api'

function App() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: async () => (await api.get('/health')).data as { status: string },
  })

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm text-center">
        <h1 className="text-xl font-semibold text-slate-900">CRM — Fase 1</h1>
        <p className="mt-2 text-slate-600">
          {isLoading && 'Verificando conexão com a API...'}
          {isError && 'Falha ao conectar com a API.'}
          {data && `API respondeu: ${data.status}`}
        </p>
      </div>
    </div>
  )
}

export default App
