import { useAuthStore } from '../../store/auth'

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)

  return (
    <div>
      <h1 className="text-lg font-semibold text-slate-900">Olá, {user?.name}</h1>
      <p className="mt-2 text-sm text-slate-600">
        Os relatórios e indicadores do funil de vendas chegam em uma fase futura. Por
        enquanto, utilize o menu para gerenciar Clientes e Leads.
      </p>
    </div>
  )
}
