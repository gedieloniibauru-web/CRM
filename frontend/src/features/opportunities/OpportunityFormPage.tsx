import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { TextField } from '../../components/TextField'
import { SelectField } from '../../components/SelectField'
import { Button } from '../../components/ui/Button'
import { cardClasses } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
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
    defaultValues: { owner_id: currentUser?.id, estimated_value: 0 },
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
      })
    }
  }, [opportunity, reset])

  function onSubmit(data: FormData) {
    const mutation = opportunityId ? updateMutation : createMutation
    mutation.mutate(data, { onSuccess: () => navigate('/leads') })
  }

  return (
    <div className="max-w-lg">
      <PageHeader title={opportunityId ? 'Editar oportunidade' : 'Nova oportunidade'} />
      <form onSubmit={handleSubmit(onSubmit)} className={cardClasses('p-6')}>
        <TextField label="Título" error={errors.title} {...register('title')} />

        <SelectField label="Cliente" error={errors.client_id} {...register('client_id')}>
          <option value="">Selecione...</option>
          {clients?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>

        <SelectField label="Estágio do funil" error={errors.stage_id} {...register('stage_id')}>
          <option value="">Selecione...</option>
          {stages?.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </SelectField>

        <TextField label="Origem" error={errors.origin} {...register('origin')} />
        <TextField
          label="Valor estimado (R$)"
          type="number"
          step="0.01"
          error={errors.estimated_value}
          {...register('estimated_value')}
        />

        <SelectField label="Responsável" error={errors.owner_id} {...register('owner_id')}>
          {users?.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </SelectField>

        <div className="mt-2 flex gap-2">
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            Salvar
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/leads')}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
