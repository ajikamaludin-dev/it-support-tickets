# 14. CI/CD Pipeline

## Recommended: GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '22'
  PHP_VERSION: '8.4'

jobs:
  backend-tests:
    name: Backend Tests
    runs-on: ubuntu-latest
    services:
      mariadb:
        image: mariadb:11
        env:
          MYSQL_ALLOW_EMPTY_PASSWORD: yes
          MYSQL_DATABASE: tickets_test
        ports:
          - 3306:3306
        options: >-
          --health-cmd "healthcheck.sh --connect --innodb_initialized"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup PHP
        uses: shivammathur/setup-php@v2
        with:
          php-version: ${{ env.PHP_VERSION }}
          extensions: pdo_mysql, mbstring, xml, curl, bcmath
          coverage: xdebug

      - name: Install Dependencies
        run: composer install --no-interaction --prefer-dist

      - name: Setup Environment
        run: |
          cp .env.example .env
          php artisan key:generate
          touch database/database.sqlite

      - name: Run Migrations
        run: php artisan migrate --env=testing

      - name: Run Tests
        run: php artisan test --parallel
        env:
          DB_CONNECTION: sqlite
          DB_DATABASE: database/database.sqlite

  frontend-tests:
    name: Frontend Tests
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
          cache-dependency-path: resources/js/package-lock.json

      - name: Install Dependencies
        run: npm ci
        working-directory: resources/js

      - name: Lint
        run: npm run lint
        working-directory: resources/js

      - name: Unit Tests
        run: npm test -- --run
        working-directory: resources/js

      - name: Build
        run: npm run build
        working-directory: resources/js

  docker-build:
    name: Docker Build Check
    needs: [backend-tests, frontend-tests]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build Docker Image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: false
          tags: tickets-app:ci-${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy:
    name: Deploy to Production
    needs: [backend-tests, frontend-tests]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4

      - name: Deploy via SSH
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.DEPLOY_HOST }}
          username: ${{ secrets.DEPLOY_USER }}
          key: ${{ secrets.DEPLOY_SSH_KEY }}
          script: |
            cd /var/www/tickets

            # Maintenance mode
            php artisan down --retry=10

            # Pull latest code
            git pull origin main

            # Install PHP dependencies
            composer install --no-dev --optimize-autoloader --no-interaction

            # Build frontend
            npm ci
            npm run build

            # Run migrations
            php artisan migrate --force

            # Cache
            php artisan config:cache
            php artisan route:cache
            php artisan view:cache

            # Restart queue
            sudo supervisorctl restart all

            # Bring back up
            php artisan up

            # Clear old expired tokens
            php artisan tickets:clear-expired-tokens
```

## Pipeline Stages Diagram

```
                   ┌──────────────┐
                   │   PR/ Push   │
                   └──────┬───────┘
                          │
            ┌─────────────┴─────────────┐
            │                           │
            ▼                           ▼
    ┌───────────────┐          ┌───────────────┐
    │ Backend Tests │          │ Frontend Tests│
    │ - PHPUnit     │          │ - Lint        │
    │ - Feature     │          │ - Vitest      │
    │ - Unit        │          │ - Build       │
    └───────┬───────┘          └───────┬───────┘
            │                           │
            └─────────────┬─────────────┘
                          │
                          ▼ (all pass)
                   ┌──────────────┐
                   │ Docker Build │
                   │  (on main)   │
                   └──────┬───────┘
                          │
                   ┌──────▼───────┐
                   │   Deploy     │
                   │  (on main)   │
                   └──────────────┘
```

## Alternative: GitLab CI

```yaml
# .gitlab-ci.yml
stages:
  - test
  - build
  - deploy

variables:
  MYSQL_DATABASE: tickets_test
  MYSQL_ROOT_PASSWORD: root

backend-test:
  stage: test
  image: php:8.4-cli
  services:
    - mariadb:11
  script:
    - apt update && apt install -y libmariadb-dev zip unzip git
    - docker-php-ext-install pdo_mysql
    - curl -sS https://getcomposer.org/installer | php
    - php composer.phar install --no-interaction
    - cp .env.example .env
    - php artisan key:generate
    - php artisan migrate --env=testing
    - php artisan test

frontend-test:
  stage: test
  image: node:22
  script:
    - npm ci
    - npm run lint
    - npm test -- --run
    - npm run build

deploy:
  stage: deploy
  only:
    - main
  script:
    - apt update && apt install -y rsync
    - rsync -avz --delete --exclude='.env' --exclude='storage' ./ user@prod:/var/www/tickets
    - ssh user@prod "cd /var/www/tickets && composer install --no-dev && npm ci && npm run build && php artisan migrate --force && php artisan config:cache && php artisan route:cache"
```

## Secrets Management

| Secret | Usage | Source |
|--------|-------|--------|
| `DEPLOY_HOST` | Server IP/domain | GitHub Secrets |
| `DEPLOY_USER` | SSH username | GitHub Secrets |
| `DEPLOY_SSH_KEY` | Private SSH key | GitHub Secrets |
| `DB_PASSWORD` | Database password | Environment file |
| `JWT_SECRET` | JWT signing key | Environment file |
