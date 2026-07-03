# 3. System Architecture

## Architecture Decision: Laravel SPA (Decoupled)

**Chosen approach:** React SPA via Vite, with Laravel acting as both API server and static asset host. The React app is built into `public/build/` and served by Laravel. No separate frontend server. No Inertia — full REST separation keeps the API independently testable and the frontend decoupled.

**Why not Inertia?** Inertia couples frontend routing to Laravel backend, violates REST purity, and makes it harder to later swap the frontend or expose the API to third parties. A decoupled SPA is cleaner for a dashboard that will grow.

**Why not separate deployments?** The requirements mandate single deployment (one repo, one CI/CD, one artifact). Serving the SPA from Laravel achieves this while maintaining clean separation of concerns.

## Integration Mechanism

| Environment | How It Works |
|-------------|-------------|
| **Development** | Vite dev server on port 5173 proxies `/api/*` requests to Laravel on port 8000. HMR works natively. |
| **Production** | `vite build` outputs to `public/build/`. Laravel serves these as static assets. All non-API, non-asset routes serve `index.html` (SPA fallback). |

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                     Browser                                  │
└────────────────────────┬─────────────────────────────────────┘
                         │
              ┌──────────┴──────────┐
              │                     │
         /api/*                /* (non-asset)
              │                     │
              ▼                     ▼
┌─────────────────────┐  ┌─────────────────────────────┐
│    PHP-FPM          │  │    Nginx try_files           │
│    Laravel App      │  │    -> public/build/assets/*  │
│                     │  │    -> index.php (SPA catch)  │
│  routes/api.php     │  └──────────┬──────────────────┘
│  routes/web.php     │             │
│  Services/*         │             ▼
│  JWT Auth           │  ┌─────────────────────────────┐
│  Form Requests      │  │  resources/views/index.blade │
└────────┬────────────┘  │  (loads React build assets)  │
         │               └─────────────────────────────┘
         ▼
┌─────────────────────┐
│     MariaDB         │
│  - users            │
│  - tickets          │
│  - ticket_comments  │
│  - categories       │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Redis (queue)      │
│  php artisan        │
│  queue:work         │
└─────────────────────┘
```

## Data Flow

```
1. User visits https://tickets.example.com
2. Nginx serves index.php (Laravel entry)
3. Laravel route / returns index.blade.php (SPA shell)
4. Browser loads React bundle from public/build/
5. React app renders, checks localStorage for JWT
6. If no token → show Login page
7. User logs in → POST /api/auth/login → returns JWT
8. All subsequent API calls include Authorization: Bearer <token>
9. React Query manages caching, refetching, mutations
```

## Key Architectural Properties

- **Single deployment artifact** — one repo, one build, one deploy
- **Clean API separation** — the API can be consumed by any client
- **No CSRF** — Bearer token auth means no cookie-based CSRF
- **Cache-friendly** — built assets have content hashes, immutable cache
- **Queue-ready** — Laravel queue for async tasks (notifications, logging)
