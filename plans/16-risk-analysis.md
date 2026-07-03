# 16. Risk Analysis

## Technical Risks

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|-----------|--------|------------|
| 1 | Custom JWT implementation vulnerability | Medium | Critical | Use `firebase/php-jwt` for crypto, never roll own crypto. Comprehensive unit tests for token validation. Use standard HS256, not a custom algorithm. |
| 2 | Vite/Laravel integration breaks on upgrade | Low | Medium | Pin major versions in `composer.json` and `package.json`. Use documented Vite API only. Test build in CI on every PR. |
| 3 | Queue worker crashes silently | Medium | High | Supervisor auto-restart with `autorestart=true`. Health check endpoint monitoring. Laravel Pulse for queue monitoring. Alert on failed jobs. |
| 4 | Frontend bundle grows too large (>500KB) | Medium | Medium | Code splitting via `React.lazy()`. Bundle analyzer in CI (`vite-plugin-visualizer`). Monitor bundle size in CI with threshold check. |
| 5 | MariaDB performance degrades under load | Low | Medium | Proper indexing on all query columns. Pagination prevents unbounded queries. Connection pooling. Slow query log monitoring. |
| 6 | Token stored in localStorage is XSS-able | Medium | Critical | Content-Security-Policy headers. React auto-escapes output. Sanitize all user input. No `dangerouslySetInnerHTML`. |
| 7 | shadcn/ui CLI compatibility issue | Low | Low | Generate and commit shadcn components to repo (don't regenerate in CI). Pin component versions. |
| 8 | Forms lose data on accidental navigation | Low | Medium | React Router `useBlocker` for dirty forms. Auto-save draft to localStorage (future enhancement). |
| 9 | Mobile UX is poor | Low | Medium | Responsive design from day 1. Test on actual mobile devices. Card view instead of table on small screens. |
| 10 | API rate limiting blocks legitimate users | Medium | Low | Set generous limits (60 req/min). Monitor for false positives. Whitelist internal IPs if needed. |

## Project Risks

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|-----------|--------|------------|
| 11 | Requirements change mid-development | High | Medium | Use phases that ship incrementally. Each phase is a usable product increment. Agile approach. |
| 12 | Developer unfamiliar with Laravel/React | Medium | High | This plan serves as reference. Follow established patterns. Use well-documented conventions. |
| 13 | Scope creep (adding features beyond plan) | High | Medium | Strict adherence to plan for initial build. Future features documented in §17 Future Scalability. |
| 14 | Single developer bus factor | Low | High | Document architecture decisions. Clean code. CI/CD automates deployment so anyone can ship. |

## Risk Matrix

```
High │
Impa │  6        1
ct   │       3
     │
Med  │  4  5  8     11  12  13
     │
Low  │  7  9  10        14
     │
     └─────────────────────────
        Low    Med    High
              Likelihood
```

## Contingency Plan

If any critical risk materializes:

1. **JWT vulnerability:** Fall back to Laravel Sanctum (cookie-based SPA auth) — minimal code change since auth is abstracted behind `AuthController` and `JwtService`.
2. **Queue failure:** Switch to `QUEUE_CONNECTION=database` (same functionality, no Redis dependency) as interim fix.
3. **Frontend bundle:** Implement virtualization on data table, defer non-critical packages, analyze and prune deps.
4. **Performance:** Add Redis caching layer for dashboard stats and frequently-queried data. Implement cursor pagination.
