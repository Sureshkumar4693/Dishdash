# REST API Architecture

## API Design Principles

1. **RESTful**: Follow REST conventions
2. **Stateless**: Each request contains all necessary information
3. **Versioned**: API versioning for backward compatibility
4. **Consistent**: Uniform response format
5. **Secure**: Authentication and authorization on all endpoints
6. **Documented**: Comprehensive API documentation

## Base URL Structure

```
Production: https://api.dishdash.com/v1
Staging: https://api-staging.dishdash.com/v1
Development: http://localhost:5000/api/v1
```

## API Versioning Strategy

### URL-Based Versioning
- `/api/v1/` - Current stable version
- `/api/v2/` - Future version
- Version in URL allows gradual migration

### Version Lifecycle
1. **v1**: Current production version
2. **v2**: New features, breaking changes
3. **Deprecation**: 6 months notice before removal
4. **Sunset**: Version removed after deprecation period

## Endpoint Structure

### Resource Naming
- Use plural nouns: `/users`, `/orders`, `/restaurants`
- Use lowercase with hyphens: `/menu-items`, `/delivery-partners`
- Nested resources: `/restaurants/:id/menu-items`

### HTTP Methods
- `GET`: Retrieve resources
- `POST`: Create resources
- `PUT`: Full update
- `PATCH`: Partial update
- `DELETE`: Delete resources

## API Endpoints

### Authentication Endpoints

```
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh-token
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
POST   /api/v1/auth/verify-email
POST   /api/v1/auth/verify-otp
GET    /api/v1/auth/google
GET    /api/v1/auth/google/callback
```

### User Endpoints

```
GET    /api/v1/users/profile
PUT    /api/v1/users/profile
PATCH  /api/v1/users/profile
DELETE /api/v1/users/profile
GET    /api/v1/users/addresses
POST   /api/v1/users/addresses
PUT    /api/v1/users/addresses/:id
DELETE /api/v1/users/addresses/:id
GET    /api/v1/users/preferences
PUT    /api/v1/users/preferences
GET    /api/v1/users/orders
GET    /api/v1/users/orders/:id
POST   /api/v1/users/profile/image
```

### Restaurant Endpoints

```
GET    /api/v1/restaurants
GET    /api/v1/restaurants/:id
GET    /api/v1/restaurants/search
POST   /api/v1/restaurants (admin)
PUT    /api/v1/restaurants/:id
PATCH  /api/v1/restaurants/:id
DELETE /api/v1/restaurants/:id
GET    /api/v1/restaurants/:id/menu
POST   /api/v1/restaurants/:id/menu
PUT    /api/v1/restaurants/:id/menu/:itemId
DELETE /api/v1/restaurants/:id/menu/:itemId
GET    /api/v1/restaurants/:id/orders
POST   /api/v1/restaurants/:id/orders/:orderId/accept
POST   /api/v1/restaurants/:id/orders/:orderId/reject
PUT    /api/v1/restaurants/:id/orders/:orderId/status
GET    /api/v1/restaurants/:id/analytics
GET    /api/v1/restaurants/:id/ratings
```

### Menu Endpoints

```
GET    /api/v1/menu-items
GET    /api/v1/menu-items/:id
GET    /api/v1/menu-items/search
GET    /api/v1/menu-items/categories
POST   /api/v1/menu-items (restaurant)
PUT    /api/v1/menu-items/:id (restaurant)
DELETE /api/v1/menu-items/:id (restaurant)
```

### Order Endpoints

```
GET    /api/v1/orders
GET    /api/v1/orders/:id
POST   /api/v1/orders
PUT    /api/v1/orders/:id/status
POST   /api/v1/orders/:id/cancel
GET    /api/v1/orders/:id/tracking
GET    /api/v1/orders/:id/timeline
POST   /api/v1/orders/:id/retry
```

### Cart Endpoints

```
GET    /api/v1/cart
POST   /api/v1/cart/items
PUT    /api/v1/cart/items/:itemId
DELETE /api/v1/cart/items/:itemId
DELETE /api/v1/cart
GET    /api/v1/cart/summary
```

### Delivery Partner Endpoints

```
GET    /api/v1/delivery-partners/profile
PUT    /api/v1/delivery-partners/profile
GET    /api/v1/delivery-partners/orders
POST   /api/v1/delivery-partners/orders/:id/accept
POST   /api/v1/delivery-partners/orders/:id/reject
PUT    /api/v1/delivery-partners/location
GET    /api/v1/delivery-partners/earnings
GET    /api/v1/delivery-partners/history
PUT    /api/v1/delivery-partners/availability
```

