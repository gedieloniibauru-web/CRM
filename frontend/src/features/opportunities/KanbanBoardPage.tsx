import { DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { Link } from 'react-router-dom'
import { List, Settings2 } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { usePipelineStages } from '../pipeline/hooks'
import { useOpportunitiesForBoard, useMoveOpportunityStage } from './hooks'
import { KanbanColumn } from './KanbanColumn'
import { useAuthStore } from '../../store/auth'

export function KanbanBoardPage() {
  const user = useAuthStore((s) => s.user)
  const canManageStages = user?.roles?.some((r) => r === 'Admin' || r === 'Gestor')

  const { data: stages, isLoading: loadingStages } = usePipelineStages()
  const { data: opportunities, isLoading: loadingOpportunities } = useOpportunitiesForBoard()
  const moveStage = useMoveOpportunityStage()

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over) return

    const opportunityId = Number(String(active.id).replace('opportunity-', ''))
    const targetStageId = Number(String(over.id).replace('stage-', ''))

    const opportunity = opportunities?.find((o) => o.id === opportunityId)
    if (!opportunity || opportunity.stage_id === targetStageId) return

    moveStage.mutate({ id: opportunityId, stageId: targetStageId })
  }

  function handleMove(opportunityId: number, stageId: number) {
    moveStage.mutate({ id: opportunityId, stageId })
  }

  if (loadingStages || loadingOpportunities) {
    return <p className="text-sm text-ink-400">Carregando funil...</p>
  }

  return (
    <div>
      <PageHeader
        title="Funil de vendas"
        description="Arraste os cards entre as etapas conforme o negócio avança."
        actions={
          <>
            <Link
              to="/leads"
              className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-brand-700"
            >
              <List className="h-4 w-4" />
              Ver como lista
            </Link>
            {canManageStages && (
              <Link
                to="/pipeline/stages"
                className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-brand-700"
              >
                <Settings2 className="h-4 w-4" />
                Gerenciar estágios
              </Link>
            )}
          </>
        }
      />

      <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {stages?.map((stage) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              stages={stages}
              opportunities={opportunities?.filter((o) => o.stage_id === stage.id) ?? []}
              onMove={handleMove}
            />
          ))}
        </div>
      </DndContext>
    </div>
  )
}
