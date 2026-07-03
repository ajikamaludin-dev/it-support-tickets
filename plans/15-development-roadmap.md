# 15. Development Roadmap

## Phase Overview

| Phase | Name | Duration | Status |
|-------|------|----------|--------|
| 1 | Project Setup | 2 days | ✅ Done |
| 2 | Authentication | 2 days | ✅ Done |
| 3 | Ticket CRUD | 3 days | ✅ Done |
| 4 | Dashboard | 1 day | ✅ Done |
| 5 | Polish & UX | 1 day | ⏳ Pending |
| 6 | Testing | 2 days | ⏳ Pending |
| 7 | Deployment & Docs | 1 day | ⏳ Pending |

**Actual progress: 4/7 phases complete**

---

## Phase 1: Project Setup (2 days) ✅

### Completed
- Laravel 13.18.1 installed with all dependencies
- Vite + React (JavaScript) + Tailwind v4 configured
- 16 shadcn/ui components created manually (JSX)
- Custom CSS theme with CSS variables + dark mode
- SPA shell (`index.blade.php`) + SPA fallback route
- 5 database migrations (users, categories, tickets, ticket_comments, personal_access_tokens)
- 3 seeders (UserSeeder: 18 users, CategorySeeder: 6 categories, TicketSeeder: 26 tickets)
- Eloquent models with relationships + casts
- Dockerfile + docker-compose.yml + nginx config
- GitHub Actions CI pipeline
- `.env.example` updated

### Notes
- shadcn CLI cannot be used in JS-only project (requires tsconfig)
- All components written manually as `.jsx` files
- `laravel-vite-plugin` used for proper manifest generation
- Tailwind `[class*="..."]` selectors need careful quoting (single quotes inside double-quoted strings)

### Files Created
- Full project scaffold
- `app/Enums/TicketStatus.php`, `TicketPriority.php`, `UserRole.php`
- `app/Models/User.php`, `Category.php`, `Ticket.php`, `TicketComment.php`
- `database/migrations/` — 5 migration files
- `database/seeders/` — 4 seeder files
- `database/factories/` — 3 factory files
- `docker/nginx.conf`, `Dockerfile`, `docker-compose.yml`
- `.github/workflows/ci.yml`
- `config/jwt.php`, `config/cors.php`
- `components.json`
- `resources/js/index.css` (shadcn theme)
- `resources/js/components/ui/` — 16 shadcn components
- `resources/js/main.jsx`, `App.jsx`, `Layout.jsx`
- `resources/js/lib/utils.js`

---

## Phase 2: Authentication (2 days) ✅

