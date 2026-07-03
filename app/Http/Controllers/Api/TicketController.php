<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Models\Ticket;
use App\Services\TicketService;

class TicketController extends Controller
{
    public function __construct(
        private TicketService $ticketService,
    ) {}

    public function index()
    {
        $tickets = $this->ticketService->list(request()->all());

        return response()->json($tickets);
    }

    public function store(StoreTicketRequest $request)
    {
        $ticket = $this->ticketService->create($request->validated());

        return response()->json([
            'data' => $ticket,
            'message' => 'Ticket created successfully',
        ], 201);
    }

    public function show(int $id)
    {
        $ticket = $this->ticketService->find($id);

        $this->authorize('view', $ticket);

        return response()->json([
            'data' => $ticket,
        ]);
    }

    public function update(UpdateTicketRequest $request, Ticket $ticket)
    {
        $this->authorize('update', $ticket);

        $ticket = $this->ticketService->update($ticket, $request->validated());

        return response()->json([
            'data' => $ticket,
            'message' => 'Ticket updated successfully',
        ]);
    }

    public function destroy(Ticket $ticket)
    {
        $this->authorize('delete', $ticket);

        $this->ticketService->delete($ticket);

        return response()->json([
            'message' => 'Ticket deleted successfully',
        ]);
    }
}
