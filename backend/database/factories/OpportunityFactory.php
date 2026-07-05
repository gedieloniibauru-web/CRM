<?php

namespace Database\Factories;

use App\Models\Client;
use App\Models\PipelineStage;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\Opportunity>
 */
class OpportunityFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'client_id' => Client::factory(),
            'stage_id' => PipelineStage::factory(),
            'owner_id' => User::factory(),
            'title' => fake()->catchPhrase(),
            'origin' => fake()->randomElement(['Site', 'Indicação', 'Cold call']),
            'estimated_value' => fake()->randomFloat(2, 500, 50000),
            'status' => 'open',
            'closed_at' => null,
        ];
    }
}
