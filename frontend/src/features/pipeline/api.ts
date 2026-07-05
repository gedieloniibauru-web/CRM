import { api } from '../../lib/api'
import type { PipelineStage } from '../../types'

export interface PipelineStagePayload {
  name: string
  order: number
  type: 'open' | 'won' | 'lost'
}

export async function listPipelineStages(): Promise<PipelineStage[]> {
  const { data } = await api.get<{ data: PipelineStage[] }>('/pipeline-stages')
  return data.data
}

export async function createPipelineStage(payload: PipelineStagePayload): Promise<PipelineStage> {
  const { data } = await api.post<{ data: PipelineStage }>('/pipeline-stages', payload)
  return data.data
}

export async function updatePipelineStage(
  id: number,
  payload: PipelineStagePayload,
): Promise<PipelineStage> {
  const { data } = await api.put<{ data: PipelineStage }>(`/pipeline-stages/${id}`, payload)
  return data.data
}

export async function deletePipelineStage(id: number): Promise<void> {
  await api.delete(`/pipeline-stages/${id}`)
}
