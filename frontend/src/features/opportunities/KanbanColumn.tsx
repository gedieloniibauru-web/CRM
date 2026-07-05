import { useDroppable } from '@dnd-kit/core'
import type { PipelineStage } from '../../types'
import { KanbanCard } from './KanbanCard'
import type { Opportunity } from '../../types'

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
      className={`flex w-72 shrink-0 flex-col rounded-lg border border-slate-200 bg-slate-100 ${
        isOver ? 'ring-2 ring-slate-400' : ''
      }`}
    >
      <div className="border-b border-slate-200 px-3 py-2">
        <h2 className="text-sm font-semibold text-slate-900">{stage.name}</h2>
        <p className="text-xs text-slate-500">
          {opportunities.length} · {total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-2 min-h-24">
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
