import { api } from '../../lib/api'
import type { Invoice, PaginatedResponse } from '../../types'

export interface InvoicePayload {
  client_id: number
  opportunity_id?: number | null
  amount: number
  due_date: string
}

export async function listInvoices(params: {
  client_id?: number
  status?: string
  page?: number
}) {
  const { data } = await api.get<PaginatedResponse<Invoice>>('/invoices', { params })
  return data
}

export async function getInvoice(id: number): Promise<Invoice> {
  const { data } = await api.get<{ data: Invoice }>(`/invoices/${id}`)
  return data.data
}

export async function createInvoice(payload: InvoicePayload): Promise<Invoice> {
  const { data } = await api.post<{ data: Invoice }>('/invoices', payload)
  return data.data
}

export async function updateInvoice(id: number, payload: InvoicePayload): Promise<Invoice> {
  const { data } = await api.put<{ data: Invoice }>(`/invoices/${id}`, payload)
  return data.data
}

export async function deleteInvoice(id: number): Promise<void> {
  await api.delete(`/invoices/${id}`)
}

export async function cancelInvoice(id: number): Promise<Invoice> {
  const { data } = await api.patch<{ data: Invoice }>(`/invoices/${id}/cancel`)
  return data.data
}

export async function checkoutInvoice(id: number): Promise<{ checkout_url: string }> {
  const { data } = await api.post<{ checkout_url: string }>(`/invoices/${id}/checkout`)
  return data
}
