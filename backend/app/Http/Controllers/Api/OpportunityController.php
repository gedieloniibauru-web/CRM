<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\MoveOpportunityStageRequest;
use App\Http\Requests\OpportunityRequest;
use App\Http\Resources\OpportunityResource;
use App\Models\Opportunity;
use App\Models\PipelineStage;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class OpportunityController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('viewAny', Opportunity::class);

        $query = Opportunity::query()->with(['client', 'stage', 'owner']);

        if (! $request->user()->hasAnyRole(['Admin', 'Gestor'])) {
            $query->where('owner_id', $request->user()->id);
        }

        if ($clientId = $request->integer('client_id')) {
            $query->where('client_id', $clientId);
        }

        if ($stageId = $request->integer('stage_id')) {
            $query->where('stage_id', $stageId);
        }

        if ($search = $request->string('search')->toString()) {
            $query->where('title', 'like', "%{$search}%");
        }

        $opportunities = $query->latest()->paginate($request->integer('per_page', 15));

        return OpportunityResource::collection($opportunities);
    }

    public function store(OpportunityRequest $request)
    {
        $this->authorize('create', Opportunity::class);

        $data = $request->validated();
        $data = array_merge($data, $this->syncStatusFromStage((int) $data['stage_id']));

        $opportunity = Opportunity::create($data);

        return new OpportunityResource($opportunity->load(['client', 'stage', 'owner']));
    }

    public function show(Opportunity $opportunity)
    {
        $this->authorize('view', $opportunity);

        return new OpportunityResource($opportunity->load(['client', 'stage', 'owner']));
    }

    public function update(OpportunityRequest $request, Opportunity $opportunity)
    {
        $this->authorize('update', $opportunity);

        $data = $request->validated();
        $data = array_merge($data, $this->syncStatusFromStage((int) $data['stage_id']));

        $opportunity->update($data);

        return new OpportunityResource($opportunity->load(['client', 'stage', 'owner']));
    }

    public function moveStage(MoveOpportunityStageRequest $request, Opportunity $opportunity)
    {
        $this->authorize('update', $opportunity);

        $opportunity->update($this->syncStatusFromStage($request->integer('stage_id')));

        return new OpportunityResource($opportunity->load(['client', 'stage', 'owner']));
    }

    public function destroy(Opportunity $opportunity)
    {
        $this->authorize('delete', $opportunity);

        $opportunity->delete();

        return response()->json(null, 204);
    }

    /**
     * Keep status/closed_at in sync with the type of the stage being moved to.
     *
     * @return array<string, mixed>
     */
    private function syncStatusFromStage(int $stageId): array
    {
        $stage = PipelineStage::findOrFail($stageId);

        return [
            'stage_id' => $stage->id,
            'status' => $stage->type,
            'closed_at' => $stage->type === 'open' ? null : Carbon::now(),
        ];
    }
}
