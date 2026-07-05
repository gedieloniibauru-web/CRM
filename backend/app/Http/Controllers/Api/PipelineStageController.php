<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PipelineStageResource;
use App\Models\PipelineStage;

class PipelineStageController extends Controller
{
    public function index()
    {
        return PipelineStageResource::collection(
            PipelineStage::query()->orderBy('order')->get()
        );
    }
}
