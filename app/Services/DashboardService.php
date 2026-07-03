<?php

namespace App\Services;

use App\Models\Ticket;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Cache;

class DashboardService
{
    public function stats(): array
    {
        $userId = auth()->id();
        $isAgent = auth()->user()?->role !== 'user';

        return Cache::remember('dashboard.stats.' . $userId, 30, function () use ($userId, $isAgent) {
            $query = Ticket::query();

            if (!$isAgent) {
                $query->where('user_id', $userId);
            }

            $total = (clone $query)->count();
            $open = (clone $query)->where('status', 'open')->count();
            $inProgress = (clone $query)->where('status', 'in_progress')->count();
            $highPriority = (clone $query)->where(function ($q) {
                $q->where('priority', 'high')->orWhere('priority', 'critical');
            })->count();
            $resolvedToday = (clone $query)->where('status', 'resolved')
                ->whereDate('resolved_at', today())
                ->count();

            return [
                'total_tickets' => $total,
                'open_tickets' => $open,
                'in_progress_tickets' => $inProgress,
                'high_priority_tickets' => $highPriority,
                'resolved_today' => $resolvedToday,
            ];
        });
    }

    public function recentTickets(int $limit = 5): LengthAwarePaginator
    {
        $query = Ticket::with(['category', 'user', 'assignedTo'])
            ->withCount('comments');

        if (auth()->user()?->role === 'user') {
            $query->where('user_id', auth()->id());
        }

        return $query->orderBy('created_at', 'desc')
            ->paginate($limit);
    }
}
