import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useClients, useDeleteClient } from './hooks'

export function ClientsListPage() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const { data, isLoading } = useClients(search, page)
  const deleteMutation = useDeleteClient()

  function confirmDelete() {
    if (pendingDeleteId !== null) {
      deleteMutation.mutate(pendingDeleteId)
      setPendingDeleteId(null)
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">Clientes</h1>
        <Link
          to="/clients/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Novo cliente
        </Link>
      </div>

      <input
        type="text"
        placeholder="Buscar por nome, empresa ou e-mail..."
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
              <th className="px-4 py-2 font-medium">Nome</th>
              <th className="px-4 py-2 font-medium">Empresa</th>
              <th className="px-4 py-2 font-medium">E-mail</th>
              <th className="px-4 py-2 font-medium">Responsável</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Carregando...
                </td>
              </tr>
            )}
            {!isLoading && data?.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                  Nenhum cliente encontrado.
                </td>
              </tr>
            )}
            {data?.data.map((client) => (
              <tr key={client.id} className="border-t border-slate-100">
                <td className="px-4 py-2">
                  <Link to={`/clients/${client.id}`} className="text-slate-900 hover:underline">
                    {client.name}
                  </Link>
                </td>
                <td className="px-4 py-2">{client.company_name}</td>
                <td className="px-4 py-2">{client.email}</td>
                <td className="px-4 py-2">{client.owner?.name}</td>
                <td className="px-4 py-2 text-right">
                  <Link
                    to={`/clients/${client.id}/edit`}
                    className="mr-3 text-slate-600 hover:underline"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => setPendingDeleteId(client.id)}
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
        title="Excluir cliente"
        message="Tem certeza que deseja excluir este cliente? Essa ação não pode ser desfeita."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
