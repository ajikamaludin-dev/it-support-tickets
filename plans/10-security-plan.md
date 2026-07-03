# 10. Security Plan

## Authentication

### Custom JWT Implementation

| Parameter | Value |
|-----------|-------|
| Algorithm | HS256 |
| Secret | 256-bit random (generated via `openssl rand -hex 32`) |
| Access token TTL | 15 minutes |
| Refresh token TTL | 7 days (stored in DB for revocation) |
| Payload claims | `sub` (user_id), `role`, `iat`, `exp` |

**Why custom JWT instead of Sanctum/Sanctum's SPA mode?**
- Sanctum's SPA mode relies on cookie-based sessions, which requires same-domain or CSRF handling
- A Bearer token approach is simpler for an API consumed by a same-origin SPA
- Custom implementation gives full control over token format, claims, and refresh flow
- We use `firebase/php-jwt` for crypto — we do NOT roll our own crypto

### Token Flow

```
1. POST /api/auth/login → returns access_token + refresh_token
2. Access token stored in Zustand + localStorage
3. Every API request includes `Authorization: Bearer <access_token>`
4. When access token expires (401 response), try refresh
5. POST /api/auth/refresh with refresh_token → new access_token
6. If refresh fails → redirect to login
```

## Authorization (Laravel Gates/Policies)

```php
// TicketPolicy
public function view(User $user, Ticket $ticket): bool
{
    return $user->role === 'agent' || $user->role === 'admin'
        || $ticket->user_id === $user->id;
}

public function update(User $user, Ticket $ticket): bool
{
    return $user->role === 'agent' || $user->role === 'admin'
        || $ticket->user_id === $user->id;
}

public function delete(User $user, Ticket $ticket): bool
{
    return $user->role === 'admin';
}
```

- Regular users can only edit their own tickets
- Agents can edit any ticket
- Admins can delete/restore tickets

## Input Validation

- Laravel Form Requests handle ALL input validation
- Validation rules are strict: exact enums, database existence checks, length limits
- Strip HTML tags from text inputs (decode + strip before persistence)
- Max lengths prevent DOS via large payloads

## Rate Limiting

```php
// In bootstrap/app.php
RateLimiter::for('api', fn (Request $request) => Limit::perMinute(60));
RateLimiter::for('login', fn (Request $request) => Limit::perMinute(5));
```

- API: 60 requests per minute general
- Login: 5 requests per minute (brute force prevention)
- Apply to all API routes via middleware

## CSRF Protection

**Not needed.** The SPA uses Bearer token authentication via Authorization header. No cookies are used for auth. CSRF only protects cookie-based auth.

## XSS Prevention

- React auto-escapes all JSX expressions by default (no dangerouslySetInnerHTML)
- Laravel Blade `{{ }}` auto-escapes output (only one view file)
- Content-Security-Policy header restricts script sources
- Input sanitization: strip/strip_tags on user text before storing

## SQL Injection Prevention

- Eloquent ORM uses parameterized queries for all operations
- No raw SQL queries or DB::raw() unless absolutely necessary
- Form Request `exists:table,column` rules are safe (Laravel parameterizes them)

## HTTP Security Headers

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

## JWT Best Practices

| Practice | Implementation |
|----------|---------------|
| Secret key | 256-bit random, stored in `.env`, never committed |
| Token expiry | 15 minutes access, 7 days refresh |
| Token rotation | Refresh token invalidated on use (new one issued) |
| Revocation | Refresh tokens stored in DB; can be revoked per-user |
| Algorithm | HS256 (not `none`, not a weak algorithm) |
| Payload | Minimal — only user_id, role, timestamps |

## Environment & Secrets

- `.env` never committed to git
- `APP_KEY`, `JWT_SECRET`, `DB_PASSWORD` in environment variables
- Production secrets managed via deployment secrets or vault
- `.env.example` has placeholder values for development
