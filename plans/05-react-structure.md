# 5. React Frontend Structure

## File Tree

```
resources/js/
├── main.jsx                  # React entry point, renders <App/>
├── App.jsx                   # Router setup, auth guard, layout wrapper
├── index.css                 # Tailwind + shadcn CSS variables
│
├── components/
│   └── ui/                   # shadcn/ui components (manual JSX)
│       ├── alert-dialog.jsx
│       ├── avatar.jsx
│       ├── badge.jsx
│       ├── button.jsx
│       ├── card.jsx
│       ├── dialog.jsx
│       ├── dropdown-menu.jsx
│       ├── input.jsx
│       ├── label.jsx
│       ├── select.jsx
│       ├── separator.jsx
│       ├── sheet.jsx
│       ├── skeleton.jsx
│       ├── table.jsx
│       ├── tabs.jsx
│       └── textarea.jsx
│   ├── Layout.jsx             # Sidebar + topbar shell (admin nav if admin)
│   ├── DataTable.jsx          # TanStack Table wrapper (with onRowClick)
│   ├── TicketBadge.jsx        # Color-coded status/priority badges
│   ├── StatCard.jsx           # KPI dashboard card
│   ├── TicketForm.jsx         # Create/Edit form (with assign support)
│   ├── CommentList.jsx        # Thread of comments with avatars
│   ├── CommentForm.jsx        # Add comment textarea + submit
│   └── SearchInput.jsx        # Debounced search input
│
├── pages/
│   ├── Login.jsx              # Login form
│   ├── Dashboard.jsx          # KPI cards + recent tickets widget
│   ├── Tickets.jsx            # Ticket list with data table + filters
│   ├── TicketDetail.jsx       # Single ticket view + comments + controls
│   ├── Categories.jsx         # Category CRUD (admin only)
│   ├── Users.jsx              # User CRUD (admin only)
│   └── NotFound.jsx           # 404 page
│
├── hooks/
│   ├── useAuth.js             # Zustand auth state hook
│   ├── useTickets.js          # TanStack Query hooks for tickets
│   ├── useDashboard.js        # TanStack Query hooks for dashboard stats
│   └── useDebounce.js         # Debounce values for search
│
├── services/
│   ├── api.js                 # Fetch wrapper with interceptors
│   ├── auth.js                # login(), logout(), me()
│   ├── tickets.js             # getTickets(), getTicket(), createTicket(), etc.
│   ├── comments.js            # getComments(), addComment()
│   └── dashboard.js           # getStats()
│
├── lib/
│   └── utils.js               # cn() helper (shadcn style merging)
│
└── store/
    └── auth.js                # Zustand store for auth state (token, user)
```

## Page Details

### Login (`pages/Login.jsx`)
- Email + password form
- React Hook Form validation
- On success: store token in Zustand, redirect to dashboard
- Loading state, error state (invalid credentials)

### Dashboard (`pages/Dashboard.jsx`)
- 4 KPI cards: Total, Open, In Progress, High Priority
- Recent tickets table (5 most recent, clickable rows)
- Loading skeletons via `<Skeleton />`
- Auto-refresh every 30 seconds (TanStack Query refetchInterval)
- Role-scoped data (user sees own tickets only)

### Tickets (`pages/Tickets.jsx`)
- Full data table with sortable columns
- Search bar (debounced 300ms, searches title + description)
- Filter dropdowns: Status, Priority
- Pagination controls
- Create new ticket button → opens dialog
- Edit button (agent/admin) → opens edit dialog
- Row click → navigate to ticket detail
- Status and priority shown as colored badges

### TicketDetail (`pages/TicketDetail.jsx`)
- Full ticket info card
- Editable fields for agents (status, priority, assignment via dropdowns)
- Delete button for agents
- Comment thread + add comment form

### Categories (`pages/Categories.jsx`) — admin only
- Table list with name, slug, color swatch, status
- Create/Edit dialog (name, slug, color picker)
- Delete with confirmation (blocked if category has tickets)

### Users (`pages/Users.jsx`) — admin only
- Table list with name, email, role badge, status
- Create/Edit dialog (name, email, password, role select)
- Delete with confirmation (blocked if user has tickets)

## Component Details

### Layout (`components/Layout.jsx`)
- Left sidebar: logo, navigation links (Dashboard, Tickets, Categories, Users)
- Categories/Users visible only to admin users
- Top bar: user avatar dropdown with email + logout
- Responsive: sidebar collapses via Sheet on mobile
- Uses shadcn: `Sheet`, `Avatar`, `DropdownMenu`, `Button`

### DataTable (`components/DataTable.jsx`)
- Reusable wrapper around `@tanstack/react-table`
- Accepts columns, data, pageCount, loading, onRowClick
- Built-in pagination, manual server-side pagination
- Row click handler for navigation

### TicketForm (`components/TicketForm.jsx`)
- Shared create/edit dialog
- Fields: title, description, priority, category, assigned_to (agents)
- Fetches agents list via `/api/users?role=agent`
- Uses `useCreateTicket` / `useUpdateTicket` mutations
- Toast notifications on success/error
