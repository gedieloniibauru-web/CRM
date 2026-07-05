import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { useCancelInvoice, useCheckoutInvoice, useDeleteInvoice, useInvoices } from './hooks'

const statusLabels: Record<string, string> = {
  pending: 'Pendente',
  paid: 'Paga',
  overdue: 'Atrasada',
  cancelled: 'Cancelada',
}

const statusClasses: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  paid: 'bg-green-100 text-green-800',
  overdue: 'bg-red-100 text-red-800',
  cancelled: 'bg-slate-200 text-slate-600',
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
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">Faturas</h1>
        <Link
          to="/invoices/new"
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Nova fatura
        </Link>
      </div>

      {checkoutError && (
        <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {checkoutError}
        </p>
      )}

      <select
        value={status}
        onChange={(e) => {
          setStatus(e.target.value)
          setPage(1)
        }}
        className="mb-4 rounded-md border border-slate-300 px-3 py-2 text-sm"
      >
        <option value="">Todos os status</option>
        <option value="pending">Pendente</option>
        <option value="paid">Paga</option>
        <option value="overdue">Atrasada</option>
        <option value="cancelled">Cancelada</option>
      </select>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2 font-medium">Cliente</th>
              <th className="px-4 py-2 font-medium">Valor</th>
              <th className="px-4 py-2 font-medium">Vencimento</th>
              <th className="px-4 py-2 font-medium">Status</th>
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
                  Nenhuma fatura encontrada.
                </td>
              </tr>
            )}
            {data?.data.map((invoice) => (
              <tr key={invoice.id} className="border-t border-slate-100">
                <td className="px-4 py-2">{invoice.client?.name}</td>
                <td className="px-4 py-2">
                  {Number(invoice.amount).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </td>
                <td className="px-4 py-2">
                  {new Date(invoice.due_date).toLocaleDateString('pt-BR')}
                </td>
                <td className="px-4 py-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusClasses[invoice.status]}`}
                  >
                    {statusLabels[invoice.status]}
                  </span>
                </td>
                <td className="px-4 py-2 text-right">
                  {(invoice.status === 'pending' || invoice.status === 'overdue') && (
                    <button
                      onClick={() => handleCheckout(invoice.id)}
                      disabled={checkoutMutation.isPending}
                      className="mr-3 text-slate-600 hover:underline disabled:opacity-50"
                    >
                      Pagar agora
                    </button>
                  )}
                  <Link
                    to={`/invoices/${invoice.id}/edit`}
                    className="mr-3 text-slate-600 hover:underline"
                  >
                    Editar
                  </Link>
                  {invoice.status !== 'paid' && invoice.status !== 'cancelled' && (
                    <button
                      onClick={() => setPendingCancelId(invoice.id)}
                      className="mr-3 text-slate-600 hover:underline"
                    >
                      Cancelar
                    </button>
                  )}
                  <button
                    onClick={() => setPendingDeleteId(invoice.id)}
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
