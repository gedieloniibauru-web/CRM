<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Opportunity;
use App\Models\PipelineStage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class DashboardMetricsTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Role::create(['name' => 'Admin', 'guard_name' => 'web']);
        Role::create(['name' => 'Vendedor', 'guard_name' => 'web']);
        $this->admin = User::factory()->create();
        $this->admin->assignRole('Admin');
    }

    public function test_conversion_rate_ticket_and_closing_time_are_calculated_correctly(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);
        $wonStage = PipelineStage::factory()->won()->create();
        $lostStage = PipelineStage::factory()->lost()->create();

        $won = Opportunity::factory()->create([
            'client_id' => $client->id,
            'owner_id' => $this->admin->id,
            'stage_id' => $wonStage->id,
            'status' => 'won',
            'estimated_value' => 10000,
        ]);
        // Bypass Eloquent's automatic timestamping so we can control the exact
        // gap between created_at and closed_at that the average is computed from.
        DB::table('opportunities')->where('id', $won->id)->update([
            'created_at' => now()->subDays(10),
            'closed_at' => now(),
        ]);

        Opportunity::factory()->create([
            'client_id' => $client->id,
            'owner_id' => $this->admin->id,
            'stage_id' => $lostStage->id,
            'status' => 'lost',
            'estimated_value' => 5000,
            'closed_at' => now(),
        ]);

        $response = $this->actingAs($this->admin)->getJson('/api/dashboard');

        $response->assertOk();
        $this->assertEquals(50.0, $response->json('conversion_rate'));
        $this->assertEquals(10000.0, $response->json('average_ticket'));
        $this->assertEquals(10.0, $response->json('average_closing_days'));
    }

    public function test_revenue_by_month_only_counts_paid_invoices(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);

        Invoice::factory()->paid()->create(['client_id' => $client->id, 'amount' => 1000]);
        Invoice::factory()->create(['client_id' => $client->id, 'amount' => 9999, 'status' => 'pending']);

        $response = $this->actingAs($this->admin)->getJson('/api/dashboard');

        $response->assertOk();
        $this->assertEquals(1000.0, $response->json('total_revenue_period'));
    }

    public function test_vendedor_only_sees_their_own_opportunities_in_metrics(): void
    {
        $vendedor = User::factory()->create();
        $vendedor->assignRole('Vendedor');

        $ownClient = Client::factory()->create(['owner_id' => $vendedor->id]);
        $otherClient = Client::factory()->create(['owner_id' => $this->admin->id]);
        $wonStage = PipelineStage::factory()->won()->create();

        Opportunity::factory()->create([
            'client_id' => $ownClient->id,
            'owner_id' => $vendedor->id,
            'stage_id' => $wonStage->id,
            'status' => 'won',
            'estimated_value' => 2000,
        ]);

        // Belongs to the admin, not this vendedor - must not affect their metrics.
        Opportunity::factory()->create([
            'client_id' => $otherClient->id,
            'owner_id' => $this->admin->id,
            'stage_id' => $wonStage->id,
            'status' => 'won',
            'estimated_value' => 999999,
        ]);

        $response = $this->actingAs($vendedor)->getJson('/api/dashboard');

        $response->assertOk();
        $this->assertEquals(2000.0, $response->json('average_ticket'));
    }
}
