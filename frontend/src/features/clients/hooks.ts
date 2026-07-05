import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createClient,
  deleteClient,
  getClient,
  listAllClientsForSelect,
  listClients,
  updateClient,
  type ClientPayload,
} from './api'

export function useClients(search: string, page: number) {
  return useQuery({
    queryKey: ['clients', search, page],
    queryFn: () => listClients({ search: search || undefined, page }),
  })
}

export function useAllClientsForSelect() {
  return useQuery({ queryKey: ['clients', 'select'], queryFn: listAllClientsForSelect })
}

export function useClient(id: number) {
  return useQuery({
    queryKey: ['clients', id],
    queryFn: () => getClient(id),
    enabled: !!id,
  })
}

export function useCreateClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ClientPayload) => createClient(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] }),
  })
}

export function useUpdateClient(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ClientPayload) => updateClient(id, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] }),
  })
}

export function useDeleteClient() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteClient(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['clients'] }),
  })
}
