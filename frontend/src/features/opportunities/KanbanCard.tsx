import { useDraggable } from '@dnd-kit/core'
import { Link } from 'react-router-dom'
import type { Opportunity, PipelineStage } from '../../types'

export function KanbanCard({
  opportunity,
  stages,
  onMove,
}: {
  opportunity: Opportunity
  stages: PipelineStage[]
  onMove: (stageId: number) => void
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `opportunity-${opportunity.id}`,
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 10 }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`cursor-grab rounded-md border border-slate-200 bg-white p-3 text-sm shadow-sm active:cursor-grabbing ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <p className="font-medium text-slate-900">{opportunity.title}</p>
      <p className="mt-1 text-xs text-slate-500">{opportunity.client?.name}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-700">
          {Number(opportunity.estimated_value).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </span>
        <Link
          to={`/leads/${opportunity.id}/edit`}
          onPointerDown={(e) => e.stopPropagation()}
          className="text-xs text-slate-500 hover:underline"
        >
          Editar
        </Link>
      </div>
      <select
        value={opportunity.stage_id}
        onChange={(e) => onMove(Number(e.target.value))}
        onPointerDown={(e) => e.stopPropagation()}
        className="mt-2 w-full rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
        aria-label="Mover para outro estágio"
      >
        {stages.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  )
}
