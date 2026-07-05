<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Opportunity;
use App\Models\PipelineStage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class OpportunityStageSyncTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Role::create(['name' => 'Admin', 'guard_name' => 'web']);
        $this->admin = User::factory()->create();
        $this->admin->assignRole('Admin');
    }

    public function test_moving_to_a_won_stage_sets_status_won_and_closed_at(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);
        $openStage = PipelineStage::factory()->create(['type' => 'open']);
        $wonStage = PipelineStage::factory()->won()->create();
        $opportunity = Opportunity::factory()->create([
            'client_id' => $client->id,
            'owner_id' => $this->admin->id,
            'stage_id' => $openStage->id,
            'status' => 'open',
            'closed_at' => null,
        ]);

        $response = $this->actingAs($this->admin)
            ->patchJson("/api/opportunities/{$opportunity->id}/move-stage", ['stage_id' => $wonStage->id]);

        $response->assertOk()
            ->assertJsonPath('data.status', 'won')
            ->assertJsonPath('data.stage_id', $wonStage->id);

        $opportunity->refresh();
        $this->assertSame('won', $opportunity->status);
        $this->assertNotNull($opportunity->closed_at);
    }

    public function test_moving_to_a_lost_stage_sets_status_lost_and_closed_at(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);
        $openStage = PipelineStage::factory()->create(['type' => 'open']);
        $lostStage = PipelineStage::factory()->lost()->create();
        $opportunity = Opportunity::factory()->create([
            'client_id' => $client->id,
            'owner_id' => $this->admin->id,
            'stage_id' => $openStage->id,
        ]);

        $this->actingAs($this->admin)
            ->patchJson("/api/opportunities/{$opportunity->id}/move-stage", ['stage_id' => $lostStage->id])
            ->assertOk()
            ->assertJsonPath('data.status', 'lost');

        $opportunity->refresh();
        $this->assertSame('lost', $opportunity->status);
        $this->assertNotNull($opportunity->closed_at);
    }

    public function test_moving_back_to_an_open_stage_clears_closed_at(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);
        $wonStage = PipelineStage::factory()->won()->create();
        $openStage = PipelineStage::factory()->create(['type' => 'open']);
        $opportunity = Opportunity::factory()->create([
            'client_id' => $client->id,
            'owner_id' => $this->admin->id,
            'stage_id' => $wonStage->id,
            'status' => 'won',
            'closed_at' => now(),
        ]);

        $this->actingAs($this->admin)
            ->patchJson("/api/opportunities/{$opportunity->id}/move-stage", ['stage_id' => $openStage->id])
            ->assertOk()
            ->assertJsonPath('data.status', 'open');

        $opportunity->refresh();
        $this->assertSame('open', $opportunity->status);
        $this->assertNull($opportunity->closed_at);
    }
}
