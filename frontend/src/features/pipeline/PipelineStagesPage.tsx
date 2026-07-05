import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ConfirmDialog } from '../../components/ConfirmDialog'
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
        <p className="text-sm text-slate-600">
          Apenas Admin e Gestor podem gerenciar os estágios do funil.
        </p>
        <Link to="/pipeline" className="mt-2 inline-block text-sm text-slate-600 hover:underline">
          Voltar ao funil
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-slate-900">Estágios do funil</h1>
        <Link to="/pipeline" className="text-sm text-slate-600 hover:underline">
          Voltar ao funil
        </Link>
      </div>

      {deleteError && (
        <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {deleteError}
        </p>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2 font-medium">Ordem</th>
              <th className="px-4 py-2 font-medium">Nome</th>
              <th className="px-4 py-2 font-medium">Tipo</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {sortedStages.map((stage, index) => (
              <tr key={stage.id} className="border-t border-slate-100">
                <td className="px-4 py-2">
                  <button
                    disabled={index === 0}
                    onClick={() => moveStage(stage, -1)}
                    className="mr-1 disabled:opacity-30"
                  >
                    ▲
                  </button>
                  <button
                    disabled={index === sortedStages.length - 1}
                    onClick={() => moveStage(stage, 1)}
                    className="disabled:opacity-30"
                  >
                    ▼
                  </button>
                </td>
                <td className="px-4 py-2">
                  {editingId === stage.id ? (
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm"
                    />
                  ) : (
                    stage.name
                  )}
                </td>
                <td className="px-4 py-2">
                  {editingId === stage.id ? (
                    <select
                      value={editType}
                      onChange={(e) => setEditType(e.target.value as PipelineStage['type'])}
                      className="rounded-md border border-slate-300 px-2 py-1 text-sm"
                    >
                      <option value="open">Aberta</option>
                      <option value="won">Ganha</option>
                      <option value="lost">Perdida</option>
                    </select>
                  ) : (
                    typeLabels[stage.type]
                  )}
                </td>
                <td className="px-4 py-2 text-right">
                  {editingId === stage.id ? (
                    <>
                      <button onClick={() => saveEdit(stage)} className="mr-3 text-slate-600 hover:underline">
                        Salvar
                      </button>
                      <button onClick={() => setEditingId(null)} className="text-slate-400 hover:underline">
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => startEdit(stage)} className="mr-3 text-slate-600 hover:underline">
                        Editar
                      </button>
                      <button
                        onClick={() => setPendingDeleteId(stage.id)}
                        className="text-red-600 hover:underline"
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

      <div className="mt-4 flex items-end gap-2 rounded-lg border border-slate-200 bg-white p-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-700 mb-1">Novo estágio</label>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nome do estágio"
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <select
          value={newType}
          onChange={(e) => setNewType(e.target.value as PipelineStage['type'])}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="open">Aberta</option>
          <option value="won">Ganha</option>
          <option value="lost">Perdida</option>
        </select>
        <button
          onClick={handleCreate}
          disabled={createMutation.isPending}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          Adicionar
        </button>
      </div>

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
