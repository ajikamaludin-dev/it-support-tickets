# 13. Deployment Plan

## Build Process

```bash
# === Step 1: Install PHP dependencies ===
composer install --no-dev --optimize-autoloader

# === Step 2: Install Node dependencies & build frontend ===
npm ci
npm run build    # outputs to public/build/

# === Step 3: Laravel optimizations ===
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan event:cache

# === Step 4: Run database migrations ===
php artisan migrate --force

# === Step 5: Start queue worker ===
# (managed by supervisor, not run manually)
php artisan queue:work --daemon --tries=3
```

## Environment Variables

```
APP_NAME="IT Support Dashboard"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://tickets.example.com

DB_CONNECTION=mariadb
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=tickets
DB_USERNAME=tickets_user
DB_PASSWORD=secure_password

JWT_SECRET=your-256-bit-hex-secret
JWT_TTL=900
JWT_REFRESH_TTL=604800

QUEUE_CONNECTION=redis
REDIS_HOST=127.0.0.1
REDIS_PASSWORD=null
REDIS_PORT=6379

MAIL_MAILER=smtp
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USERNAME=notifications@example.com
MAIL_PASSWORD=secure
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=noreply@example.com
MAIL_FROM_NAME="IT Support"

SESSION_DRIVER=file
CACHE_DRIVER=file
FILESYSTEM_DISK=local
```

## Option 1: Bare Metal VPS

### Prerequisites
- Ubuntu 24.04 LTS
- 2GB RAM minimum (4GB recommended)
- Domain pointing to server IP

### Installation Script

```bash
# System update
apt update && apt upgrade -y

# Install required packages
apt install -y nginx mariadb-server php8.4-fpm php8.4-mysql \
  php8.4-xml php8.4-mbstring php8.4-curl php8.4-bcmath \
  php8.4-redis redis-server supervisor git unzip curl cron

# Install Composer
curl -sS https://getcomposer.org/installer | php
mv composer.phar /usr/local/bin/composer

# Install Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

# Configure MariaDB
mysql_secure_installation
mysql -u root -p -e "CREATE DATABASE tickets;"
mysql -u root -p -e "CREATE USER 'tickets_user'@'localhost' IDENTIFIED BY 'secure_password';"
mysql -u root -p -e "GRANT ALL ON tickets.* TO 'tickets_user'@'localhost';"

# Clone application
git clone https://github.com/company/tickets /var/www/tickets
cd /var/www/tickets

# Set permissions
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

# Environment setup
cp .env.example .env
# EDIT .env with production values (DB, JWT, etc.)
php artisan key:generate

# Build (as www-data or with proper permissions)
sudo -u www-data composer install --no-dev --optimize-autoloader
sudo -u www-data npm ci && npm run build
sudo -u www-data php artisan config:cache
sudo -u www-data php artisan route:cache
sudo -u www-data php artisan view:cache

# Run migrations
sudo -u www-data php artisan migrate --force

# Nginx configuration (see below)

# SSL (Let's Encrypt)
apt install -y certbot python3-certbot-nginx
certbot --nginx -d tickets.example.com

# Configure Supervisor for queue
cat > /etc/supervisor/conf.d/tickets-queue.conf << 'EOF'
[program:tickets-queue]
process_name=%(program_name)s_%(process_num)02d
command=php /var/www/tickets/artisan queue:work --sleep=3 --tries=3 --max-time=3600
autostart=true
autorestart=true
stopasgroup=true
killasgroup=true
user=www-data
numprocs=2
redirect_stderr=true
stdout_logfile=/var/www/tickets/storage/logs/queue-worker.log
stopwaitsecs=3600
EOF

supervisorctl reread && supervisorctl update && supervisorctl start all

# Set up cron for scheduled tasks
echo "* * * * * cd /var/www/tickets && php artisan schedule:run >> /dev/null 2>&1" | crontab -u www-data -

# Configure firewall
ufw allow 22
ufw allow 80
ufw allow 443
ufw enable
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name tickets.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name tickets.example.com;

    root /var/www/tickets/public;
    index index.php;

    ssl_certificate /etc/letsencrypt/live/tickets.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tickets.example.com/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Static assets - long-term cache
    location /build/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # Favicon and robots
    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    # API routes - proxy to PHP
    location /api/ {
        try_files $uri /index.php?$query_string;
    }

    # Health check
    location /up {
        try_files $uri /index.php?$query_string;
    }

    # SPA fallback - all other routes
    location / {
        try_files $uri $uri/ /index.php?$query_string;

        # Don't cache HTML
        add_header Cache-Control "no-store, no-cache, must-revalidate";
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.4-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        fastcgi_hide_header X-Powered-By;
    }

    # Deny access to hidden files
    location ~ /\.(?!well-known).* {
        deny all;
    }

    # Deny access to sensitive directories
    location ~ ^/(storage/app|storage/framework|bootstrap|cache|config|database|resources|routes|tests) {
        deny all;
    }

    # Gzip
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/json application/javascript image/svg+xml;
}
```

## Option 2: Docker Deployment

### Dockerfile

