# 11. Performance Strategy

## Backend Performance

### Database Indexing

All indexes are defined in the migration (see §6 Database Design). The most critical indexes:

| Query Pattern | Index Used |
|--------------|------------|
| `WHERE status = 'open'` | `tickets_status_index` |
| `WHERE assigned_to = ?` | `tickets_assigned_to_index` |
| `WHERE status = ? AND priority = ?` | `tickets_status_priority_index` |
| `ORDER BY created_at DESC` | `tickets_created_at_index` |
| `WHERE email = ?` | `users_email_unique` |

### Pagination

- All list endpoints use Laravel's `paginate()` with configurable `per_page` (default 15, max 50)
- Users cannot request unbounded results
- For future scale (>100K tickets), consider cursor pagination (`cursorPaginate()`)

### Eager Loading

```php
// Always eager-load relationships to avoid N+1
Ticket::with(['category', 'user', 'assignedTo'])
    ->when($filters, ...)
    ->paginate($perPage);
```

### Query Optimization

- Select only needed columns: `Ticket::select(['id', 'title', 'status', 'priority', ...])`
- Use `withCount('comments')` for comment counts instead of loading all comments
- Dashboard stats use single aggregate query (not 4 separate queries)

### Caching

```php
// Dashboard stats cached for 30 seconds
$stats = Cache::remember('dashboard.stats', 30, function () {
    return DashboardService::getStats();
});

// Categories cached for 1 hour (rarely changes)
$categories = Cache::remember('categories.active', 3600, function () {
    return Category::whereActive(true)->get();
});
```

### Queue System

- Email notifications dispatched to queue (not sent synchronously)
- Ticket resolution logging
- Heavy operations (PDF generation, data exports)

### MariaDB Configuration

- `innodb_buffer_pool_size` = 70% of available RAM
- `query_cache_type` = 0 (deprecated, use application-level cache)
- `max_connections` = 100 (per app needs)

## Frontend Performance

### Bundle Optimization

| Technique | Implementation |
|-----------|---------------|
| Code splitting | `React.lazy()` for each page component |
| Tree shaking | Vite automatically tree-shakes unused imports |
| Asset hashing | Vite adds content hash to filenames |
| CSS purging | Tailwind CSS purges unused classes in production |

### Lazy Loading

```javascript
const Tickets = React.lazy(() => import('@/pages/Tickets'));
const TicketDetail = React.lazy(() => import('@/pages/TicketDetail'));
const Dashboard = React.lazy(() => import('@/pages/Dashboard'));
```

### Debounced Search

- Search input debounced at 300ms before making API call
- Prevents excessive API requests while typing

### Caching (TanStack Query)

| Setting | Value | Rationale |
|---------|-------|-----------|
| `staleTime` (tickets) | 30s | Data changes moderately frequently |
| `staleTime` (dashboard) | 10s | KPI counts change with every ticket update |
| `staleTime` (categories) | 5min | Rarely changes |
| `gcTime` | 5min | Keep data in memory for back navigation |

### Network Optimization

- Request coalescing: TanStack Query deduplicates in-flight requests
- Response compression: Nginx gzip enabled
- ETags on API responses for conditional requests (future)

### Rendering Optimization

- Use `useMemo` / `useCallback` only where measured performance issue exists
- Data table uses virtualization if >500 rows
- Avoid unnecessary re-renders via stable component references

## Monitoring

- Laravel Telescope for dev/debug (debug bar equivalent)
- Laravel Pulse for production monitoring (new in Laravel 11)
- Nginx access log analysis for slow requests
- Database slow query log (>100ms)
