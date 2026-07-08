import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Percent, Wallet, Timer, TrendingUp, type LucideIcon } from 'lucide-react'
import { useAuthStore } from '../../store/auth'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useDashboardMetrics } from './hooks'

function formatMonth(month: string) {
  const [year, m] = month.split('-')
  const date = new Date(Number(year), Number(m) - 1, 1)
  return date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' })
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function KpiCard({
  label,
  value,
  icon: Icon,
}: {
  label: string
  value: string
  icon: LucideIcon
}) {
  return (
    <Card className="min-w-0 p-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs text-ink-500">{label}</p>
          <p className="mt-0.5 truncate text-xl font-semibold tracking-tight text-ink-900">{value}</p>
        </div>
      </div>
    </Card>
  )
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data, isLoading } = useDashboardMetrics()

  return (
    <div>
      <PageHeader title={`Olá, ${user?.name?.split(' ')[0] ?? ''}`} description="Aqui está o panorama da sua operação comercial." />

      {isLoading && <p className="text-sm text-ink-400">Carregando indicadores...</p>}

      {data && (
        <>
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Taxa de conversão" value={`${data.conversion_rate}%`} icon={Percent} />
            <KpiCard label="Ticket médio" value={formatCurrency(data.average_ticket)} icon={Wallet} />
            <KpiCard
              label="Tempo médio de fechamento"
              value={data.average_closing_days !== null ? `${data.average_closing_days} dias` : '—'}
              icon={Timer}
            />
            <KpiCard
              label="Faturamento (6 meses)"
              value={formatCurrency(data.total_revenue_period)}
              icon={TrendingUp}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold text-ink-900">Faturamento por mês</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.revenue_by_month}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={formatMonth}
                      fontSize={12}
                      stroke="#94a3b8"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis fontSize={12} width={40} stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', fontSize: 13 }}
                      formatter={(value: number) => formatCurrency(value)}
                      labelFormatter={formatMonth}
                    />
                    <Bar dataKey="total" fill="#059669" radius={[6, 6, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-4 text-sm font-semibold text-ink-900">Oportunidades por estágio</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.opportunities_by_stage} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" fontSize={12} allowDecimals={false} stroke="#94a3b8" tickLine={false} axisLine={false} />
                    <YAxis
                      dataKey="stage"
                      type="category"
                      fontSize={12}
                      width={90}
                      stroke="#94a3b8"
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 8, borderColor: '#e2e8f0', fontSize: 13 }} />
                    <Bar dataKey="count" fill="#059669" radius={[0, 6, 6, 0]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
