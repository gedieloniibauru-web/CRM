import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Building2,
  Calendar,
  Mail,
  MessageSquare,
  Phone,
  StickyNote,
  User,
  type LucideIcon,
} from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuthStore } from '../../store/auth'
import { useOpportunitiesByClient } from '../opportunities/hooks'
import { useCreateInteraction, useDeleteInteraction, useInteractions } from '../interactions/hooks'
import { useClient } from './hooks'

const typeLabels: Record<string, string> = {
  email: 'E-mail',
  call: 'Ligação',
  meeting: 'Reunião',
  note: 'Nota',
}

const typeIcons: Record<string, LucideIcon> = {
  email: Mail,
  call: Phone,
  meeting: Calendar,
  note: StickyNote,
}

function toLocalDateTimeInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function ClientDetailPage() {
  const { id } = useParams()
  const clientId = Number(id)
  const currentUser = useAuthStore((s) => s.user)

  const { data: client } = useClient(clientId)
  const { data: opportunities } = useOpportunitiesByClient(clientId)
  const { data: interactions, isLoading } = useInteractions(clientId)
  const createMutation = useCreateInteraction(clientId)
  const deleteMutation = useDeleteInteraction(clientId)

  const [type, setType] = useState<'email' | 'call' | 'meeting' | 'note'>('note')
  const [description, setDescription] = useState('')
  const [occurredAt, setOccurredAt] = useState(() => toLocalDateTimeInputValue(new Date()))
  const [opportunityId, setOpportunityId] = useState<string>('')
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)

  function handleAddInteraction() {
    if (!description.trim()) return
    createMutation.mutate(
      {
        client_id: clientId,
        opportunity_id: opportunityId ? Number(opportunityId) : null,
        type,
        description,
        occurred_at: occurredAt,
      },
      {
        onSuccess: () => {
          setDescription('')
          setType('note')
          setOpportunityId('')
          setOccurredAt(toLocalDateTimeInputValue(new Date()))
        },
      },
    )
  }

  function confirmDelete() {
    if (pendingDeleteId !== null) {
      deleteMutation.mutate(pendingDeleteId)
      setPendingDeleteId(null)
    }
  }

  function canDelete(userId: number) {
    return currentUser?.id === userId || currentUser?.roles?.some((r) => r === 'Admin' || r === 'Gestor')
  }

  if (!client) {
    return <p className="text-sm text-ink-400">Carregando cliente...</p>
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={client.name}
        actions={
          <div className="flex gap-3 text-sm">
            <Link to={`/clients/${client.id}/edit`} className="text-ink-500 hover:text-brand-700">
              Editar cliente
            </Link>
            <Link to="/clients" className="text-ink-500 hover:text-brand-700">
              Voltar
            </Link>
          </div>
        }
      />

      <Card className="mb-6 p-5">
        <div className="flex items-center gap-3 border-b border-ink-100 pb-4">
          <Avatar name={client.name} size={10} />
          <div>
            <p className="font-medium text-ink-900">{client.name}</p>
            <p className="text-sm text-ink-500">{client.company_name || 'Sem empresa'}</p>
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2 text-ink-600">
            <Building2 className="h-4 w-4 text-ink-400" />
            {client.company_name || '—'}
          </div>
          <div className="flex items-center gap-2 text-ink-600">
            <Mail className="h-4 w-4 text-ink-400" />
            {client.email || '—'}
          </div>
          <div className="flex items-center gap-2 text-ink-600">
            <Phone className="h-4 w-4 text-ink-400" />
            {client.phone || '—'}
          </div>
          <div className="flex items-center gap-2 text-ink-600">
            <User className="h-4 w-4 text-ink-400" />
            {client.owner?.name}
          </div>
        </dl>
      </Card>

      <h2 className="mb-2 text-sm font-semibold text-ink-900">Nova interação</h2>
      <Card className="mb-6 p-4">
        <div className="mb-3 grid grid-cols-2 gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            className="rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="note">Nota</option>
            <option value="email">E-mail</option>
            <option value="call">Ligação</option>
            <option value="meeting">Reunião</option>
          </select>
          <select
            value={opportunityId}
            onChange={(e) => setOpportunityId(e.target.value)}
            className="rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">Sem oportunidade vinculada</option>
            {opportunities?.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        </div>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva a interação..."
          rows={3}
          className="mb-3 w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
        <div className="flex items-center justify-between">
          <input
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          <Button onClick={handleAddInteraction} disabled={createMutation.isPending}>
            Adicionar
          </Button>
        </div>
      </Card>

      <h2 className="mb-2 text-sm font-semibold text-ink-900">Histórico de interações</h2>
      <div className="space-y-3">
        {isLoading && <p className="text-sm text-ink-400">Carregando...</p>}
        {!isLoading && interactions?.length === 0 && (
          <p className="text-sm text-ink-400">Nenhuma interação registrada.</p>
        )}
        {interactions?.map((interaction) => {
          const Icon = typeIcons[interaction.type] ?? MessageSquare
          return (
            <Card key={interaction.id} className="p-4">
              <div className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink-900">{typeLabels[interaction.type]}</span>
                    <span className="shrink-0 text-xs text-ink-400">
                      {new Date(interaction.occurred_at).toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-ink-700">{interaction.description}</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-ink-500">
                    <span>
                      {interaction.user?.name}
                      {interaction.opportunity ? ` · ${interaction.opportunity.title}` : ''}
                    </span>
                    {canDelete(interaction.user_id) && (
                      <button
                        onClick={() => setPendingDeleteId(interaction.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir interação"
        message="Tem certeza que deseja excluir esta interação?"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
