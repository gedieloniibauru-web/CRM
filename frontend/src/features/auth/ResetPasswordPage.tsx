import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { AuthLayout } from '../../components/AuthLayout'
import { TextField } from '../../components/TextField'
import { Button } from '../../components/ui/Button'
import { resetPassword } from './api'

const schema = z
  .object({
    password: z.string().min(8, 'Mínimo de 8 caracteres'),
    password_confirmation: z.string(),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: 'As senhas não coincidem',
    path: ['password_confirmation'],
  })

type FormData = z.infer<typeof schema>

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const email = searchParams.get('email') ?? ''

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      resetPassword({ token, email, password: data.password, password_confirmation: data.password_confirmation }),
    onSuccess: () => navigate('/login'),
  })

  return (
    <AuthLayout title="Redefinir senha">
      <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
        <TextField
          label="Nova senha"
          type="password"
          error={errors.password}
          {...register('password')}
        />
        <TextField
          label="Confirmar nova senha"
          type="password"
          error={errors.password_confirmation}
          {...register('password_confirmation')}
        />
        {mutation.isError && (
          <p className="mb-4 text-sm text-red-600">Token inválido ou expirado.</p>
        )}
        <Button type="submit" disabled={mutation.isPending} className="w-full">
          {mutation.isPending ? 'Salvando...' : 'Redefinir senha'}
        </Button>
      </form>
      <div className="mt-5 text-center text-sm text-ink-500">
        <Link to="/login" className="hover:text-brand-700 hover:underline">
          Voltar ao login
        </Link>
      </div>
    </AuthLayout>
  )
}
