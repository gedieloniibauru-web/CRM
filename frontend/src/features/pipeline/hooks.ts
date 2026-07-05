import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createPipelineStage,
  deletePipelineStage,
  listPipelineStages,
  updatePipelineStage,
  type PipelineStagePayload,
} from './api'

export function usePipelineStages() {
  return useQuery({ queryKey: ['pipeline-stages'], queryFn: listPipelineStages })
}

export function useCreatePipelineStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: PipelineStagePayload) => createPipelineStage(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipeline-stages'] }),
  })
}

export function useUpdatePipelineStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: PipelineStagePayload }) =>
      updatePipelineStage(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipeline-stages'] }),
  })
}

export function useDeletePipelineStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deletePipelineStage(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pipeline-stages'] }),
  })
}
