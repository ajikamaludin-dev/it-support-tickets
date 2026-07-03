<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use App\Services\JwtService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(string $token): array
    {
        return ['Authorization' => 'Bearer ' . $token];
    }

    public function test_dashboard_returns_stats(): void
    {
        $user = User::factory()->create(['role' => 'agent']);
        $token = app(JwtService::class)->generateToken($user);

        Ticket::factory()->count(5)->create(['status' => 'open']);
        Ticket::factory()->count(3)->create(['status' => 'in_progress']);
        Ticket::factory()->count(2)->create(['status' => 'resolved', 'resolved_at' => now()]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/dashboard/stats');

        $response->assertStatus(200)
            ->assertJsonPath('data.total_tickets', 10)
            ->assertJsonPath('data.open_tickets', 5)
            ->assertJsonPath('data.in_progress_tickets', 3)
            ->assertJsonPath('data.resolved_today', 2);
    }

    public function test_dashboard_returns_recent_tickets(): void
    {
        $user = User::factory()->create(['role' => 'agent']);
        $token = app(JwtService::class)->generateToken($user);

        Ticket::factory()->count(5)->create();

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/dashboard/recent');

        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page', 'total']);
    }

    public function test_user_sees_only_own_stats(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $token = app(JwtService::class)->generateToken($user);

        Ticket::factory()->create(['user_id' => $user->id]);
        Ticket::factory()->count(5)->create();

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/dashboard/stats');

        $response->assertStatus(200);
        $this->assertEquals(1, $response->json('data.total_tickets'));
    }
}
