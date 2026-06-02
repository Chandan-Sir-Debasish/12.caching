# Caching Project - Microservices Architecture

## Overview
This project demonstrates **Advanced Caching** patterns using Nginx and multiple microservices. It showcases cache invalidation, distributed caching, cache warming, and TTL management across a complex microservices ecosystem.

## Project Structure
```
9.Caching/
├── frontend/              # Web application
├── auth-service/          # Authentication service
├── user-service/          # User management
├── product-service/       # Product catalog
├── order-service/         # Order processing
├── payment-service/       # Payment processing
├── notification-service/  # Notification service
├── inventory-service/     # Inventory management
├── nginx/                 # Nginx caching config
└── docker-compose.yml     # Docker Compose setup
```

## Components

### 1. **Microservices** (8 services)

#### Authentication Service
- JWT token generation and validation
- User credentials verification
- Session management
- Cache: Non-cacheable (sensitive data)

#### User Service
- User profile management
- User data retrieval
- Cache: Profile data (30 min TTL)

#### Product Service
- Product catalog management
- Product search and filtering
- Cache: Product data (1 hour TTL)

#### Order Service
- Order creation and management
- Order history
- Cache: Order list (10 min TTL), Order details (5 min TTL)

#### Payment Service
- Payment processing
- Payment history
- Cache: Payment status (5 min TTL)

#### Inventory Service
- Stock management
- Product availability
- Cache: Stock levels (2 min TTL)

#### Notification Service
- Send notifications
- Notification history
- Cache: Notification templates (1 day TTL)

### 2. **Frontend**
- Web application
- Communicates with services through Nginx
- Browser-side caching

### 3. **Nginx Caching Layer**
- Proxy caching
- Cache purging
- Cache warming
- TTL management
- Cache key customization

## Architecture Diagram

```
┌─────────────────────────────────────────────────┐
│     Client Browser with Browser Cache           │
└────────────────────┬────────────────────────────┘
                     │ HTTP Request
                     ▼
    ┌────────────────────────────────────────────┐
    │  Nginx HTTP Caching Layer                  │
    ├────────────────────────────────────────────┤
    │ Cache Zones:                               │
    │ - user_cache: /users/*                     │
    │ - product_cache: /products/*               │
    │ - order_cache: /orders/*                   │
    │ - payment_cache: /payments/*               │
    │ - inventory_cache: /inventory/*            │
    │                                            │
    │ Features:                                  │
    │ - Conditional caching                      │
    │ - Cache invalidation                       │
    │ - Stale cache serving                      │
    │ - Background revalidation                  │
    └────┬───────────┬───────────┬───────────┬──┘
         │           │           │           │
         ▼           ▼           ▼           ▼
    ┌─────────┐ ┌────────┐ ┌────────┐ ┌──────────┐
    │ Auth    │ │ User   │ │Product │ │ Order    │
    │Service  │ │Service │ │Service │ │ Service  │
    └─────────┘ └────────┘ └────────┘ └──────────┘
         │           │           │           │
         └─────────┬─┴───────┬───┴─────┬─────┘
                   │         │         │
             ┌─────┘         │         └──────┐
             ▼               ▼                ▼
        ┌──────────┐  ┌──────────┐  ┌──────────────┐
        │Payment   │  │Inventory │  │Notification │
        │Service   │  │Service   │  │Service       │
        └──────────┘  └──────────┘  └──────────────┘
```

## Setup & Usage

### Prerequisites
- Docker
- Docker Compose

### Run the Project
```bash
cd 9.Caching
docker-compose up -d
```

### Access Services

#### Frontend
```
http://localhost:3000
```

#### Services
```
Auth:         http://localhost/auth
Users:        http://localhost/users
Products:     http://localhost/products
Orders:       http://localhost/orders
Payments:     http://localhost/payments
Inventory:    http://localhost/inventory
Notifications: http://localhost/notifications
```

### Stop the Project
```bash
docker-compose down
```

