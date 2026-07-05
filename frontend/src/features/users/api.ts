import { api } from '../../lib/api'

export interface UserOption {
  id: number
  name: string
}

export async function listUsers(): Promise<UserOption[]> {
  const { data } = await api.get<UserOption[]>('/users')
  return data
}
