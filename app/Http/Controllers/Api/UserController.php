<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;

class UserController extends Controller
{
    public function index()
    {
        $role = request('role');

        $query = User::select('id', 'name', 'email', 'role', 'avatar_url', 'is_active', 'created_at');

        if ($role) {
            $query->where('role', $role);
        }

        return response()->json([
            'data' => $query->orderBy('name')->get(),
        ]);
    }

    public function store(StoreUserRequest $request)
    {
        $data = $request->validated();
        $data['password'] = bcrypt($data['password']);

        $user = User::create($data);

        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'role', 'is_active']),
            'message' => 'User created',
        ], 201);
    }

    public function show(User $user)
    {
        return response()->json([
            'data' => $user->only(['id', 'name', 'email', 'role', 'avatar_url', 'is_active', 'created_at']),
        ]);
    }

    public function update(UpdateUserRequest $request, User $user)
    {
        $data = $request->validated();

        if (!empty($data['password'])) {
            $data['password'] = bcrypt($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return response()->json([
            'data' => $user->fresh()->only(['id', 'name', 'email', 'role', 'is_active']),
            'message' => 'User updated',
        ]);
    }

    public function destroy(User $user)
    {
        if ($user->tickets()->exists() || $user->assignedTickets()->exists()) {
            return response()->json(['message' => 'Cannot delete user with tickets'], 409);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted']);
    }
}
