import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { AuthLayout } from '../../components/AuthLayout'
import { TextField } from '../../components/TextField'
import { Button } from '../../components/ui/Button'
import { register as registerUser } from './api'
import { useAuthStore } from '../../store/auth'

const schema = z
  .object({
    name: z.string().min(1, 'Informe o nome'),
    email: z.string().email('E-mail inválido'),
    password: z.string().min(8, 'Mínimo de 8 caracteres'),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'As senhas não coincidem',
    path: ['password_confirmation'],
  })

type FormData = z.infer<typeof schema>

export function RegisterPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      registerUser(data.name, data.email, data.password, data.password_confirmation),
    onSuccess: (res) => {
      setSession(res.token, res.user)
      navigate('/')
    },
  })

  return (
    <AuthLayout title="Criar conta">
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <TextField label="Nome" error={errors.name} {...register('name')} />
        <TextField label="E-mail" type="email" error={errors.email} {...register('email')} />
        <TextField
          label="Senha"
          type="password"
          error={errors.password}
          {...register('password')}
        />
        <TextField
          label="Confirmar senha"
          type="password"
          error={errors.password_confirmation}
          {...register('password_confirmation')}
        />
        {mutation.isError && (
          <p className="mb-4 text-sm text-red-600">Não foi possível criar a conta.</p>
        )}
        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? 'Criando...' : 'Criar conta'}
        </Button>
      </form>
      <div className="mt-5 text-center text-sm text-ink-500">
        <Link to="/login" className="hover:text-brand-700 hover:underline">
          Já tenho conta
        </Link>
      </div>
    </AuthLayout>
  )
}
