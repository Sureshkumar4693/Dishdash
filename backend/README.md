# DishDash Backend

Backend API for DishDash food delivery platform built with Node.js, Express.js, MongoDB, and Redis.

## Features

- ✅ Express.js server with best practices
- ✅ MongoDB connection with Mongoose
- ✅ Redis caching and session storage
- ✅ JWT authentication (to be implemented)
- ✅ Role-based access control (to be implemented)
- ✅ Request validation with Joi
- ✅ Centralized error handling
- ✅ Winston logging
- ✅ Swagger API documentation
- ✅ Socket.IO for real-time features
- ✅ Rate limiting
- ✅ Security middleware (Helmet, CORS, sanitization)
- ✅ Graceful shutdown

## Prerequisites

- Node.js 18+
- MongoDB 6+
- Redis 7+
- npm or yarn

## Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env file with your configuration
```

## Environment Variables

See `.env.example` for all available environment variables.

### Required Variables

- `MONGODB_URI` - MongoDB connection string
- `REDIS_HOST` - Redis host
- `REDIS_PORT` - Redis port
- `JWT_SECRET` - JWT secret key
- `JWT_REFRESH_SECRET` - JWT refresh secret key

## Running the Application

### Development

```bash
npm run dev
```

Server will start on `http://localhost:5000`

### Production

```bash
npm start
```

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:5000/api-docs`
- Health Check: `http://localhost:5000/health`
- API Health: `http://localhost:5000/api/v1/health`

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js  # MongoDB connection
│   │   ├── redis.js     # Redis connection
│   │   ├── swagger.js   # Swagger configuration
│   │   └── socket.js    # Socket.IO setup
│   ├── controllers/     # Route controllers
│   ├── middleware/      # Custom middleware
│   │   ├── errorHandler.js
│   │   ├── validator.js
│   │   ├── rateLimiter.js
│   │   └── responseHandler.js
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── services/       # Business logic
│   ├── repositories/   # Data access layer
│   ├── utils/          # Utility functions
│   │   └── logger.js   # Winston logger
│   └── validators/     # Request validators
├── tests/              # Test files
├── logs/               # Log files
├── server.js           # Server entry point
└── package.json
```

## API Response Format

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
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": []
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
  }
}
```

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

## Linting

```bash
# Check for linting errors
npm run lint

# Fix linting errors
npm run lint:fix
```

## Logging

Logs are stored in the `logs/` directory:
- `combined-YYYY-MM-DD.log` - All logs
- `error-YYYY-MM-DD.log` - Error logs only
- `exceptions-YYYY-MM-DD.log` - Uncaught exceptions
- `rejections-YYYY-MM-DD.log` - Unhandled promise rejections

## Security Features

- Helmet.js for security headers
- CORS configuration
- Rate limiting
- Input sanitization
- MongoDB injection prevention
- JWT authentication (to be implemented)
- Password hashing with bcrypt (to be implemented)

## Development Guidelines

1. Follow ESLint rules
2. Write tests for new features
3. Update API documentation (Swagger)
4. Use meaningful commit messages
5. Follow RESTful API conventions
6. Handle errors properly
7. Log important events
8. Validate all inputs

## Next Steps

- [ ] Implement authentication endpoints
- [ ] Add user management
- [ ] Add restaurant management
- [ ] Add order management
- [ ] Add payment integration
- [ ] Add real-time features
- [ ] Add comprehensive tests

## License

MIT
