<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\InteractionController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\MercadoPagoWebhookController;
use App\Http\Controllers\Api\OpportunityController;
use App\Http\Controllers\Api\PipelineStageController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

Route::middleware('throttle:auth')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
});

Route::post('/webhooks/mercadopago', [MercadoPagoWebhookController::class, 'handle']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    Route::get('/users', [UserController::class, 'index']);
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/pipeline-stages', [PipelineStageController::class, 'index']);
    Route::post('/pipeline-stages', [PipelineStageController::class, 'store']);
    Route::put('/pipeline-stages/{pipelineStage}', [PipelineStageController::class, 'update']);
    Route::delete('/pipeline-stages/{pipelineStage}', [PipelineStageController::class, 'destroy']);

    Route::apiResource('clients', ClientController::class);

    Route::patch('/opportunities/{opportunity}/move-stage', [OpportunityController::class, 'moveStage']);
    Route::apiResource('opportunities', OpportunityController::class);

    Route::get('/interactions', [InteractionController::class, 'index']);
    Route::post('/interactions', [InteractionController::class, 'store']);
    Route::put('/interactions/{interaction}', [InteractionController::class, 'update']);
    Route::delete('/interactions/{interaction}', [InteractionController::class, 'destroy']);

    Route::post('/invoices/{invoice}/checkout', [InvoiceController::class, 'checkout']);
    Route::patch('/invoices/{invoice}/cancel', [InvoiceController::class, 'cancel']);
    Route::apiResource('invoices', InvoiceController::class);
});
