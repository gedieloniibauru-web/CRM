import { api } from '../../lib/api'
import type { Opportunity, PaginatedResponse } from '../../types'

export interface OpportunityPayload {
  client_id: number
  stage_id: number
  owner_id: number
  title: string
  origin?: string
  estimated_value: number
  status: 'open' | 'won' | 'lost'
  closed_at?: string | null
}

export async function listOpportunities(params: { search?: string; page?: number }) {
  const { data } = await api.get<PaginatedResponse<Opportunity>>('/opportunities', { params })
  return data
}

export async function getOpportunity(id: number): Promise<Opportunity> {
  const { data } = await api.get<{ data: Opportunity }>(`/opportunities/${id}`)
  return data.data
}

export async function createOpportunity(payload: OpportunityPayload): Promise<Opportunity> {
  const { data } = await api.post<{ data: Opportunity }>('/opportunities', payload)
  return data.data
}

export async function updateOpportunity(
  id: number,
  payload: OpportunityPayload,
): Promise<Opportunity> {
  const { data } = await api.put<{ data: Opportunity }>(`/opportunities/${id}`, payload)
  return data.data
}

export async function deleteOpportunity(id: number): Promise<void> {
  await api.delete(`/opportunities/${id}`)
}
