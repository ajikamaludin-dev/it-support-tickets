# 2. Functional Breakdown

## Modules

| Module | Features | Priority |
|--------|----------|----------|
| **Auth** | Login, logout, token refresh, profile, role-based access | P0 |
| **Dashboard** | KPI cards (total, open, in-progress, high-priority), recent tickets list, auto-refresh | P0 |
| **Tickets** | CRUD, list with search/filter/sort, status transitions, assignment, status color indicators | P0 |
| **Comments** | Add comments to tickets, view comment thread, author avatars | P0 |
| **Categories** | Admin-managed ticket categories with name, slug, color | P1 |
| **Users** | User listing for assignment picker, basic profile | P1 |
| **Search** | Full-text search across ticket title and description | P0 |
| **Filtering** | Filter by status, priority, category, assigned user, date range | P0 |
| **Sorting** | Sort by status, priority, created date, updated date | P0 |

## Feature Details

### Auth Module
- Email + password login
- JWT token-based authentication
- Token refresh mechanism
- Role-based route protection (user vs agent routes)

### Dashboard Module
- 4 KPI stat cards with counts
- Recent tickets table (last 10)
- Quick-create ticket button

### Ticket Module
- Create ticket with title, description, category, priority
- Edit ticket (title, description, category, priority, assigned_to)
- Status transitions (Open → In Progress → Resolved → Closed)
- Delete ticket (admin only, soft delete)
- Ticket list with pagination (15 per page)
- Search by keyword (title + description)
- Filters: status, priority, category, assigned_to
- Sort: status, priority, created_at, updated_at

### Comments Module
- Add text comment to ticket
- View all comments in chronological order
- Show author name + avatar + timestamp

### Categories Module
- CRUD for ticket categories
- Each category has: name, slug, color (hex), active flag
- Categories used in ticket create/edit dropdown
