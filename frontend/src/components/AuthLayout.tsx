import type { ReactNode } from 'react'
import { BarChart3, Handshake, Workflow } from 'lucide-react'

const highlights = [
  { icon: Workflow, text: 'Funil de vendas visual, do lead ao fechamento' },
  { icon: Handshake, text: 'Histórico completo de cada cliente em um só lugar' },
  { icon: BarChart3, text: 'Indicadores de conversão e faturamento em tempo real' },
]

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-ink-50">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-ink-900 p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, var(--color-brand-500) 0%, transparent 40%), radial-gradient(circle at 80% 70%, var(--color-brand-400) 0%, transparent 35%)',
          }}
        />
        <div className="relative flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold">
            C
          </div>
          <span className="text-lg font-semibold tracking-tight">CRM</span>
        </div>

        <div className="relative">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            Organize sua operação comercial do lead ao pagamento.
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-ink-200">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-ink-400">
          Feito para consultorias, agências e escritórios de serviço.
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold text-white">
              C
            </div>
            <span className="text-lg font-semibold tracking-tight text-ink-900">CRM</span>
          </div>
          <h1 className="mb-6 text-xl font-semibold tracking-tight text-ink-900">{title}</h1>
          {children}
        </div>
      </div>
    </div>
  )
}
