# How to Run DishDash

## Prerequisites

- **Node.js** 18 or higher  
- **MongoDB** 6+ (local or MongoDB Atlas)  
- **Redis** 7+ (optional for development; required for production features)  
- **npm** or **yarn**

## 1. Clone and Install

```bash
cd d:\DishDash
```

## 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Copy environment file and edit with your values
copy .env.example .env
# Edit .env: set MONGODB_URI, REDIS_HOST (if used), JWT_SECRET, JWT_REFRESH_SECRET
```

### Environment Variables (Minimum)

- `MONGODB_URI` – e.g. `mongodb://localhost:27017/dishdash`
- `JWT_SECRET` – random string for access tokens
- `JWT_REFRESH_SECRET` – random string for refresh tokens  
- `REDIS_HOST`, `REDIS_PORT` – only if you use Redis (e.g. rate limiting, cache)

## 3. Run MongoDB and Redis (if local)

**MongoDB:**

```bash
# If installed locally
mongod
# Or use MongoDB Atlas and set MONGODB_URI in .env
```

**Redis (optional):**

```bash
# If installed locally
redis-server
```

## 4. Start the Backend

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

Backend runs at: **http://localhost:5000**

- Health: **http://localhost:5000/health**
- API health: **http://localhost:5000/api/v1/health**
- Swagger (when not in production): **http://localhost:5000/api-docs**

## 5. Run with Docker (optional)

From project root (or backend folder):

```bash
cd backend
docker-compose up -d
```

This starts:

- Backend (port 5000)
- MongoDB (port 27017)
- Redis (port 6379)

## 6. Frontend

```bash
cd frontend
npm install
# Create .env with: REACT_APP_API_URL=http://localhost:5000/api/v1
npm start
```

Open http://localhost:3000. You can register, login, browse restaurants, add to cart, and place orders (after adding an address in Profile).

## Quick Verification

1. **Health check**  
   - Open: http://localhost:5000/health  
   - Expect: `{"status":"ok", ...}`

2. **API health**  
   - Open: http://localhost:5000/api/v1/health  
   - Expect: success response with uptime.

3. **Swagger**  
   - Open: http://localhost:5000/api-docs  
   - Only in non-production; use to explore and test APIs.

## Troubleshooting

- **Port 5000 in use**  
  Set `PORT=5001` (or another port) in `.env` and restart.

- **MongoDB connection failed**  
  Ensure MongoDB is running and `MONGODB_URI` in `.env` is correct (localhost or Atlas).

- **Redis connection failed**  
  Backend can run without Redis; some features (rate limiting, cache) may be limited. For full behavior, start Redis and set `REDIS_HOST`/`REDIS_PORT` in `.env`.

- **Module not found**  
  Run `npm install` again in `backend` (and in `frontend`/`admin-panel` when you use them).

## Create Admin User (optional)

```bash
cd backend
set ADMIN_EMAIL=admin@dishdash.com
set ADMIN_PASSWORD=Admin@123
node scripts/seed-admin.js
```

Then log in with that email/password and use admin routes (e.g. `/api/v1/admin/dashboard`).

## Summary

| Step              | Command / Action                          |
|-------------------|-------------------------------------------|
| Install backend   | `cd backend && npm install`               |
| Configure         | Copy `.env.example` to `.env` and edit   |
| Start MongoDB     | `mongod` or use Atlas                     |
| Start Redis       | `redis-server` (optional)                 |
| Run backend       | `npm run dev` or `npm start`              |
| Run frontend      | `cd frontend && npm install && npm start` |
| Run with Docker   | `docker-compose up -d` in `backend`       |
| Seed admin        | `node scripts/seed-admin.js` in backend   |

For full API list and architecture, see `docs/architecture/` and `IMPLEMENTATION-SUMMARY.md`.
