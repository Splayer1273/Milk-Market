# Deployment Guide

## Architecture

```
┌─────────────┐     ┌─────────────┐     ┌──────────────┐
│   Vercel    │────▶│   Railway   │────▶│  PostgreSQL  │
│  (Frontend) │     │  (Backend)  │     │  (Database)  │
└─────────────┘     └──────┬──────┘     └──────────────┘
                           │
                    ┌──────┴──────┐
                    │    Redis    │
                    │  (BullMQ)   │
                    └─────────────┘
```

## Prerequisites

- GitHub repository
- Vercel account
- Railway account (or AWS EC2)
- PostgreSQL database
- Redis instance
- Domain name (optional)

---

## Docker (Local / Self-hosted)

```bash
# Clone and configure
git clone <repo-url>
cd milk
cp server/.env.example server/.env
cp client/.env.example client/.env

# Start all services
docker compose up -d

# Run migrations and seed
docker compose exec server npx prisma migrate deploy
docker compose exec server npm run db:seed
```

Access:
- Frontend: http://localhost:5173
- API: http://localhost:4000/api/v1/health

---

## Backend — Railway

1. Create new Railway project
2. Add PostgreSQL and Redis plugins
3. Connect GitHub repo, set root directory to `server`
4. Set environment variables:

```env
NODE_ENV=production
PORT=4000
DATABASE_URL=<from-railway-postgres>
REDIS_URL=<from-railway-redis>
JWT_ACCESS_SECRET=<generate-32+-char-secret>
JWT_REFRESH_SECRET=<generate-32+-char-secret>
CORS_ORIGIN=https://your-app.vercel.app
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
WHATSAPP_API_TOKEN=
TWILIO_ACCOUNT_SID=
AWS_ACCESS_KEY_ID=
AWS_S3_BUCKET=
```

5. Set build command: `npm run build && npx prisma generate`
6. Set start command: `npx prisma migrate deploy && node dist/index.js`

---

## Frontend — Vercel

1. Import GitHub repo to Vercel
2. Set root directory to `client`
3. Framework preset: Vite
4. Environment variables:

```env
VITE_API_URL=https://your-api.railway.app/api/v1
```

5. Deploy

---

## AWS EC2 (Alternative Backend)

```bash
# On EC2 instance
sudo apt update && sudo apt install -y docker.io docker-compose nginx
git clone <repo-url> && cd milk

# Configure nginx reverse proxy
sudo cp docs/nginx.conf /etc/nginx/sites-available/milk
sudo ln -s /etc/nginx/sites-available/milk /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

docker compose up -d
```

---

## GitHub Actions CI/CD

Create `.github/workflows/ci.yml`:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_USER: milk
          POSTGRES_PASSWORD: milk_password
          POSTGRES_DB: milk_db
        ports: ['5432:5432']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: cd server && npm ci && npx prisma generate && npm test
      - run: cd client && npm ci && npm run build
```

---

## Post-Deployment Checklist

- [ ] Database migrations applied
- [ ] Seed data loaded (first deploy only)
- [ ] Environment variables set
- [ ] CORS origin configured
- [ ] Razorpay webhook URL set: `https://api.example.com/api/v1/payments/webhook`
- [ ] WhatsApp webhook configured
- [ ] SSL certificates active
- [ ] Health check passing: `/api/v1/health`
- [ ] Backup schedule configured for PostgreSQL

---

## Backup Strategy

```bash
# Daily PostgreSQL backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup_*.sql s3://your-bucket/backups/
```

Schedule via cron or Railway cron job.
