# Folder Structure

```
milk/
├── client/                          # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/              # Sidebar, BottomNav, Header
│   │   │   ├── shared/              # StatCard, PageTransition
│   │   │   └── ui/                  # Button, Input, Card, Table, Sheet
│   │   ├── config/                  # Navigation config
│   │   ├── contexts/                # AuthContext
│   │   ├── features/
│   │   │   ├── auth/pages/
│   │   │   ├── dashboard/pages/
│   │   │   ├── customers/pages/
│   │   │   ├── workers/pages/
│   │   │   ├── vendors/pages/
│   │   │   ├── inventory/pages/
│   │   │   ├── deliveries/pages/
│   │   │   ├── billing/pages/
│   │   │   ├── payments/pages/
│   │   │   ├── reports/pages/
│   │   │   └── profile/pages/
│   │   ├── hooks/
│   │   ├── lib/                     # Utils, constants
│   │   ├── routes/                  # Route config, guards
│   │   ├── services/                # API services
│   │   │   ├── api/client.js
│   │   │   └── mocks/
│   │   └── styles/globals.css
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
│
├── server/                          # Express backend
│   ├── prisma/
│   │   ├── schema.prisma            # Database schema
│   │   ├── seed.ts                  # Demo data
│   │   └── migrations/
│   ├── src/
│   │   ├── config/                  # env, database, redis, logger
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── customers/
│   │   │   ├── workers/
│   │   │   ├── vendors/
│   │   │   ├── products/
│   │   │   ├── purchases/
│   │   │   ├── deliveries/
│   │   │   ├── billing/
│   │   │   ├── payments/
│   │   │   ├── reports/
│   │   │   └── expenses/
│   │   ├── notifications/
│   │   │   ├── whatsapp/
│   │   │   └── sms/
│   │   ├── jobs/
│   │   │   ├── queues/
│   │   │   └── workers/
│   │   ├── shared/
│   │   │   ├── middleware/
│   │   │   └── utils/
│   │   ├── routes/index.ts
│   │   └── index.ts
│   ├── tests/
│   ├── Dockerfile
│   └── package.json
│
├── docs/
│   ├── API.md
│   ├── DATABASE.md
│   ├── DEPLOYMENT.md
│   ├── ARCHITECTURE.md
│   ├── INTEGRATIONS.md
│   └── FOLDER_STRUCTURE.md
│
├── docker-compose.yml
└── README.md
```

## Module Structure Pattern

Each backend module contains:

```
module/
├── module.controller.ts    # HTTP request handlers
├── module.service.ts       # Business logic + repository
├── module.validator.ts     # Zod validation schemas
└── module.routes.ts        # Express route definitions
```

Each frontend feature contains:

```
feature/
├── pages/FeaturePage.jsx   # Main page component
├── components/             # Feature-specific components
├── hooks/                  # Custom hooks
└── services/               # API calls (in src/services/)
```
