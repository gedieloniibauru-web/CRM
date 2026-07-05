import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createOpportunity,
  deleteOpportunity,
  getOpportunity,
  listAllOpportunitiesForBoard,
  listOpportunities,
  listOpportunitiesByClient,
  moveOpportunityStage,
  updateOpportunity,
  type OpportunityPayload,
} from './api'

export function useOpportunities(search: string, page: number) {
  return useQuery({
    queryKey: ['opportunities', search, page],
    queryFn: () => listOpportunities({ search: search || undefined, page }),
  })
}

export function useOpportunitiesForBoard() {
  return useQuery({
    queryKey: ['opportunities', 'board'],
    queryFn: listAllOpportunitiesForBoard,
  })
}

export function useOpportunitiesByClient(clientId: number) {
  return useQuery({
    queryKey: ['opportunities', 'by-client', clientId],
    queryFn: () => listOpportunitiesByClient(clientId),
    enabled: !!clientId,
  })
}

export function useOpportunity(id: number) {
  return useQuery({
    queryKey: ['opportunities', id],
    queryFn: () => getOpportunity(id),
    enabled: !!id,
  })
}

export function useCreateOpportunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: OpportunityPayload) => createOpportunity(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  })
}

export function useUpdateOpportunity(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: OpportunityPayload) => updateOpportunity(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  })
}

export function useDeleteOpportunity() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteOpportunity(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  })
}

export function useMoveOpportunityStage() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stageId }: { id: number; stageId: number }) =>
      moveOpportunityStage(id, stageId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['opportunities'] }),
  })
}
