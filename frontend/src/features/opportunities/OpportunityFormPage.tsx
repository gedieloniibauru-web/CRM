import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { TextField } from '../../components/TextField'
import { useUsers } from '../users/hooks'
import { useAllClientsForSelect } from '../clients/hooks'
import { usePipelineStages } from '../pipeline/hooks'
import { useCreateOpportunity, useOpportunity, useUpdateOpportunity } from './hooks'
import { useAuthStore } from '../../store/auth'

const schema = z.object({
  client_id: z.coerce.number().min(1, 'Selecione um cliente'),
  stage_id: z.coerce.number().min(1, 'Selecione um estágio'),
  owner_id: z.coerce.number().min(1, 'Selecione um responsável'),
  title: z.string().min(1, 'Informe o título'),
  origin: z.string().optional(),
  estimated_value: z.coerce.number().min(0, 'Valor inválido'),
  status: z.enum(['open', 'won', 'lost']),
})

type FormData = z.infer<typeof schema>

export function OpportunityFormPage() {
  const { id } = useParams()
  const opportunityId = id ? Number(id) : undefined
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.user)

  const { data: users } = useUsers()
  const { data: clients } = useAllClientsForSelect()
  const { data: stages } = usePipelineStages()
  const { data: opportunity } = useOpportunity(opportunityId ?? 0)
  const createMutation = useCreateOpportunity()
  const updateMutation = useUpdateOpportunity(opportunityId ?? 0)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { owner_id: currentUser?.id, status: 'open', estimated_value: 0 },
  })

  useEffect(() => {
    if (opportunity) {
      reset({
        client_id: opportunity.client_id,
        stage_id: opportunity.stage_id,
        owner_id: opportunity.owner_id,
        title: opportunity.title,
        origin: opportunity.origin ?? '',
        estimated_value: Number(opportunity.estimated_value),
        status: opportunity.status,
      })
    }
  }, [opportunity, reset])

  function onSubmit(data: FormData) {
    const mutation = opportunityId ? updateMutation : createMutation
    mutation.mutate(data, { onSuccess: () => navigate('/leads') })
  }

  return (
    <div className="max-w-lg">
      <h1 className="mb-4 text-lg font-semibold text-slate-900">
        {opportunityId ? 'Editar oportunidade' : 'Nova oportunidade'}
      </h1>
      <form onSubmit={handleSubmit(onSubmit)} className="rounded-lg border border-slate-200 bg-white p-6">
        <TextField label="Título" error={errors.title} {...register('title')} />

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
          <label htmlFor="stage_id" className="block text-sm font-medium text-slate-700 mb-1">
            Estágio do funil
          </label>
          <select
            id="stage_id"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            {...register('stage_id')}
          >
            <option value="">Selecione...</option>
            {stages?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          {errors.stage_id && <p className="mt-1 text-sm text-red-600">{errors.stage_id.message}</p>}
        </div>

        <TextField label="Origem" error={errors.origin} {...register('origin')} />
        <TextField
          label="Valor estimado (R$)"
          type="number"
          step="0.01"
          error={errors.estimated_value}
          {...register('estimated_value')}
        />

        <div className="mb-4">
          <label htmlFor="status" className="block text-sm font-medium text-slate-700 mb-1">
            Status
          </label>
          <select
            id="status"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            {...register('status')}
          >
            <option value="open">Aberta</option>
            <option value="won">Ganha</option>
            <option value="lost">Perdida</option>
          </select>
        </div>

        <div className="mb-4">
          <label htmlFor="owner_id" className="block text-sm font-medium text-slate-700 mb-1">
            Responsável
          </label>
          <select
            id="owner_id"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
            {...register('owner_id')}
          >
            {users?.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
          {errors.owner_id && <p className="mt-1 text-sm text-red-600">{errors.owner_id.message}</p>}
        </div>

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
            onClick={() => navigate('/leads')}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}
