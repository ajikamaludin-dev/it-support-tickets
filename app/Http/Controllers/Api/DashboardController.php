<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;

class DashboardController extends Controller
{
    public function __construct(
        private DashboardService $dashboardService,
    ) {}

    public function stats()
    {
        return response()->json([
            'data' => $this->dashboardService->stats(),
        ]);
    }

    public function recent()
    {
        $tickets = $this->dashboardService->recentTickets();

        return response()->json($tickets);
    }
}
