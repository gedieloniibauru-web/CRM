<?php

namespace Database\Seeders;

use App\Models\PipelineStage;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        foreach (['Admin', 'Gestor', 'Vendedor'] as $role) {
            Role::firstOrCreate(['name' => $role, 'guard_name' => 'web']);
        }

        $admin = User::firstOrCreate(
            ['email' => 'admin@crm.local'],
            ['name' => 'Administrador', 'password' => 'password', 'active' => true]
        );
        $admin->assignRole('Admin');

        $stages = [
            ['name' => 'Novo Lead', 'order' => 1, 'type' => 'open'],
            ['name' => 'Contato', 'order' => 2, 'type' => 'open'],
            ['name' => 'Proposta', 'order' => 3, 'type' => 'open'],
            ['name' => 'Negociação', 'order' => 4, 'type' => 'open'],
            ['name' => 'Fechado/Ganho', 'order' => 5, 'type' => 'won'],
            ['name' => 'Fechado/Perdido', 'order' => 6, 'type' => 'lost'],
        ];

        foreach ($stages as $stage) {
            PipelineStage::firstOrCreate(['name' => $stage['name']], $stage);
        }
    }
}
