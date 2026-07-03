# AGENTS.md — IT Support Ticket Dashboard

## Project Overview

Modern internal IT Support Ticket Dashboard. Company staff create, track, manage, and resolve support tickets. Laravel 13 + React SPA, single deployment repo.

## Stack

| Layer | Technology |
|-------|-----------|
| Backend | PHP 8.4+, Laravel 13, MariaDB |
| Frontend | React 19+, Vite, TailwindCSS v4, shadcn/ui (JavaScript) |
| Auth | Custom JWT (HS256, firebase/php-jwt) |
| State | Zustand (auth) + TanStack Query (server) + React Hook Form (forms) |
| Queue | Laravel Queue + Redis |
| Test | PHPUnit, Vitest, Playwright |
| Deploy | Docker Compose or bare metal VPS |

## Architecture

React SPA built via Vite into `public/build/`. Laravel serves as API (routes/api.php) + static host. All non-API routes serve SPA shell.

```
Browser → Nginx → /api/* → PHP-FPM → Laravel → MariaDB
               → /* → index.blade.php → React build assets
```

## Quick Reference

```bash
# Development
composer install
npm install
php artisan serve & npm run dev

# Production build
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan config:cache && php artisan route:cache && php artisan view:cache
php artisan migrate --force

# Testing
php artisan test        # Laravel
npm test                # React (Vitest)
```

## Development Rules

### Code Conventions
- TailwindCSS v4 only — no CSS modules, no styled-components
- Plain JavaScript (JSX) — no TypeScript
- shadcn/ui components in `resources/js/components/ui/`
- Service Layer pattern on backend (Controller → Service → Model)
- Laravel Form Requests for all API validation
- Custom JWT for auth — no Sanctum session cookies
- Backend string enums for statuses/priorities/roles (mapped via PHP backed enums)
- API response always wraps list data in `data` key, paginated results use Laravel `paginate()`

### Key Conventions
- No `dangerouslySetInnerHTML` in React
- No raw SQL queries in Laravel (Eloquent only)
- No commit of `.env` or secrets
- PHP enums for statuses, priorities, roles (backed by string)
- React components: named exports, one component per file
- Zustand for auth only; TanStack Query for all server data
- Tailwind arbitrary selectors `[class*="..."]` must avoid quote conflicts (use backticks or single-quote outer strings)

### Project Structure

```
app/
├── Enums/              → TicketStatus, TicketPriority, UserRole
├── Http/
│   ├── Controllers/Api/ → Auth, Ticket, Comment, Category, User, Dashboard
│   ├── Middleware/      → JwtMiddleware
│   └── Requests/       → LoginRequest, StoreTicketRequest, UpdateTicketRequest,
│                          StoreCommentRequest, StoreCategoryRequest, UpdateCategoryRequest,
│                          StoreUserRequest, UpdateUserRequest
├── Models/             → User, Ticket, TicketComment, Category
├── Policies/           → TicketPolicy
├── Providers/          → AppServiceProvider (Gate::policy)
└── Services/           → JwtService, TicketService, CommentService, DashboardService

database/
├── migrations/         → users, categories, tickets, ticket_comments
└── seeders/            → UserSeeder, CategorySeeder, TicketSeeder

resources/js/
├── components/
│   ├── ui/             → 16 shadcn components (button, card, badge, table, dialog, etc.)
│   ├── CommentForm.jsx, CommentList.jsx, DataTable.jsx
│   ├── Layout.jsx, SearchInput.jsx, TicketBadge.jsx, TicketForm.jsx
├── pages/              → Login, Dashboard, Tickets, TicketDetail, Categories, Users
├── hooks/              → useAuth, useTickets, useDashboard, useDebounce
├── services/           → api, auth, tickets, comments, dashboard
├── lib/utils.js        → cn() helper
└── store/auth.js       → Zustand auth store
```

## Roadmap — Current Progress

Phases 1–4 completed. Phase 5-7 remaining.

### Phase 1: Project Setup ✅
- [x] Scaffold Laravel 13 + Vite + React (JavaScript)
- [x] Install all dependencies (PHP + JS)
- [x] Configure shadcn/ui manually (CLI incompatible with JS-only project)
- [x] TailwindCSS v4 + custom theme with CSS variables
- [x] Create SPA shell (`index.blade.php`)
- [x] Database migrations (users, categories, tickets, ticket_comments)
- [x] Seeders (admin/agent/user accounts, 6 categories, 26 sample tickets)
- [x] Docker + docker-compose setup
- [x] GitHub Actions CI pipeline

### Phase 2: Authentication ✅
- [x] JWT Service (encode/decode/validate HS256)
- [x] AuthController (login/logout/me)
- [x] JwtMiddleware (Bearer token → user)
- [x] React Login page with form validation
- [x] Zustand auth store (token persistence, auto-logout on 401)
- [x] API fetch wrapper (auto-attach token, redirect on 401)
- [x] Route guards (ProtectedRoute redirects to /login)

