# DishDash System Architecture

## Overview

DishDash is built as a scalable, microservice-ready MERN application with the following architectural principles:

- **Separation of Concerns**: Clear separation between presentation, business logic, and data layers
- **Scalability**: Horizontal scaling support with load balancing
- **Security**: Multi-layer security with JWT, RBAC, and encryption
- **Real-time**: WebSocket-based real-time updates
- **Resilience**: Error handling, retry logic, and graceful degradation

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
├──────────────┬──────────────┬──────────────┬───────────────┤
│   Web App    │  Admin Panel │ Delivery App │  Mobile App   │
│   (React)    │   (React)    │   (React)    │  (React Native)│
└──────┬───────┴──────┬───────┴──────┬───────┴───────┬───────┘
       │              │              │               │
       └──────────────┴──────────────┴───────────────┘
                      │
       ┌──────────────▼──────────────┐
       │      API Gateway            │
       │   (Express.js + Nginx)      │
       └──────────────┬──────────────┘
                      │
       ┌──────────────▼──────────────┐
       │    Load Balancer            │
       │    (AWS ALB / Nginx)        │
       └──────────────┬──────────────┘
                      │
    ┌─────────────────┼─────────────────┐
    │                 │                 │
┌───▼────┐    ┌───────▼──────┐   ┌─────▼─────┐
│ Auth   │    │  Core API    │   │  Real-time│
│Service │    │   Service    │   │  Service  │
└───┬────┘    └───────┬──────┘   └─────┬─────┘
    │                 │                 │
    └─────────────────┼─────────────────┘
                      │
    ┌─────────────────┼─────────────────┐
    │                 │                 │
┌───▼────┐    ┌───────▼──────┐   ┌─────▼─────┐
│MongoDB │    │    Redis     │   │  Socket.IO│
│Primary │    │   Cache      │   │   Server  │
└────────┘    └──────────────┘   └───────────┘
```

## Component Architecture

### 1. API Gateway Layer
- **Purpose**: Single entry point for all client requests
- **Responsibilities**:
  - Request routing
  - Rate limiting
  - Authentication validation
  - Request/Response transformation
  - CORS handling

### 2. Application Services Layer

#### Authentication Service
- User registration/login
- JWT token management
- OAuth integration
- Session management

#### Core API Service
- User management
- Restaurant management
- Order processing
- Menu management
- Payment processing

#### Real-time Service
- WebSocket connections
- Live order tracking
- Real-time notifications
- Location updates

### 3. Data Layer

#### MongoDB (Primary Database)
- User data
- Restaurant data
- Orders
- Menu items
- Transactions

#### Redis (Cache & Session Store)
- Session storage
- API response caching
- Real-time data
- Rate limiting counters

### 4. External Services
- Payment Gateways (Razorpay, Stripe)
- Email Service (SendGrid/AWS SES)
- SMS Service (Twilio)
- Cloud Storage (AWS S3/Cloudinary)
- Maps API (Google Maps)

## Data Flow

### Order Placement Flow
```
Customer → API Gateway → Auth Middleware → Order Controller
    → Order Service → Payment Service → Restaurant Notification
    → Delivery Assignment → Real-time Updates → Customer
```

### Real-time Tracking Flow
```
Delivery Partner → Location Update → Socket.IO Server
    → Redis Pub/Sub → WebSocket Clients → Customer/Admin
```

## Scalability Strategy

### Horizontal Scaling
- Stateless API servers (multiple instances)
- Load balancer distribution
- Database replication (MongoDB replica sets)
- Redis cluster for cache

### Vertical Scaling
- Optimized database queries
- Indexing strategy
- Connection pooling
- Caching frequently accessed data

### Microservice Readiness
- Service-oriented architecture
- API versioning
- Independent deployment capability
- Service discovery ready

## Security Architecture

### Authentication Flow
1. User credentials → JWT token generation
2. Token stored in HTTP-only cookies
3. Refresh token rotation
4. Token blacklist for logout

### Authorization Flow
1. JWT validation middleware
2. Role extraction from token
3. Permission check against route
4. Resource-level authorization

### Data Security
- Password hashing (bcrypt)
- Sensitive data encryption
- HTTPS/TLS for all communications
- SQL injection prevention (MongoDB)
- XSS protection
- CSRF tokens

## Monitoring & Logging

### Application Monitoring
- Winston logger (structured logging)
- Request tracing (correlation IDs)
- Error tracking (Sentry)
- Performance metrics (New Relic/DataDog)

### Infrastructure Monitoring
- Server health checks
- Database performance
- Redis cache hit rates
- API response times
- Error rates

## Deployment Architecture

### Development
- Local MongoDB
- Local Redis
- Single API server
- Hot reload enabled

### Staging
- MongoDB Atlas (shared cluster)
- Redis Cloud
- Multiple API instances
- Docker containers

### Production
- MongoDB Atlas (dedicated cluster)
- Redis Cluster
- Auto-scaling API servers
- CDN for static assets
- Load balancer
- SSL/TLS certificates