### Completed
- Custom JWT Service (HS256 encode/decode/validate/refresh)
- JwtMiddleware (extracts Bearer token, validates, sets auth user)
- AuthController (login/logout/me)
- LoginRequest (email + password validation)
- JWT middleware registered in `bootstrap/app.php`
- API routes: `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- Zustand auth store (persist token to localStorage, login/logout/loadUser)
- API fetch wrapper (auto-attach Authorization header, redirect on 401)
- React Login page with form + error handling
- Route guards: ProtectedRoute (redirect to /login), PublicRoute (redirect to /)
- Layout with UserMenu (avatar, dropdown, logout)

### Verification
- `POST /api/auth/login` returns JWT + user ✅
- `GET /api/auth/me` returns user data with valid token ✅
- No token → 401 `Authentication required` ✅
- Invalid token → 401 `Invalid or expired token` ✅

### Files Created
- `app/Services/JwtService.php`
- `app/Http/Middleware/JwtMiddleware.php`
- `app/Http/Requests/LoginRequest.php`
- `app/Http/Controllers/Api/AuthController.php`
- `resources/js/store/auth.js`
- `resources/js/services/api.js`, `auth.js`
- `resources/js/pages/Login.jsx`
- `resources/js/pages/Dashboard.jsx` (placeholder)
- `resources/js/pages/Tickets.jsx` (placeholder)
- `resources/js/pages/TicketDetail.jsx` (placeholder)

---

## Phase 3: Ticket CRUD (3 days) ✅

### Completed
- TicketService (CRUD + search/filter/sort/paginate)
- CommentService (list + create)
- DashboardService (KPI stats with caching)
- TicketController, CommentController, CategoryController, UserController, DashboardController
- Form Requests: StoreTicketRequest, UpdateTicketRequest, StoreCommentRequest, StoreCategoryRequest, UpdateCategoryRequest, StoreUserRequest, UpdateUserRequest
- TicketPolicy (user → own tickets, agent → all, admin → delete)
- Register policy in AppServiceProvider
- AuthorizesRequests trait added to base Controller
- API routes: full CRUD for tickets, comments, categories, users
- React DataTable with TanStack Table (manual pagination)
- Ticket list with search, status/priority filters, pagination
- Ticket detail with status/priority/assign dropdowns (agents)
- Create/Edit ticket dialog (with assigned_to dropdown for agents)
- Comment thread + add comment form
- Row click → detail navigation
- Edit button per row (agent/admin)
- Category CRUD page (admin only)
- User CRUD page (admin only)
- AlertDialog component for delete confirmations
- Admin sidebar items (Categories, Users) visible only to admin role

### Verification
- `GET /api/tickets` — paginated, filtered, sorted ✅
- `POST /api/tickets` — create with validation ✅
- `GET /api/tickets/{id}` — single ticket with relations ✅
- `PUT /api/tickets/{id}` — update with role check ✅
- `DELETE /api/tickets/{id}` — admin only ✅
- `GET /api/tickets/{id}/comments` — comment list ✅
- `POST /api/tickets/{id}/comments` — add comment ✅
- `GET /api/categories` — category list ✅
- `POST /api/categories` — admin only ✅
- `GET/POST/PUT/DELETE /api/users` — admin only ✅
- Authorized users blocked from unauthorized actions ✅
- `AuthorizesRequests` trait required — base Controller lacked it in Laravel 13 ✅

### Files Created
- `app/Http/Requests/StoreTicketRequest.php`, `UpdateTicketRequest.php`, `StoreCommentRequest.php`
- `app/Http/Requests/StoreCategoryRequest.php`, `UpdateCategoryRequest.php`
- `app/Http/Requests/StoreUserRequest.php`, `UpdateUserRequest.php`
- `app/Policies/TicketPolicy.php`
- `app/Services/TicketService.php`, `CommentService.php`, `DashboardService.php`
- `app/Http/Controllers/Api/TicketController.php`, `CommentController.php`, `CategoryController.php`, `UserController.php`, `DashboardController.php`
- `resources/js/components/DataTable.jsx`, `TicketBadge.jsx`, `TicketForm.jsx`, `SearchInput.jsx`
- `resources/js/components/CommentList.jsx`, `CommentForm.jsx`
- `resources/js/components/ui/alert-dialog.jsx`
- `resources/js/services/tickets.js`, `comments.js`, `dashboard.js`
- `resources/js/hooks/useTickets.js`, `useDashboard.js`, `useDebounce.js`
- `resources/js/pages/Tickets.jsx`, `TicketDetail.jsx`, `Categories.jsx`, `Users.jsx`

---

## Phase 4: Dashboard (1 day) ✅

### Completed
- Dashboard stats endpoint (total, open, in-progress, high-priority, resolved-today)
- Recent tickets endpoint (5 latest, with relations)
- React Dashboard page with 4 KPI cards
- Recent tickets table widget (title, status, priority, assigned, date)
- Row click navigates to ticket detail
- All data auto-refreshes every 30 seconds
- Loading skeletons for stat cards and recent table
- Role-scoped data (user sees own tickets only)
- Fixed query bug in high_priority_tickets count

### Verification
- `GET /api/dashboard/stats` — accurate counts ✅
- `GET /api/dashboard/recent` — 5 most recent tickets ✅
- User sees only their own tickets in stats ✅

### Files Created/Modified
- `app/Services/DashboardService.php` (updated)
- `app/Http/Controllers/Api/DashboardController.php` (updated)
- `resources/js/hooks/useDashboard.js` (updated)
- `resources/js/pages/Dashboard.jsx` (rewritten)

---

## Phase 5: Polish & UX (~1 day)

### Pending
- [ ] Responsive mobile layout refinement
- [ ] Loading skeletons + empty states (partially done)
- [ ] Toast notifications (sonner configured)
- [ ] Error boundaries + 404 page
- [ ] Dark mode toggle

---

## Phase 6: Testing (~2 days)

### Pending
- [ ] Laravel feature tests for all endpoints
- [ ] JwtService + TicketService unit tests
- [ ] React component + hook tests (Vitest)
- [ ] E2E tests (Playwright)

---

## Phase 7: Deployment & Docs (~1 day)

### Pending
- [ ] SSL configuration
- [ ] Supervisor queue config
- [ ] Production nginx config
- [ ] README with setup guide
- [ ] Final Docker verification

---

## Dependency Graph

```
Phase 1 (Setup) ✅
   │
   ▼
Phase 2 (Auth) ✅
   │
   ▼
Phase 3 (Ticket CRUD) ✅
   │
   ├──────────────┐
   ▼              ▼
Phase 4 ✅       Phase 6
(Dashboard)      (Testing)
   │              │
   ▼              │
Phase 5          │
(Polish) ◄───────┘
   │
   ▼
Phase 7 (Deploy)
```
