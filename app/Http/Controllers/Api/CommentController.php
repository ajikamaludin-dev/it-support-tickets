<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Models\Ticket;
use App\Services\CommentService;

class CommentController extends Controller
{
    public function __construct(
        private CommentService $commentService,
    ) {}

    public function index(Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $comments = $this->commentService->list($ticket);

        return response()->json([
            'data' => $comments,
        ]);
    }

    public function store(StoreCommentRequest $request, Ticket $ticket)
    {
        $this->authorize('view', $ticket);

        $comment = $this->commentService->create($ticket, $request->validated());

        return response()->json([
            'data' => $comment,
            'message' => 'Comment added successfully',
        ], 201);
    }
}
