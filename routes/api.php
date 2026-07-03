<?php

use Illuminate\Support\Facades\Route;

// Auth
Route::prefix('auth')->group(function () {
    Route::post('/login', [App\Http\Controllers\Api\AuthController::class, 'login']);
    Route::post('/logout', [App\Http\Controllers\Api\AuthController::class, 'logout'])->middleware('jwt');
    Route::get('/me', [App\Http\Controllers\Api\AuthController::class, 'me'])->middleware('jwt');
});

// Protected API
Route::middleware('jwt')->group(function () {
    Route::apiResource('tickets', App\Http\Controllers\Api\TicketController::class);
    Route::get('tickets/{ticket}/comments', [App\Http\Controllers\Api\CommentController::class, 'index']);
    Route::post('tickets/{ticket}/comments', [App\Http\Controllers\Api\CommentController::class, 'store']);
    Route::apiResource('categories', App\Http\Controllers\Api\CategoryController::class);
    Route::apiResource('users', App\Http\Controllers\Api\UserController::class);
    Route::get('dashboard/stats', [App\Http\Controllers\Api\DashboardController::class, 'stats']);
    Route::get('dashboard/recent', [App\Http\Controllers\Api\DashboardController::class, 'recent']);
});
