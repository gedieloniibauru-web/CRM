import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { MailCheck } from 'lucide-react'
import { AuthLayout } from '../../components/AuthLayout'
import { TextField } from '../../components/TextField'
import { Button } from '../../components/ui/Button'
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
        <div className="flex items-start gap-3 rounded-lg bg-brand-50 p-4 text-sm text-brand-800">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <p>Se o e-mail existir em nossa base, enviamos um link de recuperação.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))}>
          <TextField label="E-mail" type="email" error={errors.email} {...register('email')} />
          <Button type="submit" disabled={mutation.isPending} className="w-full">
            {mutation.isPending ? 'Enviando...' : 'Enviar link'}
          </Button>
        </form>
      )}
      <div className="mt-5 text-center text-sm text-ink-500">
        <Link to="/login" className="hover:text-brand-700 hover:underline">
          Voltar ao login
        </Link>
      </div>
    </AuthLayout>
  )
}
