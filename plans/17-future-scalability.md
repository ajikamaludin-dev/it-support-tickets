# 17. Future Scalability

## Multi-Department

### Problem
Different departments (IT, HR, Facilities) need separate ticket queues.

### Solution
```
Add tables:
- departments (id, name, slug)
- department_user (user_id, department_id, role)

Modify tickets:
- Add department_id FK
- Agents scoped to their department(s)
- Users see tickets from their department
```

**Effort:** 2-3 days. No architecture change — just additional filter and a pivot table.

## SLA Management

### Problem
Tickets need response and resolution time targets.

### Solution
```
Add columns to tickets:
- sla_response_at (timestamp by when first response is due)
- sla_resolve_at (timestamp by when resolution is due)
- first_response_at (when agent first comments)

Add a scheduled job (every 5 min):
- Check for breached SLAs
- Update SLA status (met, warning, breached)
- Notify agents of approaching deadlines

Dashboard widget:
- SLA compliance % (met vs breached)
- Tickets approaching SLA limit
```

**Effort:** 3-4 days. Leverages existing queue/scheduler infrastructure.

## Email Notifications

### Problem
Users want email updates when ticket status changes or comments are added.

### Solution
```
1. Configure Laravel Mail (SMTP)
2. Create Mailables:
   - TicketCreated (to assigned agent)
   - TicketStatusChanged (to ticket creator)
   - CommentAdded (to involved parties)

3. Use Laravel Events + Listeners:
   - TicketCreated → SendTicketCreatedNotification (queued)
   - TicketStatusUpdated → SendStatusChangeNotification (queued)
   - CommentAdded → SendCommentNotification (queued)

4. User preferences table for opt-in/opt-out per notification type
```

**Effort:** 2-3 days. Native Laravel features, no new dependencies.

## WhatsApp Notifications

### Problem
Some users prefer WhatsApp for urgent notifications.

### Solution
```
1. Add phone column to users table
2. Create NotificationChannel: WhatsAppChannel
3. Use Twilio WhatsApp API or WATI
4. Same event/listener pattern as email:
   - Implement MarkerInterface pattern
   - Send via both channels based on user preference
```

**Effort:** 2-3 days per provider. Abstracted behind notification channel interface.

## AI Ticket Classification

### Problem
Manual ticket categorization is slow and inconsistent.

### Solution
```
1. Create AI classification service:
   - Classify ticket title + description
   - Suggest category, priority, and department
   - Triggered on ticket creation

2. Integration options:
   a) OpenAI API (GPT-4o mini) — pay per use
   b) Local model via Ollama — no API cost, requires GPU
   c) Hugging Face inference endpoint

3. Store suggestions in tickets.ai_suggestions (JSON column):
   {
     "category_id": 3,
     "priority": "high",
     "confidence": 0.92
   }

4. UI: Show suggestion with "Accept" button on ticket create form
```

**Effort:** 3-5 days plus AI API costs. High value, moderate complexity.

## Multi-Tenant SaaS

### Problem
Productize the dashboard for multiple companies.

### Solution
```
Approach comparison:

| Approach | Isolation | Complexity | Cost | Best for |
|----------|-----------|------------|------|----------|
| Single DB + tenant_id column | Soft | Low | Low | <1000 tenants |
| Database per tenant | Hard | Medium | Medium | <100 tenants |
| Schema per tenant | Medium | High | Low | Niche |

Recommended: Single DB + tenant_id (for MVP SaaS)

Changes:
1. Add tenants table (id, name, slug, domain, config)
2. Add tenant_id FK to all entity tables
3. Global scope: TenantScope applies tenant_id filter to all queries
4. Subdomain routing: {tenant}.app.com
5. Separate auth per tenant (no cross-tenant access)
6. Database per tenant for customers needing HIPAA/SOC2

Tradeoff: Single DB is cheaper but harder to backup/restore per tenant.
         Recommend starting with single DB, offering DB-per-tenant as paid tier.
```

**Effort:** 1-2 weeks for single-DB multi-tenant. Significant architectural work.

## Advanced Analytics

### Problem
Leadership needs deeper insights into IT operations.

### Solution
```
1. Add tickets.metrics JSON column:
   - browser_info, page_url (for web issues)
   - custom_fields (department-specific)

2. Additional dashboard widgets:
   - Tickets by category (pie/bar chart via Recharts)
   - Tickets over time (line chart)
   - Agent workload (horizontal bar chart)
   - MTTR trend (moving average)

3. Export functionality:
   - CSV export of filtered ticket list
   - PDF report of dashboard stats (daily/weekly)

4. Use Recharts (lightweight, React-native charting library)
   - Already in shadcn ecosystem (shadcn/charts uses Recharts)
```

**Effort:** 3-5 days. Charts library adds ~30KB to bundle.

## WebSockets / Real-Time Updates

### Problem
Dashboard and ticket list don't update when another agent makes changes.

### Solution
```
Option A: Polling (simple, current approach)
- TanStack Query refetchInterval: 30s
- No infrastructure changes
- Good enough for <50 concurrent users

Option B: Server-Sent Events (recommended next step)
- Laravel returns SSE stream
- Browser EventSource API (no library needed)
- Lighter than WebSockets for one-way updates

Option C: Laravel WebSockets + Reverb (high scale)
- Full bidirectional communication
- Requires WebSocket server (Reverb or Pusher)
- For >100 concurrent users needing instant updates
```

**Recommendation:** Start with polling (current plan). Add SSE when polling becomes insufficient.

## API Rate Limiting & Throttling (at Scale)

| Scale | Strategy |
|-------|----------|
| <100 users | Laravel default rate limiter (60/min) |
| 100-1000 users | Redis-backed rate limiter, tiered by role |
| >1000 users | API Gateway (Kong, AWS API Gateway) for rate limiting + auth |

## Infrastructure Scaling Path

```
Scale 1: Single VPS or Docker Compose
   - 1 web server + 1 DB + 1 Redis
   - Supports: ~500 concurrent users

Scale 2: Split services
   - App server (auto-scaled, behind load balancer)
   - Dedicated MariaDB server
   - Dedicated Redis server
   - Supports: ~2000 concurrent users

Scale 3: Horizontal
   - Multiple app servers behind Nginx load balancer
   - MariaDB replication (primary + read replicas)
   - Redis cluster
   - CDN for static assets
   - Supports: 10,000+ concurrent users
```
