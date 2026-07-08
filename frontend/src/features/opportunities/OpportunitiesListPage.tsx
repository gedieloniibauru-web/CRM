import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Handshake, Plus, Search } from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { PageHeader } from '../../components/ui/PageHeader'
import { useDeleteOpportunity, useOpportunities } from './hooks'

const statusLabels: Record<string, string> = {
  open: 'Aberta',
  won: 'Ganha',
  lost: 'Perdida',
}

const statusTone: Record<string, 'blue' | 'green' | 'red'> = {
  open: 'blue',
  won: 'green',
  lost: 'red',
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
      <PageHeader
        title="Leads / Oportunidades"
        description="Todas as oportunidades em aberto e já encerradas."
        actions={
          <LinkButton to="/leads/new" icon={<Plus className="h-4 w-4" />}>
            Nova oportunidade
          </LinkButton>
        }
      />

      <div className="relative mb-4 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          placeholder="Buscar por título..."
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
                <th className="px-4 py-3">Título</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Estágio</th>
                <th className="px-4 py-3">Valor estimado</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Responsável</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-ink-400">
                    Carregando...
                  </td>
                </tr>
              )}
              {!isLoading && data?.data.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-14 text-center">
                    <Handshake className="mx-auto h-8 w-8 text-ink-300" />
                    <p className="mt-2 text-sm text-ink-400">Nenhuma oportunidade encontrada.</p>
                  </td>
                </tr>
              )}
              {data?.data.map((opp) => (
                <tr key={opp.id} className="hover:bg-ink-50/60">
                  <td className="px-4 py-3 font-medium text-ink-900">{opp.title}</td>
                  <td className="px-4 py-3 text-ink-600">{opp.client?.name}</td>
                  <td className="px-4 py-3 text-ink-600">{opp.stage?.name}</td>
                  <td className="px-4 py-3 font-medium text-ink-900">
                    {Number(opp.estimated_value).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    })}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone[opp.status]}>{statusLabels[opp.status]}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 text-ink-600">
                      <Avatar name={opp.owner?.name ?? '?'} size={6} />
                      {opp.owner?.name}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/leads/${opp.id}/edit`}
                      className="mr-4 text-sm text-ink-500 hover:text-brand-700"
                    >
                      Editar
                    </Link>
                    <button
                      onClick={() => setPendingDeleteId(opp.id)}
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
        title="Excluir oportunidade"
        message="Tem certeza que deseja excluir esta oportunidade? Essa ação não pode ser desfeita."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
