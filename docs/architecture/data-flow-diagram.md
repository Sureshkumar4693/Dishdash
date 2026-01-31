# High-Level Data Flow Diagram - DishDash

## Overview

This document describes the high-level data flow for the DishDash food delivery platform.

## 1. Order Placement Flow

```
Customer (Web/Mobile)
    │
    ├─► Browse Restaurants ─► API: GET /restaurants
    │                              │
    │                              └─► MongoDB (Restaurants, Menu)
    │
    ├─► Add to Cart ─► API: POST /cart/items
    │                      │
    │                      └─► Redis (Session Cart) / MongoDB (User Cart)
    │
    ├─► Place Order ─► API: POST /orders
    │                      │
    │                      ├─► Validate cart, address, payment
    │                      ├─► Create Order (MongoDB)
    │                      ├─► Create Payment (MongoDB / Payment Gateway)
    │                      ├─► Clear Cart
    │                      ├─► Notify Restaurant (Socket.IO / Push)
    │                      └─► Response: Order details
    │
    └─► Track Order ─► WebSocket / API: GET /orders/:id/tracking
                           │
                           └─► Real-time updates (Socket.IO)
```

## 2. Restaurant Order Flow

```
Restaurant (Dashboard)
    │
    ├─► Receive Order Notification ─► Socket.IO / Push
    │
    ├─► Accept/Reject Order ─► API: POST /restaurants/:id/orders/:orderId/accept
    │                                │
    │                                ├─► Update Order status (MongoDB)
    │                                ├─► Notify Customer (Socket.IO)
    │                                └─► If accepted: Trigger delivery assignment
    │
    ├─► Update Status (Preparing/Ready) ─► API: PUT /restaurants/:id/orders/:orderId/status
    │                                          │
    │                                          ├─► Update Order (MongoDB)
    │                                          ├─► Notify Customer & Delivery Partner (Socket.IO)
    │                                          └─► Update timeline
    │
    └─► View Analytics ─► API: GET /restaurants/:id/analytics
                             │
                             └─► MongoDB aggregation / Redis cache
```

## 3. Delivery Assignment & Tracking Flow

```
System / Admin
    │
    ├─► Assign Delivery Partner ─► Algorithm / API
    │                                    │
    │                                    ├─► Find available delivery partners (MongoDB/Redis)
    │                                    ├─► Route optimization logic
    │                                    ├─► Update Order (deliveryPartnerId)
    │                                    └─► Notify Delivery Partner (Socket.IO / Push)
    │
Delivery Partner (App)
    │
    ├─► Accept/Reject ─► API: POST /delivery-partners/orders/:id/accept
    │
    ├─► Update Location ─► API: PUT /delivery-partners/location
    │                           │
    │                           └─► Redis (live location) / MongoDB
    │                           └─► Socket.IO broadcast to customer
    │
    ├─► Pickup Confirmation ─► API: PUT /orders/:id/status (picked_up)
    │
    ├─► Mark Delivered ─► API: PUT /orders/:id/status (delivered)
    │                          │
    │                          ├─► Update Order (MongoDB)
    │                          ├─► Update Payment status
    │                          ├─► Notify Customer & Restaurant (Socket.IO)
    │                          └─► Trigger rating flow
    │
    └─► Earnings & History ─► API: GET /delivery-partners/earnings
                                  │
                                  └─► MongoDB aggregation
```

## 4. Payment Flow

```
Customer
    │
    ├─► Select Payment Method ─► Card / UPI / COD / Wallet
    │
    ├─► Create Payment ─► API: POST /payments/create
    │                          │
    │                          ├─► Razorpay / Stripe API (create order/session)
    │                          ├─► Store Payment record (MongoDB)
    │                          └─► Return client secret / order_id
    │
    ├─► Complete Payment (Client) ─► Redirect / Confirm card
    │
    └─► Webhook (Server) ─► API: POST /payments/webhook/razorpay
                                │
                                ├─► Verify signature
                                ├─► Update Payment & Order status (MongoDB)
                                ├─► Notify Restaurant & Customer (Socket.IO)
                                └─► Trigger delivery assignment (if applicable)
```

## 5. Authentication Flow

```
User (Any Role)
    │
    ├─► Register ─► API: POST /auth/register
    │                    │
    │                    ├─► Validate input (Joi)
    │                    ├─► Hash password (bcrypt)
    │                    ├─► Create User (MongoDB)
    │                    ├─► Send verification email/SMS (optional)
    │                    └─► Return tokens (JWT)
    │
    ├─► Login ─► API: POST /auth/login
    │                 │
    │                 ├─► Validate credentials
    │                 ├─► Compare password (bcrypt)
    │                 ├─► Generate access & refresh tokens (JWT)
    │                 ├─► Store refresh token (Redis, optional)
    │                 └─► Return tokens + user
    │
    ├─► Refresh Token ─► API: POST /auth/refresh-token
    │                         │
    │                         └─► Verify refresh token, issue new access token
    │
    └─► Logout ─► API: POST /auth/logout
                      │
                      └─► Blacklist token (Redis) / Delete refresh token
```

## 6. Real-Time Data Flow (Socket.IO)

```
Socket.IO Server
    │
    ├─► Rooms:
    │     ├─► user:{userId}     ─► Customer / Restaurant / Delivery Partner
    │     ├─► order:{orderId}    ─► All parties for an order
    │     └─► restaurant:{id}    ─► Restaurant dashboard
    │
    ├─► Events (Server → Client):
    │     ├─► order:status      ─► Order status updated
    │     ├─► order:assigned     ─► Delivery partner assigned
    │     ├─► delivery:location  ─► Live location update
    │     ├─► notification       ─► General notification
    │     └─► restaurant:order  ─► New order for restaurant
    │
    └─► Events (Client → Server):
          ├─► subscribe:order    ─► Join order room
          ├─► location:update   ─► Delivery partner location
          └─► typing / presence ─► Optional
```

## 7. Caching & Performance Flow

```
API Request
    │
    ├─► Rate Limit Check ─► Redis (counter) or in-memory
    │
    ├─► Auth Middleware ─► Verify JWT (optional: Redis blacklist check)
    │
    ├─► Cache Check (GET only) ─► Redis key: resource:id or resource:list:page
    │                                 │
    │                                 ├─► Hit: Return cached JSON
    │                                 └─► Miss: Query MongoDB, set cache, return
    │
    ├─► Business Logic ─► Service layer, MongoDB read/write
    │
    └─► Response ─► Optional: Cache list/search results in Redis (TTL)
```

## 8. Admin & Analytics Flow

```
Admin (Dashboard)
    │
    ├─► Dashboard ─► API: GET /admin/dashboard
    │                     │
    │                     └─► Aggregations: users, orders, revenue (MongoDB / Redis cache)
    │
    ├─► User/Restaurant Management ─► CRUD APIs
    │                                     │
    │                                     └─► MongoDB + Audit logs
    │
    ├─► Order Override ─► API: PUT /admin/orders/:id
    │
    ├─► Reports ─► API: GET /admin/reports/revenue, cancellation, etc.
    │                   │
    │                   └─► MongoDB aggregation pipeline / Pre-aggregated collections
    │
    └─► System Health ─► API: GET /admin/system-health
                              │
                              └─► MongoDB, Redis, external APIs health checks
```

---

## Legend

- **API**: REST endpoint
- **MongoDB**: Primary database (orders, users, restaurants, payments, etc.)
- **Redis**: Cache, session, rate limit, token blacklist, live location
- **Socket.IO**: Real-time events (order updates, location, notifications)
- **External**: Payment gateways (Razorpay, Stripe), Email, SMS, Maps
