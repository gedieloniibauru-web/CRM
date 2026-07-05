import { api } from '../../lib/api'
import type { Interaction } from '../../types'

export interface InteractionPayload {
  client_id: number
  opportunity_id?: number | null
  type: 'email' | 'call' | 'meeting' | 'note'
  description: string
  occurred_at: string
}

export async function listInteractions(clientId: number): Promise<Interaction[]> {
  const { data } = await api.get<{ data: Interaction[] }>('/interactions', {
    params: { client_id: clientId },
  })
  return data.data
}

export async function createInteraction(payload: InteractionPayload): Promise<Interaction> {
  const { data } = await api.post<{ data: Interaction }>('/interactions', payload)
  return data.data
}

export async function deleteInteraction(id: number): Promise<void> {
  await api.delete(`/interactions/${id}`)
}
