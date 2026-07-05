<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\PipelineStageRequest;
use App\Http\Resources\PipelineStageResource;
use App\Models\PipelineStage;
use Illuminate\Database\QueryException;

class PipelineStageController extends Controller
{
    public function index()
    {
        return PipelineStageResource::collection(
            PipelineStage::query()->orderBy('order')->get()
        );
    }

    public function store(PipelineStageRequest $request)
    {
        $this->authorize('create', PipelineStage::class);

        $stage = PipelineStage::create($request->validated());

        return new PipelineStageResource($stage);
    }

    public function update(PipelineStageRequest $request, PipelineStage $pipelineStage)
    {
        $this->authorize('update', PipelineStage::class);

        $pipelineStage->update($request->validated());

        return new PipelineStageResource($pipelineStage);
    }

    public function destroy(PipelineStage $pipelineStage)
    {
        $this->authorize('delete', PipelineStage::class);

        try {
            $pipelineStage->delete();
        } catch (QueryException) {
            return response()->json([
                'message' => 'Não é possível excluir um estágio que possui oportunidades vinculadas.',
            ], 422);
        }

        return response()->json(null, 204);
    }
}
