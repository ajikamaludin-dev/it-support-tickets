<?php

namespace Tests\Unit;

use App\Models\User;
use App\Services\JwtService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JwtServiceTest extends TestCase
{
    use RefreshDatabase;

    private JwtService $jwtService;

    protected function setUp(): void
    {
        parent::setUp();
        $this->jwtService = app(JwtService::class);
    }

    public function test_can_generate_token(): void
    {
        $user = User::factory()->create();

        $token = $this->jwtService->generateToken($user);

        $this->assertNotNull($token);
        $this->assertIsString($token);
    }

    public function test_can_decode_valid_token(): void
    {
        $user = User::factory()->create(['role' => 'agent']);

        $token = $this->jwtService->generateToken($user);
        $payload = $this->jwtService->decodeToken($token);

        $this->assertEquals($user->id, $payload->sub);
        $this->assertEquals('agent', $payload->role);
    }

    public function test_validate_token_returns_payload_for_valid_token(): void
    {
        $user = User::factory()->create();

        $token = $this->jwtService->generateToken($user);
        $payload = $this->jwtService->validateToken($token);

        $this->assertNotNull($payload);
        $this->assertEquals($user->id, $payload->sub);
    }

    public function test_validate_token_returns_null_for_invalid_token(): void
    {
        $result = $this->jwtService->validateToken('invalid.token.here');

        $this->assertNull($result);
    }

    public function test_validate_token_returns_null_for_expired_token(): void
    {
        $user = User::factory()->create();

        // Create token with -1 TTL
        $payload = [
            'sub' => $user->id,
            'iat' => time() - 3600,
            'exp' => time() - 1,
        ];

        $token = \Firebase\JWT\JWT::encode(
            $payload,
            config('jwt.secret'),
            config('jwt.algorithm')
        );

        $result = $this->jwtService->validateToken($token);

        $this->assertNull($result);
    }

    public function test_get_user_from_token_returns_user(): void
    {
        $user = User::factory()->create();

        $token = $this->jwtService->generateToken($user);
        $result = $this->jwtService->getUserFromToken($token);

        $this->assertNotNull($result);
        $this->assertEquals($user->id, $result->id);
    }

    public function test_get_user_from_token_returns_null_for_invalid(): void
    {
        $result = $this->jwtService->getUserFromToken('bad.token');

        $this->assertNull($result);
    }

    public function test_can_generate_refresh_token(): void
    {
        $user = User::factory()->create();

        $token = $this->jwtService->generateRefreshToken($user);

        $this->assertNotNull($token);
        $payload = $this->jwtService->decodeToken($token);
        $this->assertEquals('refresh', $payload->typ);
    }
}