## Key Features
✅ Multi-level caching (browser + Nginx + application)  
✅ Cache invalidation strategies  
✅ TTL management per service  
✅ Cache warming  
✅ Stale cache serving  
✅ Cache key customization  
✅ Conditional requests (ETag, Last-Modified)  
✅ Cache statistics  

## Caching Configuration

### Cache Zones Definition
```nginx
# Define cache zones
proxy_cache_path /var/cache/nginx/user levels=1:2 keys_zone=user_cache:10m max_size=1g inactive=30m;
proxy_cache_path /var/cache/nginx/product levels=1:2 keys_zone=product_cache:20m max_size=2g inactive=60m;
proxy_cache_path /var/cache/nginx/order levels=1:2 keys_zone=order_cache:10m max_size=500m inactive=10m;
proxy_cache_path /var/cache/nginx/payment levels=1:2 keys_zone=payment_cache:5m max_size=100m inactive=5m;
proxy_cache_path /var/cache/nginx/inventory levels=1:2 keys_zone=inventory_cache:5m max_size=200m inactive=2m;
```

### User Service Caching
```nginx
location /users/ {
    proxy_cache user_cache;
    proxy_cache_valid 200 30m;
    proxy_cache_valid 404 5m;
    proxy_cache_key "$scheme$request_method$host$request_uri";
    proxy_cache_use_stale error timeout http_500 http_502 http_503 http_504;
    add_header X-Cache-Status $upstream_cache_status;
    proxy_pass http://user-service:8001;
}
```

### Product Service Caching (Long TTL)
```nginx
location /products/ {
    proxy_cache product_cache;
    proxy_cache_valid 200 1h;
    proxy_cache_valid 404 30m;
    proxy_cache_bypass $http_pragma $http_authorization;
    proxy_no_cache $http_authorization;
    add_header X-Cache-Status $upstream_cache_status;
    proxy_pass http://product-service:8002;
}
```

### Order Service Caching (Short TTL)
```nginx
location /orders/ {
    proxy_cache order_cache;
    proxy_cache_valid 200 10m;
    proxy_cache_valid 404 5m;
    # Don't cache for authenticated users
    proxy_cache_bypass $http_authorization;
    proxy_no_cache $http_authorization;
    add_header X-Cache-Status $upstream_cache_status;
    proxy_pass http://order-service:8003;
}
```

### Payment Service Caching (Very Short TTL)
```nginx
location /payments/ {
    proxy_cache payment_cache;
    proxy_cache_valid 200 5m;
    proxy_cache_valid 404 2m;
    proxy_cache_bypass $http_authorization;
    proxy_no_cache $http_authorization;
    add_header X-Cache-Status $upstream_cache_status;
    proxy_pass http://payment-service:8004;
}
```

## Cache Invalidation Strategies

### Purge Cache
```nginx
location ~ /purge(/.*) {
    proxy_cache_purge user_cache product_cache order_cache payment_cache inventory_cache $scheme$proxy_host$1;
}
```

### Usage
```bash
# Purge user cache
curl -X GET http://localhost/purge/users/123

# Purge product cache
curl -X GET http://localhost/purge/products/456

# Purge all order cache
curl -X GET http://localhost/purge/orders
```

### Cache Bypass
```nginx
# Force fresh data (bypass cache)
if ($http_x_cache_bypass = "true") {
    set $skip_cache 1;
}

location /users/ {
    proxy_cache_bypass $skip_cache;
    proxy_no_cache $skip_cache;
}
```

### Conditional Requests
```nginx
# Support If-None-Match (ETag)
proxy_cache_revalidate on;
proxy_cache_min_uses 3;
proxy_cache_use_stale error timeout http_500 http_502 http_503 http_504;
```

## Cache Warming

### Preload Cache
```bash
#!/bin/bash
# Cache warming script
for i in {1..10}; do
  curl http://localhost/users/$i
  curl http://localhost/products/$i
done
```

