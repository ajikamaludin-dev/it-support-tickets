# IT Support Ticket Dashboard

Modern internal IT Support Ticket Dashboard for company staff to create, track, manage, and resolve support tickets. Built with Laravel + React SPA in a single deployment.

## Features

### Ticket Management
- **Full CRUD** — Create, read, update, soft-delete tickets
- **Status workflow** — Open → In Progress → Resolved → Closed
- **Priority levels** — Low, Medium, High, Critical (color-coded)
- **Assignment** — Assign tickets to agents directly
- **Comments** — Threaded comments per ticket with author avatars
- **Search & filters** — Search by title/description, filter by status/priority
- **Sort & paginate** — Server-side sorting and pagination
- **Role scoping** — Regular users see own tickets; agents see all

### Dashboard
- **KPI cards** — Total, Open, In Progress, High Priority counts
- **Recent tickets** — Latest 5 tickets table with click-to-detail
- **Auto-refresh** — Stats update every 30 seconds
- **Role-aware** — Users see their own stats; agents see global stats

### User & Category Management (Admin)
- **Users CRUD** — Create/edit/delete users with role assignment
- **Categories CRUD** — Manage ticket categories with color coding

### User Experience
- **Dark mode** — System preference detection + manual toggle
- **Responsive** — Mobile sidebar via Sheet, adaptive tables
- **Toast notifications** — Success/error feedback on all actions
- **Error boundaries** — Graceful error handling per route
- **404 page** — Custom not-found page
- **Loading skeletons** — Placeholder UI during data fetch
- **Page titles** — Dynamic `document.title` per view

### Security
- **JWT auth** — HS256 signed tokens, 15-min access + 7-day refresh
- **Role-based access** — User / Agent / Admin with policies
- **Input validation** — Laravel Form Requests on all endpoints
- **Rate limiting** — 60 req/min API, 5 req/min login

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | PHP 8.4+, Laravel 13, MariaDB |
| **Frontend** | React 19, Vite 8, TailwindCSS v4, shadcn/ui |
| **Auth** | Custom JWT (HS256, firebase/php-jwt) |
| **State** | Zustand (auth) + TanStack Query (server) |
| **Queue** | Laravel Queue + Redis (optional) |
| **Testing** | PHPUnit (35 tests), Vitest (11 tests), Playwright |

## Architecture

```
Browser → Nginx → /api/* → PHP-FPM → Laravel → MariaDB
               → /* → index.blade.php → React build assets
```

React SPA is built into `public/build/` via Vite. Laravel serves as both API server and static asset host. Single repo, single build, single deploy.

## Project Structure

```
app/
├── Enums/                 # TicketStatus, TicketPriority, UserRole
├── Http/
│   ├── Controllers/Api/   # Auth, Ticket, Comment, Category, User, Dashboard
│   ├── Middleware/         # JwtMiddleware
│   └── Requests/          # 7 Form Requests for validation
├── Models/                # User, Ticket, TicketComment, Category
├── Policies/              # TicketPolicy
├── Providers/             # AppServiceProvider
└── Services/              # JwtService, TicketService, CommentService, DashboardService

resources/js/
├── components/
│   ├── ui/                # 16 shadcn components (JSX)
│   └── Layout, DataTable, TicketForm, CommentList, etc.
├── pages/                 # Login, Dashboard, Tickets, TicketDetail, Categories, Users
├── hooks/                 # useAuth, useTickets, useDashboard, useDebounce, useTheme
├── services/              # api, auth, tickets, comments, dashboard
├── store/                 # auth (Zustand)
├── lib/                   # cn() utility
└── tests/                 # Vitest tests
```

## Quick Start

### Prerequisites
- PHP 8.4+
- Composer
- Node.js 22+
- MariaDB 11+ (or SQLite for local dev)

### Local Development

```bash
# 1. Clone & install
git clone <repo-url> tickets
cd tickets
composer install
npm install

# 2. Environment
cp .env.example .env
php artisan key:generate

# 3. Database (SQLite — no setup needed)
# Or configure MariaDB in .env:
# DB_CONNECTION=mariadb
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=tickets
# DB_USERNAME=tickets_user
# DB_PASSWORD=secret

# 4. Migrate & seed
php artisan migrate --seed

# 5. JWT secret
# Add to .env: JWT_SECRET=<64-char hex>
# Generate with: php -r "echo bin2hex(random_bytes(32));"

# 6. Start dev servers
php artisan serve & npm run dev
```

