export interface User {
  id: number
  name: string
  email: string
  active: boolean
  roles: string[]
  created_at: string
}

export interface Client {
  id: number
  owner_id: number
  owner?: User
  name: string
  company_name: string | null
  email: string | null
  phone: string | null
  document: string | null
  address: string | null
  created_at: string
  updated_at: string
}

export interface PipelineStage {
  id: number
  name: string
  order: number
  type: 'open' | 'won' | 'lost'
}

export interface Opportunity {
  id: number
  client_id: number
  client?: Client
  stage_id: number
  stage?: PipelineStage
  owner_id: number
  owner?: User
  title: string
  origin: string | null
  estimated_value: string
  status: 'open' | 'won' | 'lost'
  closed_at: string | null
  created_at: string
  updated_at: string
}

export interface Interaction {
  id: number
  client_id: number
  opportunity_id: number | null
  opportunity?: Opportunity | null
  user_id: number
  user?: User
  type: 'email' | 'call' | 'meeting' | 'note'
  description: string
  occurred_at: string
  created_at: string
}

export interface PaymentTransaction {
  id: number
  gateway: string
  gateway_payment_id: string | null
  status: string
  created_at: string
}

export interface Invoice {
  id: number
  client_id: number
  client?: Client
  opportunity_id: number | null
  opportunity?: Opportunity | null
  amount: string
  due_date: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  payment_method: string | null
  paid_at: string | null
  payment_transactions?: PaymentTransaction[]
  created_at: string
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
  }
}
