# CI/CD Pipeline for MERN Application

## Overview

Automated CI/CD pipeline for building, testing, and deploying DishDash application.

## Pipeline Stages

### 1. Source Control
- **Repository**: GitHub/GitLab
- **Branches**: main, develop, feature/*
- **Triggers**: Push, Pull Request, Scheduled

### 2. Build Stage
- Install dependencies
- Build frontend
- Build backend
- Create Docker images
- Run linters

### 3. Test Stage
- Unit tests
- Integration tests
- E2E tests
- Code coverage
- Security scanning

### 4. Quality Checks
- Code quality (ESLint, Prettier)
- Security vulnerabilities
- Dependency updates
- Performance tests

### 5. Deploy Stage
- Deploy to staging
- Run smoke tests
- Deploy to production
- Health checks

## GitHub Actions Workflow

### Backend CI/CD
```yaml
name: Backend CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    services:
      mongodb:
        image: mongo:6
        ports:
          - 27017:27017
      redis:
        image: redis:7
        ports:
          - 6379:6379
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: backend/package-lock.json
      
      - name: Install dependencies
        working-directory: ./backend
        run: npm ci
      
      - name: Run linter
        working-directory: ./backend
        run: npm run lint
      
      - name: Run tests
        working-directory: ./backend
        run: npm test
        env:
          NODE_ENV: test
          MONGODB_URI: mongodb://localhost:27017/dishdash_test
          REDIS_URL: redis://localhost:6379
      
      - name: Generate coverage
        working-directory: ./backend
        run: npm run test:coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: ./backend/coverage/lcov.info

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker image
        run: |
          docker build -t dishdash-backend:latest -f backend/Dockerfile ./backend
      
      - name: Push to registry
        if: github.ref == 'refs/heads/main'
        run: |
          echo "${{ secrets.DOCKER_PASSWORD }}" | docker login -u "${{ secrets.DOCKER_USERNAME }}" --password-stdin
          docker tag dishdash-backend:latest ${{ secrets.DOCKER_REGISTRY }}/dishdash-backend:${{ github.sha }}
          docker push ${{ secrets.DOCKER_REGISTRY }}/dishdash-backend:${{ github.sha }}

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    steps:
      - name: Deploy to staging
        run: |
          # Deploy to staging environment
          echo "Deploying to staging..."

  deploy-production:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Deploy to production
        run: |
          # Deploy to production environment
          echo "Deploying to production..."
```

### Frontend CI/CD
```yaml
name: Frontend CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
          cache-dependency-path: frontend/package-lock.json
      
      - name: Install dependencies
        working-directory: ./frontend
        run: npm ci
      
      - name: Run linter
        working-directory: ./frontend
        run: npm run lint
      
      - name: Run tests
        working-directory: ./frontend
        run: npm test
      
      - name: Build
        working-directory: ./frontend
        run: npm run build

  deploy-staging:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Vercel CLI
        run: npm install -g vercel
      
      - name: Deploy to Vercel (Staging)
        working-directory: ./frontend
        run: vercel --token ${{ secrets.VERCEL_TOKEN }} --prod=false

  deploy-production:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install Vercel CLI
        run: npm install -g vercel
      
      - name: Deploy to Vercel (Production)
        working-directory: ./frontend
        run: vercel --token ${{ secrets.VERCEL_TOKEN }} --prod
```

## Docker Configuration

### Backend Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node healthcheck.js

# Start application
CMD ["node", "server.js"]
```

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=builder /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose (Development)
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://mongo:27017/dishdash
      - REDIS_URL=redis://redis:6379
    depends_on:
      - mongo
      - redis
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"

volumes:
  mongo_data:
```

## Deployment Strategies

### Blue-Green Deployment
1. Deploy new version (green)
2. Run health checks
3. Switch traffic to green
4. Keep blue as backup
5. Remove blue after verification

### Rolling Deployment
1. Deploy to subset of servers
2. Verify health
3. Gradually roll out to all servers
4. Monitor for issues
5. Rollback if needed

### Canary Deployment
1. Deploy to small percentage of users
2. Monitor metrics
3. Gradually increase percentage
4. Full rollout if successful
5. Rollback if issues detected

## Environment Configuration

### Environment Variables
```bash
# Backend
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://...
REDIS_URL=redis://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
RAZORPAY_KEY_ID=...
RAZORPAY_KEY_SECRET=...
STRIPE_SECRET_KEY=...

# Frontend
REACT_APP_API_URL=https://api.dishdash.com
REACT_APP_GOOGLE_MAPS_API_KEY=...
```

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing
- [ ] Code review approved
- [ ] Security scan passed
- [ ] Dependencies updated
- [ ] Documentation updated
- [ ] Database migrations ready

### Deployment
- [ ] Backup database
- [ ] Deploy backend
- [ ] Run database migrations
- [ ] Deploy frontend
- [ ] Update DNS/CDN
- [ ] Verify health checks

### Post-Deployment
- [ ] Smoke tests passing
- [ ] Monitor error rates
- [ ] Check performance metrics
- [ ] Verify critical flows
- [ ] Monitor logs
- [ ] Notify team

## Rollback Procedure

### Automatic Rollback
- Health check failures
- High error rate
- Performance degradation

### Manual Rollback
1. Identify issue
2. Stop deployment
3. Revert to previous version
4. Verify rollback
5. Investigate issue

## Monitoring Deployment

### Metrics to Monitor
- Error rates
- Response times
- CPU/Memory usage
- Database connections
- Cache hit rates
- Active users

### Alerts
- Deployment failures
- Health check failures
- High error rates
- Performance degradation

## Best Practices

1. **Automate Everything**: Minimize manual steps
2. **Test in Staging**: Mirror production environment
3. **Small Deployments**: Deploy frequently, small changes
4. **Feature Flags**: Control feature rollout
5. **Monitoring**: Monitor during and after deployment
6. **Rollback Plan**: Always have rollback strategy
7. **Documentation**: Document deployment process
8. **Security**: Secure CI/CD pipeline
9. **Secrets Management**: Use secret management tools
10. **Backup**: Backup before deployment
