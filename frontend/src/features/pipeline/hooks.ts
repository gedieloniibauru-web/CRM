import { useQuery } from '@tanstack/react-query'
import { listPipelineStages } from './api'

export function usePipelineStages() {
  return useQuery({ queryKey: ['pipeline-stages'], queryFn: listPipelineStages })
}
