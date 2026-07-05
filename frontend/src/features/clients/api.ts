import { api } from '../../lib/api'
import type { Client, PaginatedResponse } from '../../types'

export interface ClientPayload {
  owner_id: number
  name: string
  company_name?: string
  email?: string
  phone?: string
  document?: string
  address?: string
}

export async function listClients(params: { search?: string; page?: number }) {
  const { data } = await api.get<PaginatedResponse<Client>>('/clients', { params })
  return data
}

export async function listAllClientsForSelect(): Promise<Client[]> {
  const { data } = await api.get<PaginatedResponse<Client>>('/clients', {
    params: { per_page: 100 },
  })
  return data.data
}

export async function getClient(id: number): Promise<Client> {
  const { data } = await api.get<{ data: Client }>(`/clients/${id}`)
  return data.data
}

export async function createClient(payload: ClientPayload): Promise<Client> {
  const { data } = await api.post<{ data: Client }>('/clients', payload)
  return data.data
}

export async function updateClient(id: number, payload: ClientPayload): Promise<Client> {
  const { data } = await api.put<{ data: Client }>(`/clients/${id}`, payload)
  return data.data
}

export async function deleteClient(id: number): Promise<void> {
  await api.delete(`/clients/${id}`)
}
