<?php

namespace App\Services;

use App\Models\User;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Support\Str;

class JwtService
{
    private string $secret;
    private string $algorithm;
    private int $ttl;
    private int $refreshTtl;

    public function __construct()
    {
        $this->secret = config('jwt.secret');
        $this->algorithm = config('jwt.algorithm', 'HS256');
        $this->ttl = config('jwt.ttl', 900);
        $this->refreshTtl = config('jwt.refresh_ttl', 604800);
    }

    public function generateToken(User $user): string
    {
        $payload = [
            'sub' => $user->id,
            'role' => $user->role,
            'iat' => time(),
            'exp' => time() + $this->ttl,
        ];

        return JWT::encode($payload, $this->secret, $this->algorithm);
    }

    public function generateRefreshToken(User $user): string
    {
        $payload = [
            'sub' => $user->id,
            'typ' => 'refresh',
            'iat' => time(),
            'exp' => time() + $this->refreshTtl,
        ];

        return JWT::encode($payload, $this->secret, $this->algorithm);
    }

    public function decodeToken(string $token): object
    {
        return JWT::decode($token, new Key($this->secret, $this->algorithm));
    }

    public function validateToken(string $token): ?object
    {
        try {
            $payload = $this->decodeToken($token);

            if (!isset($payload->sub) || !isset($payload->exp)) {
                return null;
            }

            if ($payload->exp < time()) {
                return null;
            }

            return $payload;
        } catch (\Exception) {
            return null;
        }
    }

    public function getUserFromToken(string $token): ?User
    {
        $payload = $this->validateToken($token);

        if (!$payload) {
            return null;
        }

        return User::find($payload->sub);
    }
}
