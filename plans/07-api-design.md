# 7. API Design

## Base URL

All API endpoints are prefixed with `/api/`.

## Authentication

### Login
```
POST /api/auth/login
Content-Type: application/json

Request:
{
    "email": "user@example.com",
    "password": "secret123"
}

Response 200:
{
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "token_type": "bearer",
    "expires_in": 900,
    "user": {
        "id": 1,
        "name": "John Doe",
        "email": "user@example.com",
        "role": "agent",
        "avatar_url": null
    }
}

Response 401:
{
    "message": "Invalid credentials"
}
```

### Logout
```
POST /api/auth/logout
Authorization: Bearer <token>

Response 200:
{
    "message": "Logged out successfully"
}
```

### Get Current User
```
GET /api/auth/me
Authorization: Bearer <token>

Response 200:
{
    "data": {
        "id": 1,
        "name": "John Doe",
        "email": "user@example.com",
        "role": "agent",
        "avatar_url": null,
        "created_at": "2026-07-01T10:00:00Z"
    }
}
```

## Tickets

### List Tickets
```
GET /api/tickets?page=1&per_page=15&search=printer&status=open&priority=high&category_id=2&assigned_to=1&sort_by=created_at&sort_dir=desc
Authorization: Bearer <token>

Query Parameters:
| Param       | Type   | Default      | Description             |
|-------------|--------|--------------|-------------------------|
| page        | int    | 1            | Page number             |
| per_page    | int    | 15           | Items per page (max 50) |
| search      | string | null         | Search title/description|
| status      | string | null         | Filter by status        |
| priority    | string | null         | Filter by priority      |
| category_id | int    | null         | Filter by category      |
| assigned_to | int    | null         | Filter by assigned user |
| sort_by     | string | created_at   | Sort field              |
| sort_dir    | string | desc         | Sort direction          |

Response 200:
{
    "data": [
        {
            "id": 1,
            "title": "Printer not working",
            "description": "Cannot print from office 3B",
            "status": "open",
            "priority": "high",
            "category": {
                "id": 2,
                "name": "Hardware",
                "color": "#ef4444"
            },
            "user": {
                "id": 1,
                "name": "John Doe",
                "avatar_url": null
            },
            "assigned_to": null,
            "due_date": null,
            "resolved_at": null,
            "comment_count": 3,
            "created_at": "2026-07-02T14:30:00Z",
            "updated_at": "2026-07-02T15:00:00Z"
        }
    ],
    "meta": {
        "current_page": 1,
        "last_page": 5,
        "per_page": 15,
        "total": 72
    }
}
```

### Create Ticket
```
POST /api/tickets
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
    "title": "Printer not working",
    "description": "Cannot print from office 3B",
    "priority": "high",
    "category_id": 2,
    "assigned_to": null
}

Validation Rules:
| Field       | Rules                                   |
|-------------|-----------------------------------------|
| title       | required, string, max:255               |
| description | nullable, string, max:10000             |
| priority    | required, string, in:low,medium,high,critical |
| category_id | required, integer, exists:categories,id |
| assigned_to | nullable, integer, exists:users,id      |

Response 201:
{
    "data": { ... ticket object ... },
    "message": "Ticket created successfully"
}

Response 422:
{
    "message": "Validation failed",
    "errors": {
        "title": ["The title field is required."]
    }
}
```

### Get Single Ticket
```
GET /api/tickets/1
Authorization: Bearer <token>

Response 200:
{
    "data": {
        "id": 1,
        "title": "Printer not working",
        "description": "Cannot print from office 3B",
        "status": "open",
        "priority": "high",
        "category": { ... },
        "user": { ... },
        "assigned_to": null,
        "due_date": null,
        "resolved_at": null,
        "comment_count": 3,
        "created_at": "2026-07-02T14:30:00Z",
        "updated_at": "2026-07-02T15:00:00Z"
    }
}
```

