import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { TextField } from '../../components/TextField'
import { useAllClientsForSelect } from '../clients/hooks'
import { useOpportunitiesByClient } from '../opportunities/hooks'
import { useCreateInvoice, useInvoice, useUpdateInvoice } from './hooks'

const schema = z.object({
  client_id: z.coerce.number().min(1, 'Selecione um cliente'),
  opportunity_id: z.string().optional(),
  amount: z.coerce.number().min(0.01, 'Valor inválido'),
  due_date: z.string().min(1, 'Informe o vencimento'),
})

type FormData = z.infer<typeof schema>

export function InvoiceFormPage() {
  const { id } = useParams()
  const invoiceId = id ? Number(id) : undefined
  const navigate = useNavigate()

  const { data: clients } = useAllClientsForSelect()
  const { data: invoice } = useInvoice(invoiceId ?? 0)
  const createMutation = useCreateInvoice()
  const updateMutation = useUpdateInvoice(invoiceId ?? 0)

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const [selectedClientId, setSelectedClientId] = useState<number | undefined>(undefined)
  const { data: opportunities } = useOpportunitiesByClient(selectedClientId ?? 0)

  const watchedClientId = watch('client_id')
  useEffect(() => {
    if (watchedClientId) setSelectedClientId(Number(watchedClientId))
  }, [watchedClientId])

  useEffect(() => {
    if (invoice) {
      reset({
        client_id: invoice.client_id,
        opportunity_id: invoice.opportunity_id ? String(invoice.opportunity_id) : '',
        amount: Number(invoice.amount),
        due_date: invoice.due_date.slice(0, 10),
      })
      setSelectedClientId(invoice.client_id)
    }
  }, [invoice, reset])

  function onSubmit(data: FormData) {
    const payload = {
      client_id: data.client_id,
      opportunity_id: data.opportunity_id ? Number(data.opportunity_id) : null,
      amount: data.amount,
      due_date: data.due_date,
    }
    const mutation = invoiceId ? updateMutation : createMutation
    mutation.mutate(payload, { onSuccess: () => navigate('/invoices') })
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-lg font-semibold text-slate-900">
        {invoiceId ? 'Editar fatura' : 'Nova fatura'}
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="mb-4">
          <label htmlFor="client_id" className="block text-sm font-medium text-slate-700 mb-1">
            Cliente
          </label>
          <select
            id="client_id"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            {...register('client_id')}
          >
            <option value="">Selecione...</option>
            {clients?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.client_id && <p className="mt-1 text-sm text-red-600">{errors.client_id.message}</p>}
        </div>

        <div className="mb-4">
          <label htmlFor="opportunity_id" className="block text-sm font-medium text-slate-700 mb-1">
            Oportunidade (opcional)
          </label>
          <select
            id="opportunity_id"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            {...register('opportunity_id')}
          >
            <option value="">Sem oportunidade vinculada</option>
            {opportunities?.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </div>

        <TextField
          label="Valor (R$)"
          type="number"
          step="0.01"
          error={errors.amount}
          {...register('amount')}
        />
        <TextField label="Vencimento" type="date" error={errors.due_date} {...register('due_date')} />

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Salvar
          </button>
          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
