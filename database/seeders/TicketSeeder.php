<?php

namespace Database\Seeders;

use App\Models\Ticket;
use App\Models\User;
use App\Models\Category;
use Illuminate\Database\Seeder;

class TicketSeeder extends Seeder
{
    public function run(): void
    {
        $agents = User::where('role', 'agent')->pluck('id');
        $users = User::where('role', 'user')->pluck('id');
        $categories = Category::pluck('id');

        // Create some sample tickets
        Ticket::factory(10)->open()->create([
            'assigned_to' => fn () => $agents->random(),
            'category_id' => fn () => $categories->random(),
            'user_id' => fn () => $users->random(),
        ]);

        Ticket::factory(5)->highPriority()->create([
            'status' => 'in_progress',
            'assigned_to' => fn () => $agents->random(),
            'category_id' => fn () => $categories->random(),
            'user_id' => fn () => $users->random(),
        ]);

        Ticket::factory(8)->create([
            'status' => 'resolved',
            'resolved_at' => now()->subHours(rand(1, 48)),
            'assigned_to' => fn () => $agents->random(),
            'category_id' => fn () => $categories->random(),
            'user_id' => fn () => $users->random(),
        ]);

        Ticket::factory(3)->create([
            'status' => 'closed',
            'assigned_to' => fn () => $agents->random(),
            'category_id' => fn () => $categories->random(),
            'user_id' => fn () => $users->random(),
        ]);
    }
}
