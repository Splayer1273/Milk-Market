# API Documentation

Base URL: `http://localhost:4000/api/v1`

## Response Format

All responses follow this structure:

```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "pagination": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 },
  "errors": { "field": ["error message"] }
}
```

## Authentication

All protected routes require: `Authorization: Bearer <access_token>`

### POST /auth/register
Register a new user.

**Body:** `{ name, mobile, password, email?, role? }`

### POST /auth/login
**Body:** `{ mobile, password }`

**Response:** `{ user, accessToken, refreshToken }`

### POST /auth/refresh
**Body:** `{ refreshToken }` or cookie

### POST /auth/logout
### POST /auth/forgot-password
**Body:** `{ mobile }`

### POST /auth/reset-password
**Body:** `{ mobile, otp, newPassword }`

### GET /auth/profile
### PATCH /auth/preferences
**Body:** `{ darkMode: boolean }`

---

## Customers (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /customers | List with search, filters, pagination |
| GET | /customers/export | Export all customers |
| GET | /customers/:id | Get customer |
| POST | /customers | Create customer |
| PUT | /customers/:id | Update customer |
| PATCH | /customers/:id/suspend | Suspend customer |
| PATCH | /customers/:id/pause | Pause delivery |
| PATCH | /customers/:id/resume | Resume delivery |
| DELETE | /customers/:id | Soft delete |

**Query params:** `page`, `limit`, `search`, `status`, `routeId`, `area`

---

## Workers (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /workers | List workers |
| GET | /workers/:id | Get worker with attendance & salary |
| POST | /workers | Create worker |
| PUT | /workers/:id | Update worker |
| PATCH | /workers/:id/route | Assign route |
| POST | /workers/:id/attendance | Mark attendance |
| POST | /workers/:id/salary | Generate salary |
| DELETE | /workers/:id | Soft delete |

---

## Vendors (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /vendors | List vendors |
| GET | /vendors/:id | Get vendor with ledger |
| POST | /vendors | Create vendor |
| PUT | /vendors/:id | Update vendor |
| POST | /vendors/:id/payments | Record payment |
| DELETE | /vendors/:id | Soft delete |

---

## Products (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /products | List products |
| GET | /products/low-stock | Low stock alerts |
| GET | /products/:id | Get product |
| POST | /products | Create product |
| PUT | /products/:id | Update product |
| DELETE | /products/:id | Soft delete |

---

## Purchases (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /purchases | List purchases |
| POST | /purchases | Create purchase (updates stock) |
| POST | /purchases/returns | Purchase return |

---

## Deliveries

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /deliveries | All | List deliveries |
| GET | /deliveries/my | Worker | Worker's deliveries |
| POST | /deliveries/generate | Owner | Generate daily sheet |
| PATCH | /deliveries/:id/status | All | Update status |
| PATCH | /deliveries/:id/assign | Owner | Assign worker |

**Status values:** `PENDING`, `DELIVERED`, `MISSED`, `CANCELLED`

---

## Billing

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /billing | List bills |
| GET | /billing/:id | Get bill |
| GET | /billing/:id/pdf | Download PDF |
| POST | /billing/generate | Generate bill(s) |
| POST | /billing/:id/send | Send via WhatsApp |

**Billing formula:** `Monthly Bill = Quantity × Price × Delivery Days`

**Generate body:** `{ month, year, customerId? }` — omit customerId for all customers

---

## Payments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /payments | List payments (Owner) |
| POST | /payments/create-order | Create Razorpay order |
| POST | /payments/verify | Verify payment |
| POST | /payments/webhook | Razorpay webhook |

---

## Reports (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /reports/dashboard | Owner dashboard stats |
| GET | /reports/daily-delivery | Daily delivery report |
| GET | /reports/monthly-revenue | Monthly revenue |
| GET | /reports/monthly-expenses | Monthly expenses |
| GET | /reports/profit | Profit report |
| GET | /reports/customer-outstanding | Outstanding bills |
| GET | /reports/vendor-outstanding | Vendor outstanding |

---

## Dashboard

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /dashboard/worker | Worker | Today's route, delivery stats, list |
| GET | /dashboard/customer | Customer | Current bill, subscription, recent bills |

---

## Delivery Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /routes | List routes |
| GET | /routes/:id | Route with customers & workers |
| POST | /routes | Create route (Owner/Admin) |
| PATCH | /routes/:id | Update route |
| DELETE | /routes/:id | Soft delete |

---

## Customer self-service

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| PATCH | /customers/me/pause | Customer | Pause milk delivery |
| PATCH | /customers/me/resume | Customer | Resume milk delivery |

---

## Payments (customer)

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | /payments/my | Customer | Payment history for logged-in customer |

---

## Expenses (Owner/Admin)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /expenses | List expenses |
| GET | /expenses/:id | Get expense |
| POST | /expenses | Create expense |
| PUT | /expenses/:id | Update expense |
| DELETE | /expenses/:id | Soft delete |

**Categories:** `VENDOR_PAYMENT`, `SALARY`, `FUEL`, `VEHICLE_MAINTENANCE`, `MISC`

---

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not found |
| 409 | Conflict |
| 422 | Validation error |
| 500 | Server error |