### Payment Endpoints

```
POST   /api/v1/payments/create
POST   /api/v1/payments/verify
POST   /api/v1/payments/refund
GET    /api/v1/payments/:id
GET    /api/v1/payments/transactions
POST   /api/v1/payments/webhook/razorpay
POST   /api/v1/payments/webhook/stripe
```

### Rating Endpoints

```
POST   /api/v1/ratings
GET    /api/v1/ratings/restaurant/:id
GET    /api/v1/ratings/delivery/:id
PUT    /api/v1/ratings/:id
DELETE /api/v1/ratings/:id
```

### Promo Code Endpoints

```
GET    /api/v1/promo-codes/validate/:code
POST   /api/v1/promo-codes (admin)
GET    /api/v1/promo-codes (admin)
PUT    /api/v1/promo-codes/:id (admin)
DELETE /api/v1/promo-codes/:id (admin)
```

### Notification Endpoints

```
GET    /api/v1/notifications
GET    /api/v1/notifications/:id
PUT    /api/v1/notifications/:id/read
PUT    /api/v1/notifications/read-all
GET    /api/v1/notifications/unread-count
```

### Admin Endpoints

```
GET    /api/v1/admin/dashboard
GET    /api/v1/admin/users
PUT    /api/v1/admin/users/:id
DELETE /api/v1/admin/users/:id
GET    /api/v1/admin/restaurants
POST   /api/v1/admin/restaurants/:id/approve
POST   /api/v1/admin/restaurants/:id/reject
GET    /api/v1/admin/orders
PUT    /api/v1/admin/orders/:id
GET    /api/v1/admin/analytics
GET    /api/v1/admin/reports
GET    /api/v1/admin/system-health
```

## Request Format

### Headers
```
Content-Type: application/json
Authorization: Bearer <access_token>
X-API-Version: v1
X-Request-ID: <unique_request_id>
```

### Query Parameters
- Pagination: `?page=1&limit=20`
- Sorting: `?sort=createdAt&order=desc`
- Filtering: `?status=pending&cuisine=italian`
- Search: `?search=pizza`

### Request Body Example
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe"
}
```

## Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Operation successful",
  "meta": {
    "timestamp": "2026-01-29T10:00:00Z",
    "requestId": "req_123456"
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": [
      {
        "field": "email",
        "message": "Email is required"
      }
    ]
  },
  "meta": {
    "timestamp": "2026-01-29T10:00:00Z",
    "requestId": "req_123456"
  }
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5,
    "hasNext": true,
    "hasPrev": false
  },
  "meta": {
    "timestamp": "2026-01-29T10:00:00Z"
  }
}
```

## HTTP Status Codes

### Success Codes
- `200 OK`: Successful GET, PUT, PATCH
- `201 Created`: Successful POST
- `204 No Content`: Successful DELETE

### Client Error Codes
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing/invalid authentication
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict
- `422 Unprocessable Entity`: Validation errors
- `429 Too Many Requests`: Rate limit exceeded

### Server Error Codes
- `500 Internal Server Error`: Server error
- `502 Bad Gateway`: Gateway error
- `503 Service Unavailable`: Service unavailable

## Rate Limiting

### Limits by Role
- **Customer**: 100 requests/minute
- **Restaurant**: 200 requests/minute
- **Delivery Partner**: 150 requests/minute
- **Admin**: 500 requests/minute

### Rate Limit Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1643452800
```

## Authentication

### JWT Token Structure
```json
{
  "userId": "user_id",
  "role": "customer",
  "email": "user@example.com",
  "iat": 1643452800,
  "exp": 1643456400
}
```

### Token Refresh
- Access token: 15 minutes
- Refresh token: 7 days
- Refresh endpoint: `/api/v1/auth/refresh-token`

## API Documentation

### Swagger/OpenAPI
- URL: `/api-docs`
- Interactive API documentation
- Request/response examples
- Try-it-out functionality

### Postman Collection
- Complete API collection
- Environment variables
- Test scripts

## Best Practices

1. **Idempotency**: POST requests for payments/orders
2. **Caching**: Cache GET requests where appropriate
3. **Compression**: Gzip compression for responses
4. **CORS**: Configured for specific origins
5. **Validation**: Validate all inputs
6. **Sanitization**: Sanitize user inputs
7. **Logging**: Log all API requests
8. **Monitoring**: Monitor API performance
