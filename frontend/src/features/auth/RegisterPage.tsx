import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { AuthLayout } from '../../components/AuthLayout'
import { TextField } from '../../components/TextField'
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
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {mutation.isPending ? 'Criando...' : 'Criar conta'}
        </button>
      </form>
      <div className="mt-4 text-center text-sm text-slate-600">
        <Link to="/login" className="hover:underline">
          Já tenho conta
        </Link>
      </div>
    </AuthLayout>
  )
}
