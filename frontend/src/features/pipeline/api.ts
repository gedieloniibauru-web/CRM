import { api } from '../../lib/api'
import type { PipelineStage } from '../../types'

export async function listPipelineStages(): Promise<PipelineStage[]> {
  const { data } = await api.get<{ data: PipelineStage[] }>('/pipeline-stages')
  return data.data
}
