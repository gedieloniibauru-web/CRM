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
import { useClient, useCreateClient, useUpdateClient } from './hooks'
import { useAuthStore } from '../../store/auth'

const schema = z.object({
  owner_id: z.coerce.number().min(1, 'Selecione um responsável'),
  name: z.string().min(1, 'Informe o nome'),
  company_name: z.string().optional(),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  phone: z.string().optional(),
  document: z.string().optional(),
  address: z.string().optional(),
})

type FormData = z.infer<typeof schema>

export function ClientFormPage() {
  const { id } = useParams()
  const clientId = id ? Number(id) : undefined
  const navigate = useNavigate()
  const currentUser = useAuthStore((s) => s.user)
  const { data: users } = useUsers()
  const { data: client } = useClient(clientId ?? 0)
  const createMutation = useCreateClient()
  const updateMutation = useUpdateClient(clientId ?? 0)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { owner_id: currentUser?.id },
  })

  useEffect(() => {
    if (client) {
      reset({
        owner_id: client.owner_id,
        name: client.name,
        company_name: client.company_name ?? '',
        email: client.email ?? '',
        phone: client.phone ?? '',
        document: client.document ?? '',
        address: client.address ?? '',
      })
    }
  }, [client, reset])

  function onSubmit(data: FormData) {
    const mutation = clientId ? updateMutation : createMutation
    mutation.mutate(data, { onSuccess: () => navigate('/clients') })
  }

  return (
    <div className="max-w-lg">
      <PageHeader title={clientId ? 'Editar cliente' : 'Novo cliente'} />
      <form onSubmit={handleSubmit(onSubmit)} className={cardClasses('p-6')}>
        <TextField label="Nome" error={errors.name} {...register('name')} />
        <TextField label="Empresa" error={errors.company_name} {...register('company_name')} />
        <TextField label="E-mail" type="email" error={errors.email} {...register('email')} />
        <TextField label="Telefone" error={errors.phone} {...register('phone')} />
        <TextField label="Documento (CPF/CNPJ)" error={errors.document} {...register('document')} />
        <TextField label="Endereço" error={errors.address} {...register('address')} />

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
          <Button type="button" variant="secondary" onClick={() => navigate('/clients')}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
