<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TicketFactory extends Factory
{
    protected $model = Ticket::class;

    public function definition(): array
    {
        return [
            'title' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'status' => fake()->randomElement(['open', 'in_progress', 'resolved', 'closed']),
            'priority' => fake()->randomElement(['low', 'medium', 'high', 'critical']),
            'category_id' => Category::factory(),
            'user_id' => User::factory(),
            'assigned_to' => null,
        ];
    }

    public function open(): static
    {
        return $this->state(fn (array $attrs) => ['status' => 'open']);
    }

    public function highPriority(): static
    {
        return $this->state(fn (array $attrs) => ['priority' => 'high']);
    }
}
