import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { AuthLayout } from '../../components/AuthLayout'
import { TextField } from '../../components/TextField'
import { login } from './api'
import { useAuthStore } from '../../store/auth'

const schema = z.object({
  email: z.string().email('E-mail inválido'),
  password: z.string().min(1, 'Informe a senha'),
})

type FormData = z.infer<typeof schema>

export function LoginPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((s) => s.setSession)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => login(data.email, data.password),
    onSuccess: (res) => {
      setSession(res.token, res.user)
      navigate('/')
    },
  })

  return (
    <AuthLayout title="Entrar no CRM">
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <TextField label="E-mail" type="email" error={errors.email} {...register('email')} />
        <TextField
          label="Senha"
          type="password"
          error={errors.password}
          {...register('password')}
        />
        {mutation.isError && (
          <p className="mb-4 text-sm text-red-600">Credenciais inválidas.</p>
        )}
        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {mutation.isPending ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <div className="mt-4 flex justify-between text-sm text-slate-600">
        <Link to="/forgot-password" className="hover:underline">
          Esqueci minha senha
        </Link>
        <Link to="/register" className="hover:underline">
          Criar conta
        </Link>
      </div>
    </AuthLayout>
  )
}
