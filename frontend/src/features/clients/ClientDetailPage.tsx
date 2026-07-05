import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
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

function toLocalDateTimeInputValue(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function ClientDetailPage() {
  const { id } = useParams()
  const clientId = Number(id)
  const currentUser = useAuthStore((s) => s.user)

  const { data: client } = useClient(clientId);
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
    return <p className="text-slate-500">Carregando cliente...</p>
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">{client.name}</h1>
        <div className="flex gap-3 text-sm">
          <Link to={`/clients/${client.id}/edit`} className="text-slate-600 hover:underline">
            Editar cliente
          </Link>
          <Link to="/clients" className="text-slate-600 hover:underline">
            Voltar
          </Link>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
        <div>
          <span className="text-slate-500">Empresa: </span>
          {client.company_name || '—'}
        </div>
        <div>
          <span className="text-slate-500">E-mail: </span>
          {client.email || '—'}
        </div>
        <div>
          <span className="text-slate-500">Telefone: </span>
          {client.phone || '—'}
        </div>
        <div>
          <span className="text-slate-500">Responsável: </span>
          {client.owner?.name}
        </div>
      </div>

      <h2 className="mb-2 text-sm font-semibold text-slate-900">Nova interação</h2>
      <div className="mb-6 rounded-lg border border-slate-200 bg-white p-4">
        <div className="mb-3 grid grid-cols-2 gap-3">
          <select
            value={type}
            onChange={(e) => setType(e.target.value as typeof type)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="note">Nota</option>
            <option value="email">E-mail</option>
            <option value="call">Ligação</option>
            <option value="meeting">Reunião</option>
          </select>
          <select
            value={opportunityId}
            onChange={(e) => setOpportunityId(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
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
          className="mb-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="flex items-center justify-between">
          <input
            type="datetime-local"
            value={occurredAt}
            onChange={(e) => setOccurredAt(e.target.value)}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            onClick={handleAddInteraction}
            disabled={createMutation.isPending}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
          >
            Adicionar
          </button>
        </div>
      </div>

      <h2 className="mb-2 text-sm font-semibold text-slate-900">Histórico de interações</h2>
      <div className="space-y-3">
        {isLoading && <p className="text-sm text-slate-400">Carregando...</p>}
        {!isLoading && interactions?.length === 0 && (
          <p className="text-sm text-slate-400">Nenhuma interação registrada.</p>
        )}
        {interactions?.map((interaction) => (
          <div key={interaction.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-900">{typeLabels[interaction.type]}</span>
              <span className="text-xs text-slate-400">
                {new Date(interaction.occurred_at).toLocaleString('pt-BR')}
              </span>
            </div>
            <p className="mt-1 text-slate-700">{interaction.description}</p>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
              <span>
                {interaction.user?.name}
                {interaction.opportunity ? ` · ${interaction.opportunity.title}` : ''}
              </span>
              {canDelete(interaction.user_id) && (
                <button
                  onClick={() => setPendingDeleteId(interaction.id)}
                  className="text-red-600 hover:underline"
                >
                  Excluir
                </button>
              )}
            </div>
          </div>
        ))}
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
