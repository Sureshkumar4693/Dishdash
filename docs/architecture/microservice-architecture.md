# Microservice Architecture Design

## Overview

DishDash is designed with microservice-ready architecture, allowing gradual migration to microservices as the platform scales.

## Current Monolithic Structure

```
┌─────────────────────────────────────────┐
│         Monolithic Application          │
│                                         │
│  ┌──────────┐  ┌──────────┐           │
│  │   Auth   │  │  Orders  │           │
│  └──────────┘  └──────────┘           │
│  ┌──────────┐  ┌──────────┐           │
│  │Restaurant│  │ Delivery │           │
│  └──────────┘  └──────────┘           │
│  ┌──────────┐  ┌──────────┐           │
│  │ Payments │  │Notifications│         │
│  └──────────┘  └──────────┘           │
└─────────────────────────────────────────┘
```

## Target Microservice Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway                             │
│              (Kong / AWS API Gateway)                       │
└──────────────┬──────────────────────────────────────────────┘
               │
    ┌──────────┼──────────┐
    │          │          │
┌───▼───┐ ┌───▼───┐ ┌───▼──────┐
│ Auth  │ │Orders │ │Restaurant│
│Service│ │Service│ │ Service  │
└───┬───┘ └───┬───┘ └───┬──────┘
    │         │          │
┌───▼───┐ ┌───▼───┐ ┌───▼──────┐
│Payment│ │Delivery│ │Notification│
│Service│ │Service │ │  Service   │
└───────┘ └────────┘ └───────────┘
```

## Service Breakdown

### 1. Authentication Service
**Responsibilities**:
- User registration/login
- JWT token generation/validation
- OAuth integration
- Session management
- Password reset

**Technology**: Node.js + Express
**Database**: MongoDB (users collection)
**Port**: 3001

### 2. Restaurant Service
**Responsibilities**:
- Restaurant CRUD operations
- Menu management
- Restaurant availability
- Restaurant analytics

**Technology**: Node.js + Express
**Database**: MongoDB (restaurants, menu_items collections)
**Port**: 3002

### 3. Order Service
**Responsibilities**:
- Order creation
- Order status management
- Order tracking
- Order history

**Technology**: Node.js + Express
**Database**: MongoDB (orders collection)
**Port**: 3003
**Dependencies**: Restaurant Service, Payment Service

### 4. Payment Service
**Responsibilities**:
- Payment processing
- Payment gateway integration
- Refund processing
- Transaction management

**Technology**: Node.js + Express
**Database**: MongoDB (payments collection)
**Port**: 3004
**External APIs**: Razorpay, Stripe

### 5. Delivery Service
**Responsibilities**:
- Delivery partner management
- Order assignment
- Route optimization
- Location tracking

**Technology**: Node.js + Express
**Database**: MongoDB (delivery_partners collection)
**Port**: 3005
**Dependencies**: Order Service

### 6. Notification Service
**Responsibilities**:
- Email notifications
- SMS notifications
- Push notifications
- In-app notifications

**Technology**: Node.js + Express
**Database**: MongoDB (notifications collection)
**Port**: 3006
**External Services**: SendGrid, Twilio, FCM

### 7. Analytics Service
**Responsibilities**:
- Data aggregation
- Report generation
- Dashboard data
- Business intelligence

**Technology**: Node.js + Express
**Database**: MongoDB (aggregated data), Redis (cache)
**Port**: 3007

## Inter-Service Communication

### Synchronous Communication (HTTP/REST)
- Request/Response pattern
- Used for immediate data needs
- Example: Order Service → Payment Service

### Asynchronous Communication (Message Queue)
- Event-driven architecture
- Used for decoupled operations
- Example: Order created → Notification Service

### Message Queue (RabbitMQ/Redis Pub-Sub)
```
Order Service → Order Created Event → Notification Service
Order Service → Order Created Event → Analytics Service
Payment Service → Payment Success → Order Service
```

## Service Discovery

### Options
1. **Consul**: Service registry and discovery
2. **Eureka**: Netflix service discovery
3. **Kubernetes**: Built-in service discovery
4. **DNS**: Simple DNS-based discovery

### Implementation
- Service registration on startup
- Health check endpoints
- Automatic service discovery
- Load balancing

## API Gateway

### Responsibilities
- Request routing
- Authentication/Authorization
- Rate limiting
- Request/Response transformation
- API versioning
- Load balancing

### Technology Options
- **Kong**: Open-source API gateway
- **AWS API Gateway**: Managed service
- **Nginx**: Reverse proxy
- **Traefik**: Modern reverse proxy

## Data Management

### Database per Service
- Each service has its own database
- No direct database access between services
- Data consistency through events

### Shared Database (Current)
- Single MongoDB instance
- Collections separated by service
- Easier to start, harder to scale

### Event Sourcing (Future)
- Store all events
- Rebuild state from events
- Better audit trail

## Deployment Strategy

### Containerization
- Docker containers for each service
- Docker Compose for local development
- Kubernetes for production

### Orchestration
- **Kubernetes**: Container orchestration
- **Docker Swarm**: Simpler alternative
- **AWS ECS**: Managed containers

## Monitoring & Observability

### Logging
- Centralized logging (ELK Stack)
- Structured logging (JSON)
- Correlation IDs across services

### Metrics
- Prometheus for metrics collection
- Grafana for visualization
- Service-level metrics

### Tracing
- Distributed tracing (Jaeger/Zipkin)
- Request flow tracking
- Performance bottleneck identification

## Resilience Patterns

### Circuit Breaker
- Prevent cascade failures
- Fallback responses
- Automatic recovery

### Retry Logic
- Exponential backoff
- Maximum retry attempts
- Idempotent operations

### Bulkhead
- Isolate resources
- Prevent resource exhaustion
- Service isolation

## Migration Strategy

### Phase 1: Modular Monolith
- Current state
- Clear module boundaries
- Shared database

### Phase 2: Extract Services
- Extract authentication service
- Extract payment service
- API Gateway introduction

### Phase 3: Full Microservices
- All services extracted
- Message queue integration
- Service mesh (Istio)

## Benefits of Microservices

1. **Scalability**: Scale services independently
2. **Technology Diversity**: Use best tech for each service
3. **Team Autonomy**: Teams own services
4. **Fault Isolation**: Failures don't cascade
5. **Deployment**: Deploy services independently

## Challenges

1. **Complexity**: More moving parts
2. **Network Latency**: Inter-service calls
3. **Data Consistency**: Eventual consistency
4. **Testing**: More complex testing
5. **Monitoring**: Distributed system monitoring

## Current Implementation

DishDash starts as a modular monolith with:
- Clear service boundaries
- Service-oriented code structure
- Ready for microservice extraction
- API Gateway ready
- Event-driven architecture support
