import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Search, Users } from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { PageHeader } from '../../components/ui/PageHeader'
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
      <PageHeader
        title="Clientes"
        description="Empresas e contatos que sua equipe atende."
        actions={
          <LinkButton to="/clients/new" icon={<Plus className="h-4 w-4" />}>
            Novo cliente
          </LinkButton>
        }
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          placeholder="Buscar por nome, empresa ou e-mail..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
          className="w-full rounded-lg border border-ink-200 bg-white py-2 pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-medium uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Empresa</th>
                <th className="px-4 py-3">E-mail</th>
                <th className="px-4 py-3">Responsável</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {isLoading && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-sm text-ink-400">
                    Carregando...
                  </td>
                </tr>
              )}
              {!isLoading && data?.data.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-14 text-center">
                    <Users className="mx-auto h-8 w-8 text-ink-300" />
                    <p className="mt-2 text-sm text-ink-400">Nenhum cliente encontrado.</p>
                  </td>
                </tr>
              )}
              {data?.data.map((client) => (
                <tr key={client.id} className="hover:bg-ink-50/60">
                  <td className="px-4 py-3">
                    <Link
                      to={`/clients/${client.id}`}
                      className="flex items-center gap-2.5 font-medium text-ink-900 hover:text-brand-700"
                    >
                      <Avatar name={client.name} size={7} />
                      {client.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-ink-600">{client.company_name}</td>
                  <td className="px-4 py-3 text-ink-600">{client.email}</td>
                  <td className="px-4 py-3 text-ink-600">{client.owner?.name}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/clients/${client.id}/edit`}
                      className="mr-4 text-sm text-ink-500 hover:text-brand-700"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => setPendingDeleteId(client.id)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {data && data.meta.last_page > 1 && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <Button
            variant="secondary"
            size="sm"
            icon={<ChevronLeft className="h-3.5 w-3.5" />}
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Anterior
          </Button>
          <span className="text-ink-500">
            Página {data.meta.current_page} de {data.meta.last_page}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= data.meta.last_page}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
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
