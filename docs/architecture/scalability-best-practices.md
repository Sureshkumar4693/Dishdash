# Scalability Best Practices for MERN Applications

## Overview

Scalability is crucial for food delivery platforms that need to handle high traffic, real-time updates, and peak loads.

## Database Scalability

### MongoDB Optimization

#### Indexing Strategy
```javascript
// Frequently queried fields
db.users.createIndex({ email: 1 }, { unique: true })
db.orders.createIndex({ customerId: 1, createdAt: -1 })
db.restaurants.createIndex({ "address.coordinates": "2dsphere" })

// Compound indexes for common queries
db.orders.createIndex({ 
  restaurantId: 1, 
  status: 1, 
  createdAt: -1 
})
```

#### Read Replicas
- Primary for writes
- Replicas for reads
- Automatic failover
- Geographic distribution

#### Sharding Strategy
- Shard by `restaurantId` for orders
- Shard by `customerId` for user data
- Horizontal scaling

#### Connection Pooling
```javascript
mongoose.connect(uri, {
  maxPoolSize: 10,
  minPoolSize: 2,
  socketTimeoutMS: 45000,
})
```

### Query Optimization

#### Projection
```javascript
// Only fetch needed fields
User.find().select('email firstName lastName')
```

#### Pagination
```javascript
const page = 1;
const limit = 20;
const skip = (page - 1) * limit;

Order.find()
  .skip(skip)
  .limit(limit)
  .sort({ createdAt: -1 })
```

#### Aggregation Pipeline
```javascript
Order.aggregate([
  { $match: { status: 'delivered' } },
  { $group: { _id: '$restaurantId', total: { $sum: '$total' } } },
  { $sort: { total: -1 } },
  { $limit: 10 }
])
```

## Caching Strategy

### Redis Caching Layers

#### 1. Application-Level Cache
```javascript
// Cache restaurant data
const cacheKey = `restaurant:${restaurantId}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

const restaurant = await Restaurant.findById(restaurantId);
await redis.setex(cacheKey, 3600, JSON.stringify(restaurant));
```

#### 2. Session Cache
- Store user sessions
- JWT token blacklist
- Rate limiting counters

#### 3. Query Result Cache
- Cache expensive queries
- Invalidate on updates
- TTL-based expiration

### Cache Invalidation
```javascript
// Invalidate on update
await Restaurant.findByIdAndUpdate(id, data);
await redis.del(`restaurant:${id}`);
await redis.del('restaurants:list');
```

## Application Scalability

### Horizontal Scaling

#### Load Balancing
- Multiple API server instances
- Round-robin distribution
- Health check monitoring
- Session affinity (if needed)

#### Stateless Design
- No server-side sessions
- JWT tokens in requests
- Shared Redis for state

### Vertical Scaling
- Increase server resources
- Optimize code performance
- Database query optimization

## Real-Time Scalability

### Socket.IO Scaling

#### Redis Adapter
```javascript
const io = require('socket.io')(server);
const redisAdapter = require('socket.io-redis');
io.adapter(redisAdapter({ 
  host: 'localhost', 
  port: 6379 
}));
```

#### Multiple Socket.IO Instances
- Load balanced Socket.IO servers
- Redis pub/sub for message passing
- Sticky sessions for WebSocket

### Connection Management
```javascript
// Limit connections per user
const maxConnections = 5;
io.on('connection', (socket) => {
  const userConnections = getUserConnections(socket.userId);
  if (userConnections >= maxConnections) {
    socket.disconnect();
  }
});
```

## API Performance

### Response Compression
```javascript
const compression = require('compression');
app.use(compression());
```

### Request Batching
```javascript
// Batch multiple requests
POST /api/v1/batch
{
  "requests": [
    { "method": "GET", "url": "/users/1" },
    { "method": "GET", "url": "/orders/123" }
  ]
}
```

### GraphQL Consideration
- Single endpoint
- Client-defined queries
- Reduced over-fetching

## File Storage Scalability

### CDN Integration
- Static assets on CDN
- Image optimization
- Lazy loading

### Cloud Storage
- AWS S3 / Cloudinary
- Image resizing on upload
- Multiple image sizes

## Background Job Processing

### Queue System
```javascript
// Bull queue for background jobs
const Queue = require('bull');
const emailQueue = new Queue('emails', {
  redis: { host: 'localhost', port: 6379 }
});

emailQueue.process(async (job) => {
  await sendEmail(job.data);
});
```

### Job Types
- Email sending
- SMS sending
- Image processing
- Analytics aggregation
- Report generation

## Monitoring & Alerting

### Performance Metrics
- Response time (p50, p95, p99)
- Request rate
- Error rate
- Database query time
- Cache hit rate

### Resource Monitoring
- CPU usage
- Memory usage
- Disk I/O
- Network I/O

### Alerting Thresholds
- Response time > 1s
- Error rate > 1%
- CPU usage > 80%
- Memory usage > 90%

## Database Connection Management

### Connection Limits
```javascript
// Per-server connection limit
const maxConnections = 100;
const connectionPool = Math.floor(maxConnections / numServers);
```

### Connection Reuse
- Reuse connections
- Connection pooling
- Graceful connection closing

## Rate Limiting

### Per-User Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  keyGenerator: (req) => req.user?.id || req.ip
});
```

### Distributed Rate Limiting
- Redis-based counters
- Sliding window algorithm
- Per-endpoint limits

## Code Optimization

### Async/Await Best Practices
```javascript
// Parallel execution
const [user, orders] = await Promise.all([
  User.findById(userId),
  Order.find({ customerId: userId })
]);
```

### Lazy Loading
```javascript
// Load relationships on demand
const order = await Order.findById(id);
await order.populate('restaurantId');
```

### Memory Management
- Avoid memory leaks
- Proper cleanup
- Stream large datasets

## Geographic Distribution

### Multi-Region Deployment
- Deploy in multiple regions
- Database replication
- CDN distribution
- Regional data centers

### Edge Computing
- Process at edge
- Reduced latency
- Better user experience

## Auto-Scaling

### Horizontal Auto-Scaling
- Scale based on CPU
- Scale based on request rate
- Scale based on queue length
- Minimum/maximum instances

### Database Auto-Scaling
- MongoDB Atlas auto-scaling
- Read replica scaling
- Storage auto-scaling

## Performance Testing

### Load Testing
- Simulate peak traffic
- Identify bottlenecks
- Test auto-scaling
- Measure response times

### Stress Testing
- Test beyond capacity
- Failure point identification
- Recovery testing

## Best Practices Summary

1. **Database**: Indexes, read replicas, sharding
2. **Caching**: Redis for sessions, queries, results
3. **Load Balancing**: Multiple API instances
4. **Stateless**: JWT tokens, no server sessions
5. **CDN**: Static assets, images
6. **Queues**: Background job processing
7. **Monitoring**: Metrics, alerts, logging
8. **Auto-Scaling**: Automatic resource scaling
9. **Optimization**: Code, queries, connections
10. **Testing**: Load, stress, performance testing