### Update Ticket
```
PUT /api/tickets/1
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
    "title": "Printer not working - updated",
    "status": "in_progress",
    "priority": "critical",
    "category_id": 2,
    "assigned_to": 3
}

Validation Rules:
| Field       | Rules (all optional)                     |
|-------------|------------------------------------------|
| title       | string, max:255                         |
| description | nullable, string, max:10000             |
| status      | string, in:open,in_progress,resolved,closed |
| priority    | string, in:low,medium,high,critical     |
| category_id | integer, exists:categories,id           |
| assigned_to | nullable, integer, exists:users,id      |

Response 200:
{
    "data": { ... updated ticket ... },
    "message": "Ticket updated successfully"
}
```

### Delete Ticket
```
DELETE /api/tickets/1
Authorization: Bearer <token>

Response 200:
{
    "message": "Ticket deleted successfully"
}
```

## Comments

### List Comments for Ticket
```
GET /api/tickets/1/comments
Authorization: Bearer <token>

Response 200:
{
    "data": [
        {
            "id": 1,
            "comment": "I'll check the printer connection",
            "user": {
                "id": 2,
                "name": "Jane Smith",
                "avatar_url": null,
                "role": "agent"
            },
            "created_at": "2026-07-02T15:00:00Z"
        }
    ]
}
```

### Add Comment
```
POST /api/tickets/1/comments
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
    "comment": "I'll check the printer connection"
}

Validation Rules:
| Field   | Rules                       |
|---------|-----------------------------|
| comment | required, string, max:5000  |

Response 201:
{
    "data": { ... comment object ... },
    "message": "Comment added successfully"
}
```

## Dashboard

### Get Dashboard Stats
```
GET /api/dashboard/stats
Authorization: Bearer <token>

Response 200:
{
    "data": {
        "total_tickets": 72,
        "open_tickets": 15,
        "in_progress_tickets": 8,
        "high_priority_tickets": 4,
        "resolved_today": 3,
        "avg_resolution_time_hours": 24.5
    }
}
```

### Get Recent Tickets
```
GET /api/dashboard/recent?per_page=5
Authorization: Bearer <token>

Response 200:
{
    "data": [ ... ticket objects ... ],
    "meta": {
        "current_page": 1,
        "last_page": 1,
        "per_page": 5,
        "total": 5
    }
}
```

## Categories (admin CRUD)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/categories` | List all categories |
| POST | `/api/categories` | Create category (admin) |
| GET | `/api/categories/{id}` | Get single category |
| PUT | `/api/categories/{id}` | Update category (admin) |
| DELETE | `/api/categories/{id}` | Delete category (admin, blocked if has tickets) |

```
POST /api/categories
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
    "name": "Printer",
    "slug": "printer",
    "color": "#ff0000",
    "is_active": true
}

Validation Rules:
| Field      | Rules                                    |
|------------|------------------------------------------|
| name       | required, string, max:100                |
| slug       | required, string, max:100, unique        |
| color      | nullable, string, max:7                  |
| is_active  | boolean                                  |
```

## Users (admin CRUD)

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/users` | List users (filterable by `?role=`) |
| POST | `/api/users` | Create user (admin) |
| GET | `/api/users/{id}` | Get single user |
| PUT | `/api/users/{id}` | Update user (admin) |
| DELETE | `/api/users/{id}` | Delete user (admin, blocked if has tickets) |

```
POST /api/users
Authorization: Bearer <token>
Content-Type: application/json

Request:
{
    "name": "New Agent",
    "email": "agent@example.com",
    "password": "secret123",
    "role": "agent",
    "is_active": true
}

Validation Rules:
| Field      | Rules                                    |
|------------|------------------------------------------|
| name       | required, string, max:255                |
| email      | required, email, unique:users            |
| password   | required (create) / nullable (update), string, min:8 |
| role       | required, in:user,agent,admin            |
| is_active  | boolean                                  |
```

## SPA Fallback Route

```
GET /{any?}  (catch-all)
→ returns resources/views/index.blade.php
→ React Router handles client-side routing
```
