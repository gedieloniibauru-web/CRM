<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<\App\Models\PipelineStage>
 */
class PipelineStageFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->words(2, true),
            'order' => fake()->numberBetween(1, 10),
            'type' => 'open',
        ];
    }

    public function won(): static
    {
        return $this->state(fn () => ['type' => 'won']);
    }

    public function lost(): static
    {
        return $this->state(fn () => ['type' => 'lost']);
    }
}
