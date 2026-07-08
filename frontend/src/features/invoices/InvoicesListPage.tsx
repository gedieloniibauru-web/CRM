import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronLeft, ChevronRight, CreditCard, Plus, Receipt } from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { LinkButton } from '../../components/ui/LinkButton'
import { PageHeader } from '../../components/ui/PageHeader'
import { useCancelInvoice, useCheckoutInvoice, useDeleteInvoice, useInvoices } from './hooks'

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  paid: 'Paga',
  overdue: 'Atrasada',
  cancelled: 'Cancelada',
}

const statusTone: Record<string, 'amber' | 'green' | 'red' | 'gray'> = {
  pending: 'amber',
  paid: 'green',
  overdue: 'red',
  cancelled: 'gray',
}

export function InvoicesListPage() {
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const { data, isLoading } = useInvoices(status, page)
  const deleteMutation = useDeleteInvoice()
  const cancelMutation = useCancelInvoice()
  const checkoutMutation = useCheckoutInvoice()

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const [pendingCancelId, setPendingCancelId] = useState<number | null>(null)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)

  function confirmDelete() {
    if (pendingDeleteId !== null) {
      deleteMutation.mutate(pendingDeleteId)
      setPendingDeleteId(null)
    }
  }

  function confirmCancel() {
    if (pendingCancelId !== null) {
      cancelMutation.mutate(pendingCancelId)
      setPendingCancelId(null)
    }
  }

  function handleCheckout(id: number) {
    setCheckoutError(null)
    checkoutMutation.mutate(id, {
      onSuccess: (res) => {
        window.open(res.checkout_url, '_blank')
      },
      onError: (err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Não foi possível iniciar o pagamento.'
        setCheckoutError(message)
      },
    })
  }

  return (
    <div>
      <PageHeader
        title="Faturas"
        description="Cobranças geradas para os seus clientes."
        actions={
          <LinkButton to="/invoices/new" icon={<Plus className="h-4 w-4" />}>
            Nova fatura
          </LinkButton>
        }
      />

      {checkoutError && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {checkoutError}
        </p>
      )}

      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value)
          setPage(1)
        }}
        className="mb-4 rounded-lg border border-ink-200 bg-white px-3 py-2 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
      >
        <option value="">Todos os status</option>
        <option value="pending">Pendente</option>
        <option value="paid">Paga</option>
        <option value="overdue">Atrasada</option>
        <option value="cancelled">Cancelada</option>
      </select>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-medium uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3">Valor</th>
                <th className="px-4 py-3">Vencimento</th>
                <th className="px-4 py-3">Status</th>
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
                    <Receipt className="mx-auto h-8 w-8 text-ink-300" />
                    <p className="mt-2 text-sm text-ink-400">Nenhuma fatura encontrada.</p>
                  </td>
                </tr>
              )}
              {data?.data.map((invoice) => (
                <tr key={invoice.id} className="hover:bg-ink-50/60">
                  <td className="px-4 py-3 font-medium text-ink-900">{invoice.client?.name}</td>
                  <td className="px-4 py-3 font-medium text-ink-900">
                    {Number(invoice.amount).toLocaleString('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    })}
                  </td>
                  <td className="px-4 py-3 text-ink-600">
                    {new Date(invoice.due_date).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={statusTone[invoice.status]}>{statusLabels[invoice.status]}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-4">
                      {(invoice.status === 'pending' || invoice.status === 'overdue') && (
                        <button
                          onClick={() => handleCheckout(invoice.id)}
                          disabled={checkoutMutation.isPending}
                          className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800 disabled:opacity-50"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          Pagar agora
                        </button>
                      )}
                      <Link to={`/invoices/${invoice.id}/edit`} className="text-sm text-ink-500 hover:text-brand-700">
                        Editar
                      </Link>
                      {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                        <button
                          onClick={() => setPendingCancelId(invoice.id)}
                          className="text-sm text-ink-500 hover:text-brand-700"
                        >
                          Cancelar
                        </button>
                      )}
                      <button
                        onClick={() => setPendingDeleteId(invoice.id)}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        Excluir
                      </button>
                    </div>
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
        title="Excluir fatura"
        message="Tem certeza que deseja excluir esta fatura? Essa ação não pode ser desfeita."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />

      <ConfirmDialog
        open={pendingCancelId !== null}
        title="Cancelar fatura"
        message="Tem certeza que deseja cancelar esta fatura?"
        confirmLabel="Cancelar fatura"
        onConfirm={confirmCancel}
        onCancel={() => setPendingCancelId(null)}
      />
    </div>
  )
}
