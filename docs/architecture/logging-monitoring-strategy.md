# Logging & Monitoring Strategy

## Overview

Comprehensive logging and monitoring ensure system reliability, performance tracking, and quick issue resolution.

## Logging Strategy

### Log Levels

#### 1. ERROR
- Application errors
- Failed operations
- Critical failures
- Example: Payment processing failure

#### 2. WARN
- Unusual conditions
- Deprecated features
- Performance issues
- Example: Slow database query

#### 3. INFO
- Important events
- Business operations
- User actions
- Example: Order placed, user registered

#### 4. DEBUG
- Detailed information
- Development debugging
- Request/response details
- Example: API request parameters

### Structured Logging

#### Winston Logger Configuration
```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'dishdash-api' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
    new winston.transports.Console({
      format: winston.format.simple()
    })
  ]
});
```

#### Log Format
```json
{
  "timestamp": "2026-01-29T10:00:00Z",
  "level": "info",
  "message": "Order created",
  "service": "dishdash-api",
  "requestId": "req_123456",
  "userId": "user_123",
  "orderId": "order_456",
  "metadata": {
    "restaurantId": "rest_789",
    "total": 25.99
  }
}
```

### Log Categories

#### 1. Application Logs
- API requests/responses
- Business logic execution
- Error stack traces
- Performance metrics

#### 2. Access Logs
- HTTP requests
- Authentication attempts
- Authorization checks
- IP addresses

#### 3. Audit Logs
- User actions
- Data changes
- Admin operations
- Security events

#### 4. Error Logs
- Exceptions
- Stack traces
- Error context
- Recovery actions

## Request Tracing

### Correlation IDs
```javascript
const correlationId = require('express-correlation-id');

app.use(correlationId());

// Middleware to add correlation ID to logs
app.use((req, res, next) => {
  req.logger = logger.child({ 
    correlationId: req.correlationId(),
    userId: req.user?.id,
    ip: req.ip
  });
  next();
});
```

### Distributed Tracing
- Unique ID per request
- Passed through all services
- Included in all logs
- Track request flow

## Monitoring Strategy

### Application Performance Monitoring (APM)

#### Key Metrics
1. **Response Time**
   - p50, p95, p99 percentiles
   - Per endpoint
   - Per service

2. **Request Rate**
   - Requests per second
   - Per endpoint
   - Per user

3. **Error Rate**
   - Errors per second
   - Error percentage
   - Error types

4. **Throughput**
   - Successful requests
   - Failed requests
   - Total requests

### Infrastructure Monitoring

#### Server Metrics
- CPU usage
- Memory usage
- Disk I/O
- Network I/O
- Load average

#### Database Metrics
- Connection pool usage
- Query execution time
- Slow queries
- Replication lag
- Storage usage

#### Cache Metrics
- Cache hit rate
- Cache miss rate
- Memory usage
- Eviction rate

### Real-Time Monitoring

#### Health Checks
```javascript
app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      database: await checkDatabase(),
      redis: await checkRedis(),
      externalAPIs: await checkExternalAPIs()
    }
  };
  
  const isHealthy = Object.values(health.checks).every(c => c.status === 'ok');
  res.status(isHealthy ? 200 : 503).json(health);
});
```

#### Health Check Endpoints
- `/health` - Basic health check
- `/health/live` - Liveness probe
- `/health/ready` - Readiness probe

## Alerting Strategy

### Alert Levels

#### 1. Critical
- Service down
- Database unavailable
- Payment failures
- Immediate action required

#### 2. Warning
- High error rate
- Slow response times
- Resource exhaustion
- Attention needed

#### 3. Info
- Deployments
- Configuration changes
- Scheduled maintenance
- Informational

### Alert Channels
- Email notifications
- SMS alerts (critical only)
- Slack/Teams integration
- PagerDuty for on-call

### Alert Rules

#### Example Rules
```yaml
- alert: HighErrorRate
  condition: error_rate > 5%
  duration: 5 minutes
  severity: critical
  
- alert: SlowResponseTime
  condition: p95_response_time > 1s
  duration: 10 minutes
  severity: warning
  
- alert: DatabaseConnectionsHigh
  condition: db_connections > 80%
  duration: 5 minutes
  severity: warning
```

## Log Aggregation

### Centralized Logging
- ELK Stack (Elasticsearch, Logstash, Kibana)
- CloudWatch Logs (AWS)
- Datadog
- Splunk

### Log Retention
- Application logs: 30 days
- Access logs: 90 days
- Audit logs: 1 year
- Error logs: 90 days

## Dashboard Strategy

### Operational Dashboard
- Real-time metrics
- Error rates
- Response times
- Active users
- System health

### Business Dashboard
- Orders per hour
- Revenue metrics
- User registrations
- Restaurant activity
- Delivery performance

### Development Dashboard
- API usage
- Endpoint performance
- Error trends
- Deployment status

## Best Practices

1. **Structured Logging**: Use JSON format
2. **Correlation IDs**: Track requests across services
3. **Appropriate Levels**: Use correct log levels
4. **Sensitive Data**: Don't log passwords, tokens, PII
5. **Performance**: Async logging for production
6. **Retention**: Define retention policies
7. **Monitoring**: Monitor the monitoring system
8. **Alerts**: Avoid alert fatigue
9. **Documentation**: Document alert procedures
10. **Testing**: Test alerting system regularly
