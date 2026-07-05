<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['Admin', 'Gestor', 'Vendedor'] as $role) {
            Role::create(['name' => $role, 'guard_name' => 'web']);
        }
    }

    public function test_register_creates_user_with_vendedor_role_and_returns_token(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'name' => 'Novo Vendedor',
            'email' => 'vendedor@teste.com',
            'password' => 'senha12345',
            'password_confirmation' => 'senha12345',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.roles', ['Vendedor'])
            ->assertJsonStructure(['user', 'token']);

        $this->assertDatabaseHas('users', ['email' => 'vendedor@teste.com']);
    }

    public function test_register_rejects_duplicate_email(): void
    {
        User::factory()->create(['email' => 'duplicado@teste.com']);

        $response = $this->postJson('/api/auth/register', [
            'name' => 'Outro Usuário',
            'email' => 'duplicado@teste.com',
            'password' => 'senha12345',
            'password_confirmation' => 'senha12345',
        ]);

        $response->assertStatus(422)->assertJsonValidationErrors('email');
    }

    public function test_login_succeeds_with_correct_credentials(): void
    {
        $user = User::factory()->create(['password' => 'senha12345']);

        $response = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'senha12345',
        ]);

        $response->assertOk()->assertJsonStructure(['user', 'token']);
    }

    public function test_login_rejects_wrong_password(): void
    {
        $user = User::factory()->create(['password' => 'senha12345']);

        $response = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'senha-errada',
        ]);

        $response->assertStatus(401);
    }

    public function test_login_rejects_inactive_user(): void
    {
        $user = User::factory()->create(['password' => 'senha12345', 'active' => false]);

        $response = $this->postJson('/api/auth/login', [
            'email' => $user->email,
            'password' => 'senha12345',
        ]);

        $response->assertStatus(403);
    }

    public function test_forgot_password_returns_same_message_regardless_of_email_existing(): void
    {
        $user = User::factory()->create();

        $existing = $this->postJson('/api/auth/forgot-password', ['email' => $user->email]);
        $nonExisting = $this->postJson('/api/auth/forgot-password', ['email' => 'ninguem@teste.com']);

        $existing->assertOk();
        $nonExisting->assertOk();
        $this->assertSame($existing->json('message'), $nonExisting->json('message'));
    }
}
