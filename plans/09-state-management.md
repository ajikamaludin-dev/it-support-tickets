# 9. State Management Strategy

## State Classification

| State Type | Tool | Where | Description |
|------------|------|-------|-------------|
| **Server state** | TanStack Query (React Query) | Custom hooks | All data from API: tickets, dashboard stats, categories, users, comments |
| **Auth state** | Zustand | `store/auth.js` | JWT token, current user, role, isAuthenticated flag |
| **Form state** | React Hook Form + Zod | Components | Form field values, validation errors, submission state |
| **UI state** | React useState / useReducer | Components | Dialog open/close, active filter values, sorting config, pagination |

## Server State (TanStack Query)

### Cache Configuration

```javascript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,      // 30s before refetch
      gcTime: 5 * 60 * 1000, // 5min in cache
      retry: 2,
      refetchOnWindowFocus: true,
    },
  },
});
```

### Query Keys

```javascript
// Tickets
['tickets', filters]           // paginated list
['tickets', id]                // single ticket

// Comments
['tickets', id, 'comments']    // comment list

// Dashboard
['dashboard', 'stats']         // KPI data

// Categories
['categories']                 // all active categories

// Users
['users', { role }]            // user list for assignment
```

### Mutation Strategy

| Mutation | Optimistic Update | Invalidation |
|----------|------------------|--------------|
| Create ticket | No | `['tickets']`, `['dashboard']` |
| Update ticket | Yes (optimistic) | `['tickets']` |
| Delete ticket | Yes (remove from list) | `['tickets']`, `['dashboard']` |
| Add comment | Yes (append to list) | `['tickets', id, 'comments']`, `['tickets', id]` |

## Auth State (Zustand)

```javascript
const useAuthStore = create((set) => ({
  token: null,
  user: null,
  isAuthenticated: false,
  login: async (email, password) => { /* ... */ },
  logout: () => { /* ... */ },
  loadUser: async () => { /* ... */ },
}));
```

- Token persisted to `localStorage`
- On app load, if token exists in localStorage, call `/api/auth/me` to validate and get user
- On 401 response from any API call, auto-logout
- On login success, store token in localStorage + Zustand

## Form State (React Hook Form)

Form state is managed locally with React Hook Form. Validation logic lives in the form component:

```javascript
const { register, handleSubmit, formState: { errors } } = useForm({
  defaultValues: {
    title: '',
    description: '',
    priority: 'medium',
    category_id: null,
    assigned_to: null,
  }
});
```

Validation rules are passed directly to register or defined as a simple validation object. No type system needed — runtime validation is handled by React Hook Form's built-in rules or a lightweight validator.

## UI State

All UI state is component-local with `useState`:

```javascript
// In Tickets.jsx
const [search, setSearch] = useState('');
const [statusFilter, setStatusFilter] = useState('');
const [priorityFilter, setPriorityFilter] = useState('');
const [page, setPage] = useState(1);
const [sortBy, setSortBy] = useState('created_at');
const [sortDir, setSortDir] = useState('desc');
const [createDialogOpen, setCreateDialogOpen] = useState(false);
```

These values are passed to the TanStack Query hook to drive server data fetching. No global state needed for UI-only concerns.