Open `http://localhost:8000` and log in with one of the seeded accounts:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | password | Admin |
| agent@example.com | password | Agent |
| user@example.com | password | User |

### Testing

```bash
# Laravel tests (35 tests)
php artisan test

# Frontend tests (11 tests)
npm test

# E2E tests
npm run test:e2e
```

## Deployment

### Production Build

```bash
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan migrate --force
```

### Option 1: Bare Metal VPS

Requirements: Ubuntu 24.04, Nginx, PHP 8.4-FPM, MariaDB, Redis, Supervisor

1. Clone repo to `/var/www/tickets`
2. Run production build steps above
3. Configure Nginx (see `docker/nginx.conf` for reference)
4. Set up Supervisor for queue worker:
```
[program:tickets-queue]
command=php /var/www/tickets/artisan queue:work --sleep=3 --tries=3
user=www-data
numprocs=2
autostart=true
autorestart=true
```
5. Set up cron for scheduler: `* * * * * cd /var/www/tickets && php artisan schedule:run`
6. Obtain SSL via Certbot

### Option 2: Docker

```bash
# Build & start
docker compose build
docker compose up -d

# Run migrations
docker compose exec app php artisan migrate --force

# Seed database
docker compose exec app php artisan db:seed --force
```

Services: `app` (PHP-FPM), `nginx`, `mariadb`, `redis`, `queue`, `scheduler`

## API Overview

All endpoints prefixed with `/api/`. Protected routes require `Authorization: Bearer <token>`.

### Auth
| Method | Route | Auth |
|--------|-------|------|
| POST | `/api/auth/login` | No |
| POST | `/api/auth/logout` | Yes |
| GET | `/api/auth/me` | Yes |

### Tickets
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/tickets` | List (search, filter, sort, paginate) |
| POST | `/api/tickets` | Create |
| GET | `/api/tickets/{id}` | Show |
| PUT | `/api/tickets/{id}` | Update |
| DELETE | `/api/tickets/{id}` | Delete (admin only) |

### Comments
| Method | Route |
|--------|-------|
| GET | `/api/tickets/{id}/comments` |
| POST | `/api/tickets/{id}/comments` |

### Admin
| Method | Route | Description |
|--------|-------|-------------|
| GET/POST/PUT/DELETE | `/api/categories/*` | Category CRUD |
| GET/POST/PUT/DELETE | `/api/users/*` | User CRUD |

### Dashboard
| Method | Route |
|--------|-------|
| GET | `/api/dashboard/stats` |
| GET | `/api/dashboard/recent` |

Full API reference in [`plans/07-api-design.md`](plans/07-api-design.md).

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `APP_NAME` | IT Support Dashboard | Application name |
| `APP_ENV` | local | Environment (`production` for deploy) |
| `APP_DEBUG` | true | Debug mode (`false` in production) |
| `APP_URL` | http://localhost | Application URL |
| `DB_CONNECTION` | sqlite | Database driver (`mariadb` for production) |
| `DB_HOST/DATABASE/USERNAME/PASSWORD` | — | Database credentials |
| `JWT_SECRET` | — | 64-char hex key for token signing |
| `JWT_TTL` | 900 | Access token TTL (seconds) |
| `JWT_REFRESH_TTL` | 604800 | Refresh token TTL (seconds) |
| `QUEUE_CONNECTION` | database | Queue driver (`redis` recommended for production) |

## Development Notes

### shadcn/ui Setup
This project uses manual shadcn components (JSX) because the shadcn CLI requires TypeScript. Components are in `resources/js/components/ui/`. No CSS modules or styled-components — TailwindCSS v4 only.

### Tailwind CSS v4 Quirks
Arbitrary selectors like `[class*="..."]` require careful quoting inside JSX. Use single quotes for the inner value when the outer string uses double quotes, or use backticks for template literals.

### Code Conventions
- Controllers are thin (validation → service → response)
- All API validation in Form Request classes
- React components use named exports, one file per component
- Zustand for auth only; TanStack Query for all server data
- No raw SQL — Eloquent ORM only

## License

MIT
