<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Ticket;
use App\Models\User;
use App\Services\JwtService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TicketTest extends TestCase
{
    use RefreshDatabase;

    private function actingAsUser($role = 'user'): array
    {
        $user = User::factory()->create(['role' => $role]);
        $token = app(JwtService::class)->generateToken($user);
        return [$user, $token];
    }

    private function authHeaders(string $token): array
    {
        return ['Authorization' => 'Bearer ' . $token];
    }

    public function test_user_can_create_ticket(): void
    {
        [$user, $token] = $this->actingAsUser('user');
        $category = Category::factory()->create();

        $response = $this->withHeaders($this->authHeaders($token))
            ->postJson('/api/tickets', [
                'title' => 'Test ticket',
                'priority' => 'high',
                'category_id' => $category->id,
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.title', 'Test ticket');
        $this->assertDatabaseHas('tickets', ['title' => 'Test ticket']);
    }

    public function test_create_ticket_requires_title(): void
    {
        [$user, $token] = $this->actingAsUser();
        $category = Category::factory()->create();

        $response = $this->withHeaders($this->authHeaders($token))
            ->postJson('/api/tickets', [
                'priority' => 'high',
                'category_id' => $category->id,
            ]);

        $response->assertStatus(422);
    }

    public function test_user_can_list_tickets(): void
    {
        [$user, $token] = $this->actingAsUser();
        Ticket::factory()->count(5)->create(['user_id' => $user->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/tickets');

        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'current_page', 'last_page', 'total']);
    }

    public function test_user_sees_only_own_tickets(): void
    {
        [$user, $token] = $this->actingAsUser('user');
        $otherUser = User::factory()->create();

        Ticket::factory()->create(['user_id' => $user->id]);
        Ticket::factory()->count(5)->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/tickets');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
    }

    public function test_agent_sees_all_tickets(): void
    {
        [$agent, $token] = $this->actingAsUser('agent');
        Ticket::factory()->count(5)->create();

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/tickets');

        $response->assertStatus(200);
        $this->assertCount(5, $response->json('data'));
    }

    public function test_user_can_update_own_ticket(): void
    {
        [$user, $token] = $this->actingAsUser('user');
        $ticket = Ticket::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->putJson("/api/tickets/{$ticket->id}", [
                'title' => 'Updated title',
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('tickets', ['id' => $ticket->id, 'title' => 'Updated title']);
    }

    public function test_user_cannot_update_others_ticket(): void
    {
        [$user, $token] = $this->actingAsUser('user');
        $otherUser = User::factory()->create();
        $ticket = Ticket::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->putJson("/api/tickets/{$ticket->id}", [
                'title' => 'Hacked',
            ]);

        $response->assertStatus(403);
    }

    public function test_agent_can_update_any_ticket(): void
    {
        [$agent, $token] = $this->actingAsUser('agent');
        $otherUser = User::factory()->create();
        $ticket = Ticket::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->putJson("/api/tickets/{$ticket->id}", [
                'status' => 'in_progress',
            ]);

        $response->assertStatus(200);
    }

    public function test_only_admin_can_delete_ticket(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $admin = User::factory()->create(['role' => 'admin']);
        $userToken = app(JwtService::class)->generateToken($user);
        $adminToken = app(JwtService::class)->generateToken($admin);

        $ticket = Ticket::factory()->create(['user_id' => $user->id]);

        // user cannot delete
        $response = $this->withHeaders($this->authHeaders($userToken))
            ->deleteJson("/api/tickets/{$ticket->id}");
        $response->assertStatus(403);

        // admin can delete
        $response = $this->withHeaders($this->authHeaders($adminToken))
            ->deleteJson("/api/tickets/{$ticket->id}");
        $response->assertStatus(200);
        $this->assertSoftDeleted('tickets', ['id' => $ticket->id]);
    }

    public function test_can_filter_tickets_by_status(): void
    {
        [$user, $token] = $this->actingAsUser('agent');
        Ticket::factory()->count(3)->create(['status' => 'open']);
        Ticket::factory()->count(2)->create(['status' => 'closed']);

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/tickets?status=open');

        $response->assertStatus(200);
        $this->assertCount(3, $response->json('data'));
    }

    public function test_can_search_tickets(): void
    {
        [$user, $token] = $this->actingAsUser('agent');
        Ticket::factory()->create(['title' => 'Printer broken']);
        Ticket::factory()->create(['title' => 'Network issue']);
        Ticket::factory()->count(3)->create();

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson('/api/tickets?search=printer');

        $response->assertStatus(200);
        $this->assertCount(1, $response->json('data'));
    }
}
