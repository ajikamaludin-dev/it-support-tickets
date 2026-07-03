<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Ticket;
use App\Models\TicketComment;
use App\Models\User;
use App\Services\JwtService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CommentTest extends TestCase
{
    use RefreshDatabase;

    private function authHeaders(string $token): array
    {
        return ['Authorization' => 'Bearer ' . $token];
    }

    public function test_user_can_add_comment_to_own_ticket(): void
    {
        $user = User::factory()->create();
        $token = app(JwtService::class)->generateToken($user);
        $ticket = Ticket::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->postJson("/api/tickets/{$ticket->id}/comments", [
                'comment' => 'This is a test comment',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.comment', 'This is a test comment');
        $this->assertDatabaseHas('ticket_comments', ['comment' => 'This is a test comment']);
    }

    public function test_cannot_add_empty_comment(): void
    {
        $user = User::factory()->create();
        $token = app(JwtService::class)->generateToken($user);
        $ticket = Ticket::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->postJson("/api/tickets/{$ticket->id}/comments", [
                'comment' => '',
            ]);

        $response->assertStatus(422);
    }

    public function test_can_list_comments(): void
    {
        $user = User::factory()->create();
        $token = app(JwtService::class)->generateToken($user);
        $ticket = Ticket::factory()->create(['user_id' => $user->id]);
        TicketComment::factory()->count(3)->create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
        ]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->getJson("/api/tickets/{$ticket->id}/comments");

        $response->assertStatus(200);
        $this->assertCount(3, $response->json('data'));
    }

    public function test_user_cannot_add_comment_to_others_ticket(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        $token = app(JwtService::class)->generateToken($user);
        $ticket = Ticket::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders($this->authHeaders($token))
            ->postJson("/api/tickets/{$ticket->id}/comments", [
                'comment' => 'Hacked comment',
            ]);

        $response->assertStatus(403);
    }
}