### Phase 3: Ticket CRUD ✅
- [x] Ticket API (CRUD + search/filter/sort/paginate)
- [x] Comment API (list + create)
- [x] Category CRUD API (admin only)
- [x] User CRUD API (admin only)
- [x] Dashboard stats API (scoped to user role)
- [x] Laravel authorization policies (TicketPolicy)
- [x] React DataTable with TanStack Table
- [x] Ticket list with search, status/priority filters, pagination
- [x] Ticket detail with status/priority/assign controls (agents)
- [x] Create/Edit ticket dialog (with assign dropdown for agents)
- [x] Comments thread + add comment form
- [x] Row click → detail navigation

### Phase 4: Dashboard ✅
- [x] KPI stat cards (total, open, in-progress, high-priority, resolved-today)
- [x] Recent tickets table widget (5 latest)
- [x] Auto-refresh every 30 seconds
- [x] Loading skeletons
- [x] Role-scoped stats (user sees own tickets only)

### Phase 5: Polish & UX ✅
- [x] Responsive mobile layout (Sheet nav + responsive table)
- [x] Loading skeletons + empty states
- [x] Toast notifications (sonner configured)
- [x] Error boundaries + 404 page
- [x] Dark mode toggle (system preference + manual toggle)
- [x] Page titles (document.title per page)
- [x] ErrorBoundary component wrapping app + routes

### Phase 6: Testing ✅
- [x] Laravel feature tests — 35 tests (Auth, Ticket, Comment, Dashboard)
- [x] JwtService unit tests — 8 tests (token gen, decode, validate, expiry, refresh)
- [x] React component + hook tests — 11 tests (Vitest, TicketBadge, useDebounce, cn util)
- [x] E2E tests scaffolded (Playwright: auth + tickets spec)

### Phase 7: Deployment (~1 day)
- [ ] SSL configuration
- [ ] Supervisor queue config
- [ ] Production nginx config
- [ ] README with setup guide
- [ ] Final Docker verification

**Total estimate: 12-14 days (single developer) — 6 phases done, ~1 day remaining**

## Plans Index

| # | File | Description |
|---|------|-------------|
| 1 | `plans/01-product-understanding.md` | Business goals, user flow, roles |
| 2 | `plans/02-functional-breakdown.md` | Feature modules breakdown |
| 3 | `plans/03-system-architecture.md` | Architecture decision, diagram, data flow |
| 4 | `plans/04-laravel-structure.md` | Full Laravel folder structure |
| 5 | `plans/05-react-structure.md` | React file tree, page/component details |
| 6 | `plans/06-database-design.md` | ERD, schema DDL, indexes, enums |
| 7 | `plans/07-api-design.md` | Complete REST API reference |
| 8 | `plans/08-ui-ux-planning.md` | Layout, shadcn components, responsive |
| 9 | `plans/09-state-management.md` | Zustand + TanStack Query + React Hook Form |
| 10 | `plans/10-security-plan.md` | JWT auth, authorization, validation, CSP |
| 11 | `plans/11-performance-strategy.md` | Indexing, caching, bundle optimization |
| 12 | `plans/12-testing-strategy.md` | PHPUnit, Vitest, Playwright test plan |
| 13 | `plans/13-deployment-plan.md` | Build process, nginx, Docker, SSL, backup |
| 14 | `plans/14-cicd-pipeline.md` | GitHub Actions pipeline stages |
| 15 | `plans/15-development-roadmap.md` | Phased implementation plan with tasks |
| 16 | `plans/16-risk-analysis.md` | Technical risks and mitigations |
| 17 | `plans/17-future-scalability.md` | Multi-tenant, AI, SLA, notifications |

## Decision Log

| Decision | Choice | Alternative | Rationale |
|----------|--------|-------------|-----------|
| SPA approach | Decoupled React (no Inertia) | Inertia | API purity, testability, future third-party API access |
| Auth | Custom JWT | Sanctum SPA | Bearer token simpler for same-origin SPA, full control |
| State | Zustand + TanStack Query | Redux | Minimal boilerplate, server state handled by dedicated library |
| Styling | Tailwind v4 | CSS modules, styled-components | Consistent design system, shadcn compatibility |
| Charts (future) | Recharts | Chart.js, D3 | shadcn/chart integration, React-native |
| shadcn setup | Manual components | CLI | CLI requires tsconfig; JS-only project needs manual setup |
| Base Controller | Added AuthorizesRequests trait | Per-controller trait | Required for `$this->authorize()` in all API controllers |
| JS packages | fetch() over axios | Axios | Avoid extra dependency; fetch wrapper handles token + 401 |
| admin CRUD | Role check in FormRequest::authorize() | Middleware | Cleaner — validation and authorization in one place |
| Dark mode | useTheme hook (localStorage + system pref) | Context/Redux | Minimal code, no extra dependencies |
| ErrorBoundary | Class component | react-error-boundary npm | Avoid extra dependency for simple use case |
| Base Controller | Added AuthorizesRequests trait | Per-controller trait | Required for `$this->authorize()` in all API controllers |
| JS packages | fetch() over axios | Axios | Avoid extra dependency; fetch wrapper handles token + 401 |
| admin CRUD | Role check in FormRequest::authorize() | Middleware | Cleaner — validation and authorization in one place |

## Important Links

- [shadcn/ui docs](https://ui.shadcn.com/docs)
- [Laravel 13 docs](https://laravel.com/docs/13.x)
- [TanStack Query docs](https://tanstack.com/query/latest)
- [Zustand docs](https://zustand.docs.pmnd.rs/)
