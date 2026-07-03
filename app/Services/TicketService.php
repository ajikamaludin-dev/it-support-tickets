<?php

namespace App\Services;

use App\Models\Ticket;
use Illuminate\Pagination\LengthAwarePaginator;

class TicketService
{
    public function list(array $filters): LengthAwarePaginator
    {
        $query = Ticket::with(['category', 'user', 'assignedTo'])
            ->withCount('comments');

        if (auth()->user()?->role === 'user') {
            $query->where('user_id', auth()->id());
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['priority'])) {
            $query->where('priority', $filters['priority']);
        }

        if (!empty($filters['category_id'])) {
            $query->where('category_id', $filters['category_id']);
        }

        if (!empty($filters['assigned_to'])) {
            $query->where('assigned_to', $filters['assigned_to']);
        }

        $sortBy = $filters['sort_by'] ?? 'created_at';
        $sortDir = $filters['sort_dir'] ?? 'desc';
        $perPage = min((int) ($filters['per_page'] ?? 15), 50);

        $query->orderBy($sortBy, $sortDir);

        return $query->paginate($perPage);
    }

    public function create(array $data): Ticket
    {
        $data['user_id'] = auth()->id();

        $ticket = Ticket::create($data);

        return $ticket->load(['category', 'user', 'assignedTo']);
    }

    public function update(Ticket $ticket, array $data): Ticket
    {
        if (isset($data['status']) && $data['status'] === 'resolved' && $ticket->status !== 'resolved') {
            $data['resolved_at'] = now();
        }

        $ticket->update($data);

        return $ticket->load(['category', 'user', 'assignedTo']);
    }

    public function delete(Ticket $ticket): void
    {
        $ticket->delete();
    }

    public function find(int $id): ?Ticket
    {
        return Ticket::with(['category', 'user', 'assignedTo'])
            ->withCount('comments')
            ->findOrFail($id);
    }
}
