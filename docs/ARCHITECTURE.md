# Architecture

## System Overview

```mermaid
flowchart TB
    subgraph Client
        Web[React SPA - Vite]
    end

    subgraph API
        Express[Express.js API]
        Auth[JWT Auth Module]
        Modules[Feature Modules]
        Jobs[BullMQ Workers]
    end

    subgraph Data
        PG[(PostgreSQL)]
        Redis[(Redis)]
    end

    subgraph External
        Razorpay[Razorpay]
        WhatsApp[WhatsApp Cloud API]
        Twilio[Twilio SMS]
        S3[AWS S3]
    end

    Web --> Express
    Express --> Auth
    Express --> Modules
    Modules --> PG
    Jobs --> Redis
    Jobs --> PG
    Modules --> Razorpay
    Modules --> WhatsApp
    Modules --> Twilio
    Modules --> S3
```

## Backend Pattern

Each module follows Controller → Service → Repository:

```
modules/customers/
├── customer.controller.ts   # HTTP handlers
├── customer.service.ts      # Business logic
├── customer.validator.ts    # Zod schemas
└── customer.routes.ts       # Route definitions
```

## Middleware Stack

```
Request → Helmet → Compression → CORS → JSON Parser
       → Cookie Parser → Request Logger → Rate Limiter
       → Authentication → Authorization → Validation
       → Controller → Audit Log → Response
       → Error Handler
```

## Frontend Architecture

```
Feature-based structure:
features/customers/
├── pages/CustomersPage.jsx
├── components/
├── hooks/
└── services/

State: React Query (server) + Context API (auth, theme)
Routing: React Router with lazy loading + role guards
```

## Background Jobs

| Queue | Schedule | Purpose |
|-------|----------|---------|
| billing | 1st of month | Auto-generate monthly bills |

## Security Layers

1. JWT access tokens (15min) + refresh tokens (7 days)
2. bcrypt password hashing (12 rounds)
3. Rate limiting (200 req/15min global, 20 auth/15min)
4. Helmet security headers
5. Input validation via Zod
6. Role-based access control
7. Audit logging for sensitive operations
8. Soft deletes for data retention

## Scalability

- Stateless API servers (horizontal scaling)
- Redis for session/queue caching
- PostgreSQL connection pooling via Prisma
- BullMQ for async job processing
- CDN for frontend static assets (Vercel)
