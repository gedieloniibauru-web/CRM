import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createInteraction, deleteInteraction, listInteractions, type InteractionPayload } from './api'

export function useInteractions(clientId: number) {
  return useQuery({
    queryKey: ['interactions', clientId],
    queryFn: () => listInteractions(clientId),
    enabled: !!clientId,
  })
}

export function useCreateInteraction(clientId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: InteractionPayload) => createInteraction(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['interactions', clientId] }),
  })
}

export function useDeleteInteraction(clientId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteInteraction(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['interactions', clientId] }),
  })
}
