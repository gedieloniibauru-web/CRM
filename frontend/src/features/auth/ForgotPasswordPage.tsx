import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { AuthLayout } from '../../components/AuthLayout'
import { TextField } from '../../components/TextField'
import { forgotPassword } from './api'

const schema = z.object({
  email: z.string().email('E-mail inválido'),
})

type FormData = z.infer<typeof schema>

export function ForgotPasswordPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const mutation = useMutation({
    mutationFn: (data: FormData) => forgotPassword(data.email),
  })

  return (
    <AuthLayout title="Recuperar senha">
      {mutation.isSuccess ? (
        <p className="text-sm text-slate-700">
          Se o e-mail existir em nossa base, enviamos um link de recuperação.
        </p>
      ) : (
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
          <TextField label="E-mail" type="email" error={errors.email} {...register('email')} />
          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full rounded-md bg-slate-900 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {mutation.isPending ? 'Enviando...' : 'Enviar link'}
          </button>
        </form>
      )}
      <div className="mt-4 text-center text-sm text-slate-600">
        <Link to="/login" className="hover:underline">
          Voltar ao login
        </Link>
      </div>
    </AuthLayout>
  )
}
