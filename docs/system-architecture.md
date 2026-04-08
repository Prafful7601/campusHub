# CampusHub System Architecture

## High-Level Topology

```mermaid
flowchart TB
    subgraph Client
      RN[React Native App]
      AdminWeb[Admin Dashboard Web or RN Admin Panel]
    end

    subgraph Edge
      Nginx[Nginx Reverse Proxy / TLS]
    end

    subgraph Application
      API[NestJS API]
      Auth[JWT Auth]
      Catalog[Vendor + Catalog]
      Orders[Order Orchestrator]
      Delivery[Delivery Assignment]
      Print[Print Service]
      Doctor[Doctor Availability]
      Wallet[Wallet + Payments]
      Notify[Push Notifications]
    end

    subgraph Data
      PG[(PostgreSQL)]
      Redis[(Redis)]
      S3[(AWS S3)]
    end

    subgraph External
      Razorpay[Razorpay]
      FCM[Firebase Cloud Messaging]
    end

    RN --> Nginx --> API
    AdminWeb --> Nginx
    API --> Auth
    API --> Catalog
    API --> Orders
    API --> Delivery
    API --> Print
    API --> Doctor
    API --> Wallet
    API --> Notify
    Auth --> PG
    Catalog --> PG
    Orders --> PG
    Delivery --> PG
    Print --> PG
    Doctor --> PG
    Wallet --> PG
    API --> Redis
    Print --> S3
    Wallet --> Razorpay
    Notify --> FCM
```

## Module Responsibilities

- `Auth`: registration, login, JWT token issuance, role-aware access control.
- `Users`: student, vendor-operator, delivery-partner, and admin profiles.
- `Campuses`: future-ready multi-campus model, including delivery zones.
- `Vendors`: canteen, hostel store, print shop, and pharmacy management.
- `Products`: menu and product catalog with stock and availability.
- `Orders`: order creation, pricing, payment method branching, vendor status updates.
- `Deliveries`: delivery task creation, best-partner selection, lifecycle tracking.
- `Print`: signed upload URLs, print-job metadata, pickup scheduling.
- `Doctor`: doctor schedules and live queue display.
- `Wallet`: campus wallet balance, debits, credits, top-ups, and transaction ledger.
- `Notifications`: push notifications for order and delivery events.
- `Admin`: analytics, vendor approval, and campus-level operational visibility.

## Delivery Assignment Logic

Assignment is zone-weighted and load-aware:

1. Fetch all active delivery partners in the same campus.
2. Ignore partners already at the configured active-job cap.
3. Score partners with:
   - `+40` if partner zone equals pickup zone
   - `+20` if partner zone equals drop zone
   - `-20` for each active job already assigned
4. Assign the highest-scoring partner immediately.
5. If no partner qualifies, keep the delivery in `pending_assignment` for manual pickup in the delivery jobs feed.

This keeps the algorithm deterministic, cheap, and campus-appropriate without requiring GPS routing infrastructure.

## Redis Caching Strategy

- `catalog:vendor:{vendorId}`
  - Cached product list per vendor for 120 seconds.
  - Invalidated when product inventory or availability changes.
- `doctor:schedule:{campusId}`
  - Cached schedule and queue data for 60 seconds.
  - Good fit because schedules change less frequently than reads.
- `delivery:partner:{partnerId}:active`
  - Cached active job counts for load-aware assignment.
  - Invalidated whenever delivery status changes.

## Scalability Notes

- Current single deployable API is sufficient for the stated load target: 5000 students, 200 orders/day, 50 vendors, 20 delivery partners.
- The codebase is separated into modules so orders, notifications, or delivery assignment can later be extracted into separate services if order volume grows.
- Multi-campus support is already modeled at the schema level.
- S3 direct uploads prevent print PDFs from overloading the API node.
