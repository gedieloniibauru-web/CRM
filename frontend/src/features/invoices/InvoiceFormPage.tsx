import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { TextField } from '../../components/TextField'
import { SelectField } from '../../components/SelectField'
import { Button } from '../../components/ui/Button'
import { cardClasses } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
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
      <PageHeader title={invoiceId ? 'Editar fatura' : 'Nova fatura'} />
      <form onSubmit={handleSubmit(onSubmit)} className={cardClasses('p-6')}>
        <SelectField label="Cliente" error={errors.client_id} {...register('client_id')}>
          <option value="">Selecione...</option>
          {clients?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>

        <SelectField label="Oportunidade (opcional)" {...register('opportunity_id')}>
          <option value="">Sem oportunidade vinculada</option>
          {opportunities?.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </SelectField>

        <TextField
          label="Valor (R$)"
          type="number"
          step="0.01"
          error={errors.amount}
          {...register('amount')}
        />
        <TextField label="Vencimento" type="date" error={errors.due_date} {...register('due_date')} />

        <div className="mt-2 flex gap-2">
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            Salvar
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/invoices')}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
