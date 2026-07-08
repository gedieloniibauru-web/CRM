import { useDroppable } from '@dnd-kit/core'
import type { PipelineStage } from '../../types'
import { KanbanCard } from './KanbanCard'
import type { Opportunity } from '../../types'

const typeDot: Record<string, string> = {
  open: 'bg-sky-500',
  won: 'bg-brand-500',
  lost: 'bg-red-500',
}

export function KanbanColumn({
  stage,
  stages,
  opportunities,
  onMove,
}: {
  stage: PipelineStage
  stages: PipelineStage[]
  opportunities: Opportunity[]
  onMove: (opportunityId: number, stageId: number) => void
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `stage-${stage.id}` })

  const total = opportunities.reduce((sum, o) => sum + Number(o.estimated_value), 0)

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-xl border bg-ink-50/70 transition-colors ${
        isOver ? 'border-brand-400 bg-brand-50/60' : 'border-ink-200/70'
      }`}
    >
      <div className="border-b border-ink-200/70 px-3 py-3">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${typeDot[stage.type]}`} />
          <h2 className="text-sm font-semibold text-ink-900">{stage.name}</h2>
        </div>
        <p className="mt-1 pl-4 text-xs text-ink-500">
          {opportunities.length} · {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </div>
      <div className="flex min-h-24 flex-1 flex-col gap-2 p-2.5">
        {opportunities.map((opp) => (
          <KanbanCard
            key={opp.id}
            opportunity={opp}
            stages={stages}
            onMove={(stageId) => onMove(opp.id, stageId)}
          />
        ))}
      </div>
    </div>
  )
}
