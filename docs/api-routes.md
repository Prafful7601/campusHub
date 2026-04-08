# REST API Routes

Base URL: `/api/v1/v1`

## Auth

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | No | Register student, vendor operator, delivery partner, or admin |
| `POST` | `/auth/login` | No | Email/password login and JWT issuance |

## Users

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/users/me` | JWT | Current profile with wallet and campus data |

## Campuses

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/campuses` | No | List active campuses |
| `GET` | `/campuses/:campusId/zones` | No | List delivery zones for a campus |

## Vendors

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/vendors?campusId={id}&type={canteen|hostel_store|print_shop|pharmacy}` | No | Vendor discovery |
| `POST` | `/vendors` | Admin | Create vendor |
| `PATCH` | `/vendors/:vendorId/status` | Admin | Approve, reject, or suspend vendor |

## Products

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/vendors/:vendorId/products` | No | Vendor catalog |
| `POST` | `/products` | Vendor/Admin | Create product |
| `PATCH` | `/products/:productId` | Vendor/Admin | Update product |

## Orders

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/orders` | Student/Admin | Create food, store, or utility order |
| `GET` | `/orders` | JWT | Role-aware order list |
| `PATCH` | `/orders/:orderId/status` | Vendor/Admin | Confirm, prepare, ready, delivered |

## Deliveries

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/deliveries/jobs` | Delivery Partner/Admin | List assignable or active campus jobs |
| `POST` | `/deliveries/:deliveryId/accept` | Delivery Partner | Accept delivery |
| `PATCH` | `/deliveries/:deliveryId/status` | Delivery Partner/Admin | Update pickup or delivery completion |

## Print

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/print/upload-url` | JWT | Generate signed S3 upload URL |
| `POST` | `/print/jobs` | JWT | Create print job metadata |
| `GET` | `/print/jobs` | JWT | List current user print jobs |

## Doctor

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/doctor/schedule?campusId={id}` | No | View doctor availability and queue length |

## Wallet

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/wallet` | JWT | Wallet balance and transaction history |
| `POST` | `/wallet/top-up` | JWT | Create Razorpay top-up order |

## Admin

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/admin/analytics?campusId={id}` | Admin | Campus analytics summary |
