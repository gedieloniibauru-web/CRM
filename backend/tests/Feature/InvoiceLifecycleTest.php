<?php

namespace Tests\Feature;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class InvoiceLifecycleTest extends TestCase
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

    public function test_new_invoice_always_starts_as_pending_regardless_of_input(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);

        $response = $this->actingAs($this->admin)->postJson('/api/invoices', [
            'client_id' => $client->id,
            'amount' => 500,
            'due_date' => now()->addDays(10)->toDateString(),
            'status' => 'paid', // must be ignored - only the backend can mark an invoice paid
        ]);

        $response->assertCreated()->assertJsonPath('data.status', 'pending');
    }

    public function test_cancelling_a_pending_invoice_succeeds(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);
        $invoice = Invoice::factory()->create(['client_id' => $client->id, 'status' => 'pending']);

        $response = $this->actingAs($this->admin)->patchJson("/api/invoices/{$invoice->id}/cancel");

        $response->assertOk()->assertJsonPath('data.status', 'cancelled');
    }

    public function test_cancelling_a_paid_invoice_is_rejected(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);
        $invoice = Invoice::factory()->paid()->create(['client_id' => $client->id]);

        $response = $this->actingAs($this->admin)->patchJson("/api/invoices/{$invoice->id}/cancel");

        $response->assertStatus(422);
        $this->assertSame('paid', $invoice->fresh()->status);
    }

    public function test_mark_overdue_command_flags_only_pending_invoices_past_due_date(): void
    {
        $client = Client::factory()->create(['owner_id' => $this->admin->id]);

        $overdue = Invoice::factory()->create([
            'client_id' => $client->id,
            'status' => 'pending',
            'due_date' => now()->subDays(5),
        ]);
        $notYetDue = Invoice::factory()->create([
            'client_id' => $client->id,
            'status' => 'pending',
            'due_date' => now()->addDays(5),
        ]);
        $alreadyPaid = Invoice::factory()->paid()->create([
            'client_id' => $client->id,
            'due_date' => now()->subDays(5),
        ]);

        Artisan::call('invoices:mark-overdue');

        $this->assertSame('overdue', $overdue->fresh()->status);
        $this->assertSame('pending', $notYetDue->fresh()->status);
        $this->assertSame('paid', $alreadyPaid->fresh()->status);
    }
}
