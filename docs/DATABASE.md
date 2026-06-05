# Database Schema & ER Diagram

## Overview

PostgreSQL database with UUID primary keys, soft deletes, and audit fields on all core entities.

## Standard Fields

Every table includes:

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| createdAt | DateTime | Record creation timestamp |
| updatedAt | DateTime | Last update timestamp |
| deletedAt | DateTime? | Soft delete timestamp |
| createdBy | UUID? | User who created |
| updatedBy | UUID? | User who last updated |

## ER Diagram

```mermaid
erDiagram
    User ||--o| Customer : "has profile"
    User ||--o| Worker : "has profile"
    User ||--o{ RefreshToken : "has"
    User ||--o{ AuditLog : "creates"
    User ||--o{ Notification : "receives"

    DeliveryRoute ||--o{ Customer : "assigned"
    DeliveryRoute ||--o{ Worker : "assigned"
    DeliveryRoute ||--o{ Delivery : "contains"

    Customer ||--o{ Delivery : "receives"
    Customer ||--o{ Bill : "billed"
    Customer ||--o{ Payment : "pays"
    Customer }o--|| Product : "subscribes"

    Worker ||--o{ Delivery : "delivers"
    Worker ||--o{ Attendance : "tracks"
    Worker ||--o{ SalaryRecord : "earns"

    Vendor ||--o{ Purchase : "supplies"
    Vendor ||--o{ VendorLedgerEntry : "ledger"
    Vendor ||--o{ VendorPayment : "paid"

    Product ||--o{ Purchase : "purchased"
    Product ||--o{ InventoryTransaction : "stock"

    Bill ||--o{ Payment : "paid by"

    User {
        uuid id PK
        string mobile UK
        string email UK
        string passwordHash
        enum role
        boolean isActive
        boolean darkMode
    }

    Customer {
        uuid id PK
        uuid userId FK
        string name
        string mobile UK
        string address
        enum status
        float quantity
        boolean morningDelivery
        boolean eveningDelivery
    }

    Worker {
        uuid id PK
        uuid userId FK UK
        date joiningDate
        float salary
        uuid routeId FK
    }

    Product {
        uuid id PK
        string name
        string brand
        string packetSize
        float purchasePrice
        float sellingPrice
        float stock
    }

    Bill {
        uuid id PK
        string invoiceNumber UK
        uuid customerId FK
        int month
        int year
        float total
        enum status
    }

    Delivery {
        uuid id PK
        uuid customerId FK
        uuid workerId FK
        enum status
        enum slot
        date deliveryDate
    }
```

## Tables

### users
Core authentication table. Roles: `ADMIN`, `OWNER`, `WORKER`, `CUSTOMER`.

### customers
Milk subscription customers with delivery preferences and route assignment.

### workers
Delivery personnel linked to user accounts with salary and route.

### vendors
Milk suppliers with brand list and payment terms.

### products
Milk products with pricing and stock levels.

### purchases / purchase_returns
Vendor purchase records with automatic stock updates.

### inventory_transactions
Audit trail for all stock movements.

### deliveries
Daily delivery records with status tracking.

### bills
Monthly invoices with GST support.

### payments
Razorpay payment records linked to bills.

### expenses
Business expense tracking by category.

### notifications
WhatsApp/SMS/Email delivery log.

### audit_logs
System-wide audit trail for compliance.

## Indexes

- `users.mobile`, `users.role`
- `customers.mobile`, `customers.status`, `customers.routeId`
- `deliveries.deliveryDate`, `deliveries.status`
- `bills.customerId`, `bills.status`, `bills.year+month`
- `payments.status`, `payments.razorpayOrderId`

## Billing Formula

```
subtotal = quantity × unitPrice × deliveryDays
gstAmount = subtotal × (gstRate / 100)  [if GST enabled]
total = subtotal + gstAmount
```
