# 6. Database Design

## Entity Relationship Diagram

```
┌─────────────┐       ┌──────────────────┐       ┌─────────────────┐
│   users     │       │    tickets        │       │ categories     │
├─────────────┤       ├──────────────────┤       ├─────────────────┤
│ id (PK)     │──1:N──│ id (PK)          │──N:1──│ id (PK)        │
│ name        │       │ title            │       │ name            │
│ email       │       │ description      │       │ slug            │
│ password    │       │ status (enum)    │       │ color (hex)     │
│ role (enum) │       │ priority (enum)  │       │ is_active       │
│ avatar_url  │       │ category_id (FK) │       │ created_at      │
│ is_active   │       │ user_id (FK)     │       │ updated_at      │
│ created_at  │       │ assigned_to (FK) │       └─────────────────┘
│ updated_at  │       │ due_date         │
└─────────────┘       │ resolved_at      │
                      │ created_at       │
                      │ updated_at       │
                      │ deleted_at       │  ← soft delete
                      └────────┬─────────┘
                               │1:N
                      ┌────────▼─────────┐
                      │ ticket_comments  │
                      ├──────────────────┤
                      │ id (PK)          │
                      │ ticket_id (FK)   │
                      │ user_id (FK)     │
                      │ comment          │
                      │ created_at       │
                      │ updated_at       │
                      └──────────────────┘
```

## Enum Values

### TicketStatus
```php
enum TicketStatus: string {
    case Open = 'open';
    case InProgress = 'in_progress';
    case Resolved = 'resolved';
    case Closed = 'closed';
}
```

### TicketPriority
```php
enum TicketPriority: string {
    case Low = 'low';
    case Medium = 'medium';
    case High = 'high';
    case Critical = 'critical';
}
```

### UserRole
```php
enum UserRole: string {
    case User = 'user';
    case Agent = 'agent';
    case Admin = 'admin';
}
```

## Full SQL Schema

```sql
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'agent', 'admin') NOT NULL DEFAULT 'user',
    avatar_url VARCHAR(255) NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,

    UNIQUE INDEX users_email_unique (email),
    INDEX users_role_index (role)
);

CREATE TABLE categories (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    color VARCHAR(7) NULL DEFAULT '#6b7280',
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,

    UNIQUE INDEX categories_slug_unique (slug),
    INDEX categories_active_index (is_active)
);

CREATE TABLE tickets (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    status ENUM('open', 'in_progress', 'resolved', 'closed') NOT NULL DEFAULT 'open',
    priority ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
    category_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    assigned_to BIGINT UNSIGNED NULL,
    due_date DATETIME NULL,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,

    INDEX tickets_status_index (status),
    INDEX tickets_priority_index (priority),
    INDEX tickets_assigned_to_index (assigned_to),
    INDEX tickets_user_id_index (user_id),
    INDEX tickets_created_at_index (created_at),
    INDEX tickets_status_priority_index (status, priority),
    INDEX tickets_category_id_index (category_id),

    CONSTRAINT tickets_category_id_foreign
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE RESTRICT,
    CONSTRAINT tickets_user_id_foreign
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    CONSTRAINT tickets_assigned_to_foreign
        FOREIGN KEY (assigned_to) REFERENCES users(id)
        ON DELETE SET NULL
);

CREATE TABLE ticket_comments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    ticket_id BIGINT UNSIGNED NOT NULL,
    user_id BIGINT UNSIGNED NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,

    INDEX ticket_comments_ticket_id_index (ticket_id),
    INDEX ticket_comments_user_id_index (user_id),

    CONSTRAINT ticket_comments_ticket_id_foreign
        FOREIGN KEY (ticket_id) REFERENCES tickets(id)
        ON DELETE CASCADE,
    CONSTRAINT ticket_comments_user_id_foreign
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE
);
```

## Index Strategy

| Index | Purpose |
|-------|---------|
| `tickets_status_index` | Filter tickets by status on dashboard/listing |
| `tickets_priority_index` | Filter by priority |
| `tickets_assigned_to_index` | "My tickets" queries |
| `tickets_user_id_index` | "My tickets" for regular users |
| `tickets_created_at_index` | Sort by date (most common sort) |
| `tickets_status_priority_index` | Compound index for most common dashboard filter combo |
| `tickets_category_id_index` | Filter by category |
| `users_email_unique` | Login lookup by email |
| `categories_slug_unique` | Category URL/slug lookup |

## Additional Field Recommendations

| Field | Table | Purpose |
|-------|-------|---------|
| `due_date` | tickets | SLA target date for resolution |
| `resolved_at` | tickets | Timestamp when status changed to resolved (MTTR calculation) |
| `deleted_at` | tickets | Soft delete support |
| `color` | categories | Hex color for visual category identification in UI |
