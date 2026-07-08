import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronUp, Plus } from 'lucide-react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { useAuthStore } from '../../store/auth'
import type { PipelineStage } from '../../types'
import {
  useCreatePipelineStage,
  useDeletePipelineStage,
  usePipelineStages,
  useUpdatePipelineStage,
} from './hooks'

const typeLabels: Record<string, string> = {
  open: 'Aberta',
  won: 'Ganha',
  lost: 'Perdida',
}

const typeTone: Record<string, 'blue' | 'green' | 'red'> = {
  open: 'blue',
  won: 'green',
  lost: 'red',
}

export function PipelineStagesPage() {
  const user = useAuthStore((s) => s.user)
  const canManage = user?.roles?.some((r) => r === 'Admin' || r === 'Gestor')
  const { data: stages } = usePipelineStages()
  const createMutation = useCreatePipelineStage()
  const updateMutation = useUpdatePipelineStage()
  const deleteMutation = useDeletePipelineStage()

  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editType, setEditType] = useState<PipelineStage['type']>('open')
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<PipelineStage['type']>('open')

  function startEdit(stage: PipelineStage) {
    setEditingId(stage.id)
    setEditName(stage.name)
    setEditType(stage.type)
  }

  function saveEdit(stage: PipelineStage) {
    updateMutation.mutate(
      { id: stage.id, payload: { name: editName, order: stage.order, type: editType } },
      { onSuccess: () => setEditingId(null) },
    )
  }

  function moveStage(stage: PipelineStage, direction: -1 | 1) {
    if (!stages) return
    const sorted = [...stages].sort((a, b) => a.order - b.order)
    const index = sorted.findIndex((s) => s.id === stage.id)
    const swapWith = sorted[index + direction]
    if (!swapWith) return

    updateMutation.mutate({ id: stage.id, payload: { name: stage.name, order: swapWith.order, type: stage.type } })
    updateMutation.mutate({ id: swapWith.id, payload: { name: swapWith.name, order: stage.order, type: swapWith.type } })
  }

  function handleCreate() {
    if (!newName.trim()) return
    const maxOrder = stages?.reduce((max, s) => Math.max(max, s.order), 0) ?? 0
    createMutation.mutate(
      { name: newName, order: maxOrder + 1, type: newType },
      {
        onSuccess: () => {
          setNewName('')
          setNewType('open')
        },
      },
    )
  }

  function confirmDelete() {
    if (pendingDeleteId === null) return
    setDeleteError(null)
    deleteMutation.mutate(pendingDeleteId, {
      onSuccess: () => setPendingDeleteId(null),
      onError: (err: unknown) => {
        const message =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          'Não foi possível excluir o estágio.'
        setDeleteError(message)
        setPendingDeleteId(null)
      },
    })
  }

  const sortedStages = [...(stages ?? [])].sort((a, b) => a.order - b.order)

  if (!canManage) {
    return (
      <div className="max-w-2xl">
        <p className="text-sm text-ink-600">Apenas Admin e Gestor podem gerenciar os estágios do funil.</p>
        <Link to="/pipeline" className="mt-2 inline-block text-sm text-brand-700 hover:underline">
          Voltar ao funil
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Estágios do funil"
        description="Personalize as etapas do seu processo de vendas."
        actions={
          <Link to="/pipeline" className="text-sm text-ink-500 hover:text-brand-700">
            Voltar ao funil
          </Link>
        }
      />

      {deleteError && (
        <p className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {deleteError}
        </p>
      )}

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-xs font-medium uppercase tracking-wide text-ink-500">
              <tr>
                <th className="px-4 py-3">Ordem</th>
                <th className="px-4 py-3">Nome</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {sortedStages.map((stage, index) => (
                <tr key={stage.id} className="hover:bg-ink-50/60">
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1">
                      <button
                        disabled={index === 0}
                        onClick={() => moveStage(stage, -1)}
                        className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700 disabled:opacity-30"
                      >
                        <ChevronUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        disabled={index === sortedStages.length - 1}
                        onClick={() => moveStage(stage, 1)}
                        className="rounded p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700 disabled:opacity-30"
                      >
                        <ChevronDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    {editingId === stage.id ? (
                      <input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full rounded-md border border-ink-200 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      />
                    ) : (
                      <span className="font-medium text-ink-900">{stage.name}</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {editingId === stage.id ? (
                      <select
                        value={editType}
                        onChange={(e) => setEditType(e.target.value as PipelineStage['type'])}
                        className="rounded-md border border-ink-200 px-2 py-1 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                      >
                        <option value="open">Aberta</option>
                        <option value="won">Ganha</option>
                        <option value="lost">Perdida</option>
                      </select>
                    ) : (
                      <Badge tone={typeTone[stage.type]}>{typeLabels[stage.type]}</Badge>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {editingId === stage.id ? (
                      <>
                        <button onClick={() => saveEdit(stage)} className="mr-3 text-sm text-brand-700 hover:underline">
                          Salvar
                        </button>
                        <button onClick={() => setEditingId(null)} className="text-sm text-ink-400 hover:underline">
                          Cancelar
                        </button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(stage)} className="mr-3 text-sm text-ink-500 hover:text-brand-700">
                          Editar
                        </button>
                        <button
                          onClick={() => setPendingDeleteId(stage.id)}
                          className="text-sm text-red-600 hover:text-red-700"
                        >
                          Excluir
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="mt-4 flex items-end gap-2 p-4">
        <div className="flex-1">
          <label className="mb-1.5 block text-sm font-medium text-ink-700">Novo estágio</label>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome do estágio"
            className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as PipelineStage['type'])}
          className="rounded-lg border border-ink-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        >
          <option value="open">Aberta</option>
          <option value="won">Ganha</option>
          <option value="lost">Perdida</option>
        </select>
        <Button onClick={handleCreate} disabled={createMutation.isPending} icon={<Plus className="h-4 w-4" />}>
          Adicionar
        </Button>
      </Card>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir estágio"
        message="Tem certeza que deseja excluir este estágio? Estágios com oportunidades vinculadas não podem ser excluídos."
        onConfirm={confirmDelete}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  )
}
