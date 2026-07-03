# 4. Laravel Project Structure

```
project-root/
├── app/
│   ├── Enums/
│   │   ├── TicketPriority.php      # Low, Medium, High, Critical
│   │   ├── TicketStatus.php        # Open, InProgress, Resolved, Closed
│   │   └── UserRole.php            # User, Agent, Admin
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/
│   │   │       ├── AuthController.php
│   │   │       ├── TicketController.php
│   │   │       ├── CommentController.php
│   │   │       ├── CategoryController.php
│   │   │       ├── DashboardController.php
│   │   │       └── UserController.php
│   │   ├── Middleware/
│   │   │   └── JwtMiddleware.php
│   │   └── Requests/
│   │       ├── StoreTicketRequest.php
│   │       ├── UpdateTicketRequest.php
│   │       ├── StoreCommentRequest.php
│   │       └── LoginRequest.php
│   ├── Models/
│   │   ├── User.php
│   │   ├── Ticket.php
│   │   ├── TicketComment.php
│   │   └── Category.php
│   ├── Services/
│   │   ├── JwtService.php
│   │   ├── TicketService.php
│   │   ├── DashboardService.php
│   │   └── CommentService.php
│   ├── Providers/
│   │   └── AppServiceProvider.php
│   └── Console/
│       └── Commands/
│           └── ClearExpiredTokens.php
├── bootstrap/
│   └── app.php
├── config/
│   ├── jwt.php
│   ├── cors.php
│   └── ... (default Laravel configs)
├── database/
│   ├── factories/
│   │   ├── TicketFactory.php
│   │   ├── UserFactory.php
│   │   └── CategoryFactory.php
│   ├── migrations/
│   │   ├── 0001_create_users_table.php
│   │   ├── 0002_create_categories_table.php
│   │   ├── 0003_create_tickets_table.php
│   │   └── 0004_create_ticket_comments_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── UserSeeder.php
│       ├── CategorySeeder.php
│       └── TicketSeeder.php
├── public/
│   ├── build/              # Vite output (gitignored)
│   │   ├── assets/
│   │   │   ├── index-xxx.js
│   │   │   └── index-xxx.css
│   │   └── .vite/manifest.json
│   └── index.php
├── resources/
│   ├── views/
│   │   └── index.blade.php  # SPA shell
│   └── js/                  # React source
│       ├── main.jsx
│       ├── App.jsx
│       ├── components/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       └── lib/
├── routes/
│   ├── api.php
│   ├── web.php
│   └── console.php
├── storage/
│   └── logs/
├── tests/
│   ├── Feature/
│   │   ├── AuthTest.php
│   │   ├── TicketTest.php
│   │   ├── CommentTest.php
│   │   └── DashboardTest.php
│   └── Unit/
│       ├── JwtServiceTest.php
│       └── TicketServiceTest.php
├── .env.example
├── .gitignore
├── artisan
├── composer.json
├── package.json
├── vite.config.js
├── Dockerfile
├── docker-compose.yml
└── .github/workflows/
    └── ci.yml
```

## Service Layer Pattern

Each controller delegates business logic to a Service class:

```
Controller (validates input via Form Request)
    ↓
Service (business logic, orchestrates models)
    ↓
Model (Eloquent ORM, database interaction)
```

### Benefits
- Controllers stay thin (validation + response only)
- Services are testable in isolation
- Business logic is reusable across controllers and commands
- Easy to swap implementations (e.g., different auth strategies)

## Key Files Explained

| File | Purpose |
|------|---------|
| `resources/views/index.blade.php` | SPA shell — loads Vite-built React assets via `@vite()` directive |
| `routes/web.php` | Single catch-all route `Route::get('/{any?}', fn() => view('index'))->where('any', '.*')` |
| `routes/api.php` | All REST API routes under `/api/` prefix, protected by JWT middleware |
| `config/jwt.php` | JWT secret, TTL, algorithm configuration |
| `bootstrap/app.php` | Laravel app configuration, middleware registration |
| `vite.config.js` | Vite configuration — React plugin, TailwindCSS, `@` alias, build to `public/build/` |
