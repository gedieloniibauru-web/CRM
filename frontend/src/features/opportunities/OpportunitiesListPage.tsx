import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useDeleteOpportunity, useOpportunities } from './hooks'

const statusLabels: Record<string, string> = {
  open: 'Aberta',
  won: 'Ganha',
  lost: 'Perdida',
}

export function OpportunitiesListPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const { data, isLoading } = useOpportunities(search, page)
  const deleteMutation = useDeleteOpportunity()

  function confirmDelete() {
    if (pendingDeleteId !== null) {
      deleteMutation.mutate(pendingDeleteId)
      setPendingDeleteId(null)
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">Leads / Oportunidades</h1>
        <Link
          to="/leads/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Nova oportunidade
        </Link>
      </div>

      <input
        type="text"
        placeholder="Buscar por título..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          setPage(1)
        }}
        className="mb-4 w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
      />

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2 font-medium">Título</th>
              <th className="px-4 py-2 font-medium">Cliente</th>
              <th className="px-4 py-2 font-medium">Estágio</th>
              <th className="px-4 py-2 font-medium">Valor estimado</th>
              <th className="px-4 py-2 font-medium">Status</th>
              <th className="px-4 py-2 font-medium">Responsável</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  Carregando...
                </td>
              </tr>
            )}
            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-slate-400">
                  Nenhuma oportunidade encontrada.
                </td>
              </tr>
            )}
            {data?.data.map((opp) => (
              <tr key={opp.id} className="border-t border-slate-100">
                <td className="px-4 py-2">{opp.title}</td>
                <td className="px-4 py-2">{opp.client?.name}</td>
                <td className="px-4 py-2">{opp.stage?.name}</td>
                <td className="px-4 py-2">
                  {Number(opp.estimated_value).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </td>
                <td className="px-4 py-2">{statusLabels[opp.status]}</td>
                <td className="px-4 py-2">{opp.owner?.name}</td>
                <td className="px-4 py-2 text-right">
                  <Link
                    to={`/leads/${opp.id}/edit`}
                    className="mr-3 text-slate-600 hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => setPendingDeleteId(opp.id)}
                    className="text-red-600 hover:underline"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data && data.meta.last_page > 1 && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40"
          >
            Anterior
          </button>
          <span className="text-slate-600">
            Página {data.meta.current_page} de {data.meta.last_page}
          </span>
          <button
            disabled={page >= data.meta.last_page}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40"
          >
            Próxima
          </button>
        </div>
      )}

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir oportunidade"
        message="Tem certeza que deseja excluir esta oportunidade? Essa ação não pode ser desfeita."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
