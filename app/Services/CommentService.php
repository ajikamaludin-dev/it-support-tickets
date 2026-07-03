<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketComment;
use Illuminate\Database\Eloquent\Collection;

class CommentService
{
    public function list(Ticket $ticket): Collection
    {
        return $ticket->comments()
            ->with('user')
            ->orderBy('created_at', 'asc')
            ->get();
    }

    public function create(Ticket $ticket, array $data): TicketComment
    {
        $comment = $ticket->comments()->create([
            'user_id' => auth()->id(),
            'comment' => $data['comment'],
        ]);

        return $comment->load('user');
    }
}
