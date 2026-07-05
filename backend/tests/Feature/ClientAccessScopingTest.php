<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class ClientAccessScopingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['Admin', 'Gestor', 'Vendedor'] as $role) {
            Role::create(['name' => $role, 'guard_name' => 'web']);
        }
    }

    public function test_vendedor_only_sees_clients_they_own_in_index(): void
    {
        $vendedor = User::factory()->create();
        $vendedor->assignRole('Vendedor');
        $otherVendedor = User::factory()->create();
        $otherVendedor->assignRole('Vendedor');

        $ownClient = Client::factory()->create(['owner_id' => $vendedor->id]);
        Client::factory()->create(['owner_id' => $otherVendedor->id]);

        $response = $this->actingAs($vendedor)->getJson('/api/clients');

        $response->assertOk();
        $ids = collect($response->json('data'))->pluck('id');
        $this->assertEquals([$ownClient->id], $ids->all());
    }

    public function test_admin_sees_all_clients_in_index(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole('Admin');
        $vendedor = User::factory()->create();
        $vendedor->assignRole('Vendedor');

        Client::factory()->count(2)->create(['owner_id' => $vendedor->id]);

        $response = $this->actingAs($admin)->getJson('/api/clients');

        $response->assertOk();
        $this->assertCount(2, $response->json('data'));
    }

    public function test_vendedor_cannot_view_another_vendedors_client(): void
    {
        $vendedor = User::factory()->create();
        $vendedor->assignRole('Vendedor');
        $otherVendedor = User::factory()->create();
        $otherVendedor->assignRole('Vendedor');

        $client = Client::factory()->create(['owner_id' => $otherVendedor->id]);

        $response = $this->actingAs($vendedor)->getJson("/api/clients/{$client->id}");

        $response->assertForbidden();
    }

    public function test_vendedor_cannot_delete_another_vendedors_client(): void
    {
        $vendedor = User::factory()->create();
        $vendedor->assignRole('Vendedor');
        $otherVendedor = User::factory()->create();
        $otherVendedor->assignRole('Vendedor');

        $client = Client::factory()->create(['owner_id' => $otherVendedor->id]);

        $response = $this->actingAs($vendedor)->deleteJson("/api/clients/{$client->id}");

        $response->assertForbidden();
        $this->assertDatabaseHas('clients', ['id' => $client->id]);
    }

    public function test_unauthenticated_request_is_rejected(): void
    {
        $response = $this->getJson('/api/clients');

        $response->assertUnauthorized();
    }
}