```dockerfile
# === Stage 1: Build frontend ===
FROM node:22-alpine AS frontend
WORKDIR /app
COPY resources/js/package.json resources/js/package-lock.json ./
RUN npm ci
COPY resources/js/ .
RUN npm run build

# === Stage 2: Build backend ===
FROM php:8.4-fpm-alpine AS backend

RUN apk add --no-cache \
    mariadb-client \
    libzip-dev \
    zip \
    unzip \
    git \
    && docker-php-ext-install pdo_mysql zip

# Install Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

# Copy application files
COPY --chown=www-data:www-data . .

# Copy built frontend assets
COPY --from=frontend --chown=www-data:www-data /app/public/build/ public/build/

# Install PHP dependencies
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Laravel optimizations
RUN php artisan config:cache && \
    php artisan route:cache && \
    php artisan view:cache

EXPOSE 9000
CMD ["php-fpm"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    image: tickets-app:latest
    restart: unless-stopped
    depends_on:
      mariadb:
        condition: service_healthy
      redis:
        condition: service_started
    environment:
      APP_ENV: production
      APP_DEBUG: false
      APP_URL: https://tickets.example.com
      DB_CONNECTION: mariadb
      DB_HOST: mariadb
      DB_PORT: 3306
      DB_DATABASE: tickets
      DB_USERNAME: tickets_user
      DB_PASSWORD: "${DB_PASSWORD}"
      JWT_SECRET: "${JWT_SECRET}"
      QUEUE_CONNECTION: redis
      REDIS_HOST: redis
      REDIS_PORT: 6379
    volumes:
      - storage_data:/var/www/storage
    networks:
      - tickets-network

  queue:
    image: tickets-app:latest
    restart: unless-stopped
    depends_on:
      mariadb:
        condition: service_healthy
      redis:
        condition: service_started
    command: php artisan queue:work --sleep=3 --tries=3 --max-time=3600
    environment:
      APP_ENV: production
      APP_DEBUG: false
      DB_CONNECTION: mariadb
      DB_HOST: mariadb
      DB_PORT: 3306
      DB_DATABASE: tickets
      DB_USERNAME: tickets_user
      DB_PASSWORD: "${DB_PASSWORD}"
      JWT_SECRET: "${JWT_SECRET}"
      QUEUE_CONNECTION: redis
      REDIS_HOST: redis
      REDIS_PORT: 6379
    volumes:
      - storage_data:/var/www/storage
    networks:
      - tickets-network

  scheduler:
    image: tickets-app:latest
    restart: unless-stopped
    depends_on:
      mariadb:
        condition: service_healthy
    command: >
      sh -c "while true; do php artisan schedule:run; sleep 60; done"
    environment:
      APP_ENV: production
      DB_CONNECTION: mariadb
      DB_HOST: mariadb
      DB_PORT: 3306
      DB_DATABASE: tickets
      DB_USERNAME: tickets_user
      DB_PASSWORD: "${DB_PASSWORD}"
      JWT_SECRET: "${JWT_SECRET}"
    volumes:
      - storage_data:/var/www/storage
    networks:
      - tickets-network

  nginx:
    image: nginx:1.27-alpine
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - app
    volumes:
      - ./docker/nginx.conf:/etc/nginx/conf.d/default.conf
      - storage_data:/var/www/storage:ro
      - ./ssl:/etc/nginx/ssl:ro
    networks:
      - tickets-network

  mariadb:
    image: mariadb:11
    restart: unless-stopped
    environment:
      MYSQL_ROOT_PASSWORD: "${DB_ROOT_PASSWORD}"
      MYSQL_DATABASE: tickets
      MYSQL_USER: tickets_user
      MYSQL_PASSWORD: "${DB_PASSWORD}"
    volumes:
      - mariadb_data:/var/lib/mysql
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - tickets-network

  redis:
    image: redis:7-alpine
    restart: unless-stopped
    volumes:
      - redis_data:/data
    networks:
      - tickets-network

volumes:
  storage_data:
  mariadb_data:
  redis_data:

networks:
  tickets-network:
    driver: bridge
```

### docker/nginx.conf

```nginx
server {
    listen 80;
    server_name tickets.example.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name tickets.example.com;

    root /var/www/public;
    index index.php;

    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;

    # Security headers (same as bare metal config)
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    location /build/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    location /api/ {
        try_files $uri /index.php?$query_string;
    }

    location / {
        try_files $uri $uri/ /index.php?$query_string;
        add_header Cache-Control "no-store, no-cache, must-revalidate";
    }

    location ~ \.php$ {
        fastcgi_pass app:9000;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\. {
        deny all;
    }
}
```

## SSL / Certificates

- Use Let's Encrypt for bare metal: `certbot --nginx -d tickets.example.com`
- For Docker: mount certs as volume or use Traefik with auto-ACME
- Auto-renewal: Let's Encrypt certs valid 90 days, auto-renew via cron/systemd timer

## Backup Strategy

```bash
# Daily database backup (cron: 0 2 * * *)
mysqldump -u root tickets > /backups/tickets_$(date +\%F).sql
gzip /backups/tickets_$(date +\%F).sql
find /backups -name "*.sql.gz" -mtime +30 -delete

# Off-site sync (optional)
rsync -avz /backups/ user@backup-server:/backups/tickets/

# Application files backup
# ~/.env, storage/app, storage/logs
tar -czf /backups/tickets_files_$(date +\%F).tar.gz \
  /var/www/tickets/.env \
  /var/www/tickets/storage/app \
  /var/www/tickets/storage/logs
```

## Monitoring

- Laravel Pulse for real-time application monitoring
- Nginx access/error log parsing (goaccess or similar)
- Queue worker health via supervisor status
- MariaDB slow query log for performance issues
- Uptime monitoring via external service (Pingdom, UptimeRobot, etc.)
