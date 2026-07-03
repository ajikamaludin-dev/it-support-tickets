# 12. Testing Strategy

## Test Pyramid

```
        ╱╲
       ╱ E2E ╲          ← Playwright (critical user flows)
      ╱────────╲
     ╱  Feature  ╲       ← PHPUnit (API endpoints, integration)
    ╱──────────────╲
   ╱    Unit Tests   ╲    ← PHPUnit (services), Vitest (components)
  ╱────────────────────╲
```

## Backend Tests

### Tools
- **PHPUnit** (bundled with Laravel)
- **Laravel Feature Tests** with `RefreshDatabase` trait

### Unit Tests

| Test File | Coverage |
|-----------|----------|
| `tests/Unit/JwtServiceTest.php` | Token encode/decode/validate, expiry check, invalid signature rejection |
| `tests/Unit/TicketServiceTest.php` | Status transition logic, priority validation, business rules |

### Feature Tests

| Test File | Endpoints Covered | Key Scenarios |
|-----------|------------------|---------------|
| `tests/Feature/AuthTest.php` | POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me | Valid login, invalid credentials, token expiry, role data |
| `tests/Feature/TicketTest.php` | GET/POST/PUT/DELETE /api/tickets | CRUD, pagination, filtering, sorting, authorization (user vs agent), validation errors, status transitions |
| `tests/Feature/CommentTest.php` | GET/POST /api/tickets/{id}/comments | Add comment, list comments, validation, authorization |
| `tests/Feature/DashboardTest.php` | GET /api/dashboard/stats | Stats accuracy, empty state |

### Test Example Structure

```php
class TicketTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_ticket(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $category = Category::factory()->create();

        $response = $this->actingAs($user)->postJson('/api/tickets', [
            'title' => 'Test ticket',
            'priority' => 'high',
            'category_id' => $category->id,
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('tickets', ['title' => 'Test ticket']);
    }

    public function test_user_cannot_delete_ticket(): void
    {
        $user = User::factory()->create(['role' => 'user']);
        $ticket = Ticket::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)->deleteJson("/api/tickets/{$ticket->id}");

        $response->assertStatus(403);
    }
}
```

## Frontend Tests

### Tools
- **Vitest** (unit + integration)
- **React Testing Library** (component tests)
- **MSW** (Mock Service Worker for API mocking)

### Test Structure

```
tests/
├── Frontend/
│   ├── components/
│   │   ├── TicketBadge.test.jsx
│   │   ├── StatCard.test.jsx
│   │   └── CommentForm.test.jsx
│   ├── hooks/
│   │   ├── useTickets.test.js
│   │   └── useDebounce.test.js
│   ├── services/
│   │   ├── api.test.js
│   │   └── tickets.test.js
│   └── pages/
│       ├── Login.test.jsx
│       ├── Dashboard.test.jsx
│       └── Tickets.test.jsx
```

### What to Test

| Layer | What | Example |
|-------|------|---------|
| Components | Render, user interaction, conditional rendering | StatCard renders correct count, TicketBadge shows correct color |
| Hooks | State changes, API integration | useTickets returns data after mock API call |
| Services | Request format, error handling | api.js interceptor attaches token, handles 401 |
| Pages | Full page flow with mocked API | Login -> fill form -> submit -> redirect |
| Integration | Multiple components working together | Create ticket dialog -> fill -> submit -> table updates |

### Example Frontend Test

```javascript
import { render, screen } from '@testing-library/react';
import { StatCard } from '@/components/StatCard';

describe('StatCard', () => {
  it('renders the label and value', () => {
    render(<StatCard label="Open Tickets" value={15} />);
    expect(screen.getByText('Open Tickets')).toBeInTheDocument();
    expect(screen.getByText('15')).toBeInTheDocument();
  });
});
```

## E2E Tests

### Tool: Playwright

```
tests/
├── E2E/
│   ├── auth.spec.js           # Login, logout, redirect when unauthenticated
│   ├── tickets.spec.js        # CRUD flow, status change, search
│   └── comments.spec.js       # Add comment, view comment thread
```

### Critical Paths
1. User visits app → redirected to login → logs in → sees dashboard
2. User creates ticket → sees it in list → clicks → sees detail
3. Agent changes ticket status → badge updates → resolves ticket
4. User adds comment → comment appears in thread
5. User searches → results filter correctly

## Run Commands

```bash
# Backend
php artisan test                              # all tests
php artisan test --testsuite=Feature          # feature tests only
php artisan test --testsuite=Unit             # unit tests only

# Frontend
npm test                                    # vitest
npm run test:e2e                            # playwright

# CI (GitHub Actions)
# Both run in parallel, both must pass
```