### Nginx Background Update
```nginx
location /products/ {
    proxy_cache product_cache;
    proxy_cache_valid 200 1h;
    proxy_cache_background_update on;
    proxy_cache_lock on;
    proxy_pass http://product-service:8002;
}
```

## Cache Headers

### Browser Cache Control
```nginx
# For products (cacheable for 1 hour)
location /products/ {
    add_header Cache-Control "public, max-age=3600";
    proxy_pass http://product-service:8002;
}

# For sensitive data (don't cache)
location /auth/ {
    add_header Cache-Control "private, no-cache, no-store";
    proxy_pass http://auth-service:8000;
}
```

### ETag Support
```nginx
location /orders/ {
    proxy_cache order_cache;
    # Preserve ETag from backend
    proxy_pass_header ETag;
    proxy_pass http://order-service:8003;
}
```

## Monitoring Caching

### View Cache Status
```bash
# Check cache size
du -sh /var/cache/nginx/*

# Monitor cache activity
watch -n 1 'find /var/cache/nginx -type f | wc -l'
```

### Cache Metrics in Responses
```bash
# Check cache hit/miss
curl -i http://localhost/products/1

# Look for X-Cache-Status header:
# HIT - Cache hit
# MISS - Cache miss
# EXPIRED - Cache expired
# STALE - Using stale cache
```

### Nginx Stats API (with ngx_http_stub_status)
```nginx
location /nginx_status {
    stub_status on;
    access_log off;
    allow 127.0.0.1;
    deny all;
}
```

## Troubleshooting

### Cache Not Working
```bash
# Check if caching is enabled
curl -i -H "X-Cache-Bypass: true" http://localhost/products/1

# Check cache directory
docker-compose exec nginx ls -la /var/cache/nginx/

# Check nginx logs
docker-compose logs nginx | grep cache
```

### High Cache Miss Rate
- Check cache key configuration
- Verify cache zones size
- Check TTL settings
- Monitor backend changes

### Cache Memory Issues
- Reduce cache zone size
- Lower inactive timeout
- Implement cache eviction
- Monitor memory usage

## Performance Tuning

### Buffer Settings
```nginx
proxy_buffer_size 4k;
proxy_buffers 8 4k;
proxy_busy_buffers_size 8k;
```

### Connection Pooling
```nginx
upstream user-service {
    server user-service:8001;
    keepalive 32;
}

proxy_http_version 1.1;
proxy_set_header Connection "";
```

### Worker Processes
```nginx
worker_processes auto;
worker_rlimit_nofile 65535;
```

## Cache Statistics Collection

### Query Cache Hits
```bash
# From inside container
tail -f /var/log/nginx/access.log | grep "HIT"
tail -f /var/log/nginx/access.log | grep "MISS"
```

### Cache Efficiency
```bash
#!/bin/bash
# Calculate hit ratio
hits=$(grep "HIT" access.log | wc -l)
total=$(wc -l access.log)
echo "Hit ratio: $((hits * 100 / total))%"
```

## Best Practices

### 1. Appropriate TTL Selection
- Short-lived data: 2-5 minutes
- Medium data: 10-30 minutes
- Long-lived data: 1+ hours

### 2. Cache Key Strategy
- Include user ID for user-specific data
- Include version info for versioned APIs
- Include query parameters

### 3. Cache Invalidation
- Use purge for immediate updates
- Use short TTL for frequently changing data
- Use background revalidation for heavy loads

### 4. Security
- Don't cache sensitive data
- Use authentication bypass
- Implement rate limiting

### 5. Monitoring
- Track hit/miss ratios
- Monitor cache size
- Alert on cache issues

## Next Steps
- Implement distributed caching (Redis)
- Add cache statistics dashboard
- Implement smart cache invalidation
- Set up cache preloading
- Add cache warming strategies
- Implement cache sharding
- Set up cache monitoring and alerts

---

**Tech Stack:** Nginx, Redis (optional), Node.js/Express, Docker, Docker Compose
