# Milk Distribution & Delivery Management System

Production-ready SaaS platform for milk distribution businesses — inventory, deliveries, billing, payments, and notifications.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, Tailwind CSS, ShadCN UI, TanStack Query |
| Backend | Node.js, Express, TypeScript, Prisma |
| Database | PostgreSQL |
| Cache / Queue | Redis, BullMQ |
| Payments | Razorpay |
| Notifications | WhatsApp Cloud API, Twilio SMS |

## Quick Start

### Prerequisites

- Node.js 20 LTS
- Docker & Docker Compose (recommended)
- PostgreSQL 16+ and Redis 7+ (if not using Docker)

### 1. Start infrastructure

```bash
docker compose up -d postgres redis
```

### 2. Backend

```bash
cd server
cp .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

API runs at `http://localhost:4000`

### 3. Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`

### Demo credentials (after seed)

| Role | Mobile | Password |
|------|--------|----------|
| Owner | 9999999999 | Owner@123 |
| Worker | 8888888888 | Worker@123 |
| Customer | 7777777777 | Customer@123 |

## Project Structure

```
milk/
├── client/          # React frontend (Vite)
├── server/          # Express API
├── docs/            # API docs, ER diagram, deployment
├── docker-compose.yml
└── README.md
```

## Documentation

- [API Documentation](docs/API.md)
- [Database Schema & ER Diagram](docs/DATABASE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Third-Party Integrations](docs/INTEGRATIONS.md)

## Scripts

```bash
# Root (run from server/)
npm run dev          # Start API with hot reload
npm run build        # Build API
npm run test         # Run tests
npm run db:migrate   # Apply migrations
npm run db:seed      # Seed demo data

# Client
npm run dev          # Start Vite dev server
npm run build        # Production build
npm run preview      # Preview production build
```

## License

Proprietary — Milk Distribution Management System
