import { api } from '../../lib/api'

export interface DashboardMetrics {
  conversion_rate: number
  average_ticket: number
  average_closing_days: number | null
  total_revenue_period: number
  revenue_by_month: { month: string; total: number }[]
  opportunities_by_stage: { stage: string; count: number }[]
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const { data } = await api.get<DashboardMetrics>('/dashboard')
  return data
}
