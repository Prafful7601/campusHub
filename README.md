# CampusHub

CampusHub is a multi-campus services platform for university ecosystems. The backend in this repository is designed as a NestJS monolith with modular boundaries, PostgreSQL as the system of record, Redis for hot-path caching and delivery assignment state, S3 for print file uploads, Razorpay for payments, and Firebase Cloud Messaging for push notifications.

## System Architecture

```mermaid
flowchart LR
    A[React Native App] --> B[API Gateway / NestJS Backend]
    B --> C[(PostgreSQL / AWS RDS)]
    B --> D[(Redis Cache)]
    B --> E[S3 Print Storage]
    B --> F[Razorpay]
    B --> G[Firebase Cloud Messaging]

    subgraph Backend Modules
      B1[Auth]
      B2[Users]
      B3[Campuses & Zones]
      B4[Vendors & Catalog]
      B5[Orders]
      B6[Deliveries]
      B7[Print Service]
      B8[Doctor Availability]
      B9[Wallet & Payments]
      B10[Admin Analytics]
    end

    B --> B1
    B --> B2
    B --> B3
    B --> B4
    B --> B5
    B --> B6
    B --> B7
    B --> B8
    B --> B9
    B --> B10
```

## Backend Structure

```text
backend/
├── Dockerfile
├── package.json
├── src/
│   ├── app.module.ts
│   ├── common/
│   ├── config/
│   ├── database/
│   ├── integrations/
│   └── modules/
│       ├── admin/
│       ├── auth/
│       ├── campuses/
│       ├── deliveries/
│       ├── doctor/
│       ├── notifications/
│       ├── orders/
│       ├── print/
│       ├── products/
│       ├── users/
│       ├── vendors/
│       └── wallet/
docs/
infra/
mobile/
schema/
```

## Key Design Decisions

- Multi-campus isolation is implemented through `campus_id` across operational tables.
- Delivery routing is zone-aware, not map-coordinate dependent, which fits closed-campus logistics.
- Print uploads use signed S3 URLs so the API never proxies large files.
- Wallet and Razorpay are both supported in the same order flow.
- Vendor, order, delivery, and doctor availability reads are cacheable via Redis.

## Supporting Docs

- [Architecture notes](./docs/system-architecture.md)
- [API routes](./docs/api-routes.md)
- [Database schema](./schema/campushub.sql)
- [Mobile screen architecture](./mobile/README.md)
- [Deployment configuration](./docs/deployment.md)
