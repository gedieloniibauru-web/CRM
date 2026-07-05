<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\InteractionRequest;
use App\Http\Resources\InteractionResource;
use App\Models\Client;
use App\Models\Interaction;
use Illuminate\Http\Request;

class InteractionController extends Controller
{
    public function index(Request $request)
    {
        $client = Client::findOrFail($request->integer('client_id'));
        $this->authorize('view', $client);

        $interactions = $client->interactions()
            ->with(['user', 'opportunity'])
            ->latest('occurred_at')
            ->get();

        return InteractionResource::collection($interactions);
    }

    public function store(InteractionRequest $request)
    {
        $client = Client::findOrFail($request->integer('client_id'));
        $this->authorize('view', $client);
        $this->authorize('create', Interaction::class);

        $interaction = Interaction::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return new InteractionResource($interaction->load(['user', 'opportunity']));
    }

    public function update(InteractionRequest $request, Interaction $interaction)
    {
        $this->authorize('update', $interaction);

        $interaction->update($request->validated());

        return new InteractionResource($interaction->load(['user', 'opportunity']));
    }

    public function destroy(Interaction $interaction)
    {
        $this->authorize('delete', $interaction);

        $interaction->delete();

        return response()->json(null, 204);
    }
}
