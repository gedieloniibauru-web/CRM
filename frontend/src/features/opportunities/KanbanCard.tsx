import { useDraggable } from '@dnd-kit/core'
import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { Avatar } from '../../components/ui/Avatar'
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
      className={`cursor-grab rounded-lg border border-ink-200/70 bg-white p-3 text-sm shadow-xs transition-shadow hover:shadow-md active:cursor-grabbing ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <p className="font-medium text-ink-900">{opportunity.title}</p>
      {opportunity.client?.name && (
        <p className="mt-1 flex items-center gap-1 text-xs text-ink-500">
          <Building2 className="h-3 w-3" />
          {opportunity.client.name}
        </p>
      )}
      <div className="mt-2.5 flex items-center justify-between">
        <span className="text-sm font-semibold text-ink-900">
          {Number(opportunity.estimated_value).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </span>
        <div className="flex items-center gap-2">
          <Link
            to={`/leads/${opportunity.id}/edit`}
            onPointerDown={(e) => e.stopPropagation()}
            className="text-xs text-ink-500 hover:text-brand-700"
          >
            Editar
          </Link>
          {opportunity.owner?.name && <Avatar name={opportunity.owner.name} size={6} />}
        </div>
      </div>
      <select
        value={opportunity.stage_id}
        onChange={(e) => onMove(Number(e.target.value))}
        onPointerDown={(e) => e.stopPropagation()}
        className="mt-2.5 w-full rounded-md border border-ink-200 bg-ink-50 px-2 py-1 text-xs text-ink-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30"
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
