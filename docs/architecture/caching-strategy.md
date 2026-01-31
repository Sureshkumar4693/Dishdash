# Caching Strategy Using Redis

## Overview

Redis caching improves performance, reduces database load, and enhances user experience by storing frequently accessed data in memory.

## Caching Layers

### 1. Application-Level Cache
Cache application data and query results.

### 2. Session Cache
Store user sessions and authentication tokens.

### 3. Rate Limiting Cache
Track API rate limits and request counts.

### 4. Real-Time Data Cache
Store real-time data like delivery locations.

## Cache Patterns

### Cache-Aside (Lazy Loading)
```javascript
async function getRestaurant(id) {
  // 1. Check cache
  const cacheKey = `restaurant:${id}`;
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // 2. Fetch from database
  const restaurant = await Restaurant.findById(id);
  
  // 3. Store in cache
  await redis.setex(cacheKey, 3600, JSON.stringify(restaurant));
  
  return restaurant;
}
```

### Write-Through
```javascript
async function updateRestaurant(id, data) {
  // 1. Update database
  const restaurant = await Restaurant.findByIdAndUpdate(id, data);
  
  // 2. Update cache
  const cacheKey = `restaurant:${id}`;
  await redis.setex(cacheKey, 3600, JSON.stringify(restaurant));
  
  return restaurant;
}
```

### Write-Behind (Write-Back)
- Write to cache immediately
- Asynchronously write to database
- Better performance, risk of data loss

## Cache Keys Strategy

### Naming Convention
```
{resource}:{id}
{resource}:{id}:{subresource}
{resource}:{filter}:{value}
```

### Examples
```
restaurant:123
restaurant:123:menu
restaurant:123:orders
user:456:orders
orders:status:pending
menu:restaurant:123:category:pizza
```

## Cacheable Resources

### 1. Restaurant Data
```javascript
// Cache restaurant details
const cacheKey = `restaurant:${restaurantId}`;
const ttl = 3600; // 1 hour

// Cache restaurant list
const listKey = `restaurants:list:${page}:${limit}`;
const listTtl = 300; // 5 minutes
```

### 2. Menu Items
```javascript
// Cache menu items
const menuKey = `menu:restaurant:${restaurantId}`;
const menuTtl = 1800; // 30 minutes

// Cache menu categories
const categoryKey = `menu:restaurant:${restaurantId}:categories`;
const categoryTtl = 3600; // 1 hour
```

### 3. User Data
```javascript
// Cache user profile
const userKey = `user:${userId}`;
const userTtl = 1800; // 30 minutes

// Cache user addresses
const addressesKey = `user:${userId}:addresses`;
const addressesTtl = 3600; // 1 hour
```

### 4. Order Data
```javascript
// Cache active orders (short TTL)
const orderKey = `order:${orderId}`;
const orderTtl = 300; // 5 minutes

// Don't cache historical orders (frequently changing)
```

### 5. Search Results
```javascript
// Cache search results
const searchKey = `search:${query}:${filters}`;
const searchTtl = 300; // 5 minutes
```

## Cache Invalidation

### Time-Based Expiration (TTL)
```javascript
// Set expiration time
await redis.setex(key, ttl, value);

// Automatic expiration after TTL
```

### Event-Based Invalidation
```javascript
// Invalidate on update
async function updateRestaurant(id, data) {
  await Restaurant.findByIdAndUpdate(id, data);
  
  // Invalidate cache
  await redis.del(`restaurant:${id}`);
  await redis.del(`restaurant:${id}:menu`);
  
  // Invalidate related caches
  await invalidateRestaurantListCache();
}
```

### Pattern-Based Invalidation
```javascript
// Invalidate all restaurant-related caches
async function invalidateRestaurantCache(restaurantId) {
  const keys = await redis.keys(`restaurant:${restaurantId}*`);
  if (keys.length > 0) {
    await redis.del(...keys);
  }
}
```

## Session Management

### Session Storage
```javascript
// Store session
const sessionKey = `session:${sessionId}`;
await redis.setex(sessionKey, 86400, JSON.stringify(sessionData)); // 24 hours

// Retrieve session
const session = await redis.get(sessionKey);
```

### JWT Token Blacklist
```javascript
// Blacklist token on logout
const blacklistKey = `blacklist:token:${tokenId}`;
await redis.setex(blacklistKey, tokenExpiry, '1');

// Check blacklist
const isBlacklisted = await redis.exists(blacklistKey);
```

## Rate Limiting

### Token Bucket Algorithm
```javascript
async function checkRateLimit(userId, limit, window) {
  const key = `ratelimit:${userId}`;
  const current = await redis.incr(key);
  
  if (current === 1) {
    await redis.expire(key, window);
  }
  
  return current <= limit;
}
```

### Sliding Window
```javascript
async function slidingWindowRateLimit(userId, limit, window) {
  const key = `ratelimit:${userId}`;
  const now = Date.now();
  const windowStart = now - window * 1000;
  
  // Remove old entries
  await redis.zremrangebyscore(key, 0, windowStart);
  
  // Count current requests
  const count = await redis.zcard(key);
  
  if (count < limit) {
    await redis.zadd(key, now, `${now}-${Math.random()}`);
    await redis.expire(key, window);
    return true;
  }
  
  return false;
}
```

## Real-Time Data

### Delivery Location Updates
```javascript
// Store delivery partner location
const locationKey = `location:delivery:${deliveryPartnerId}`;
await redis.setex(locationKey, 60, JSON.stringify({
  lat: 40.7128,
  lng: -74.0060,
  timestamp: Date.now()
})); // 1 minute TTL

// Get nearby delivery partners
const nearby = await redis.georadius(
  'delivery:locations',
  longitude,
  latitude,
  radius,
  'km'
);
```

## Cache Warming

### Preload Frequently Accessed Data
```javascript
async function warmCache() {
  // Preload popular restaurants
  const popularRestaurants = await Restaurant.find()
    .sort({ rating: -1 })
    .limit(20);
  
  for (const restaurant of popularRestaurants) {
    const key = `restaurant:${restaurant._id}`;
    await redis.setex(key, 3600, JSON.stringify(restaurant));
  }
}
```

## Cache Metrics

### Monitor Cache Performance
```javascript
// Cache hit rate
const hits = await redis.get('cache:hits');
const misses = await redis.get('cache:misses');
const hitRate = hits / (hits + misses);

// Memory usage
const memory = await redis.info('memory');
```

## Redis Configuration

### Connection Pooling
```javascript
const redis = require('redis');
const client = redis.createClient({
  host: process.env.REDIS_HOST,
  port: process.env.REDIS_PORT,
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: 3,
  retryStrategy: (times) => {
    return Math.min(times * 50, 2000);
  }
});
```

### Redis Cluster (Production)
- Multiple Redis nodes
- Automatic failover
- Data sharding
- High availability

## Best Practices

1. **TTL Strategy**: Set appropriate TTLs
2. **Key Naming**: Consistent naming convention
3. **Serialization**: JSON for complex data
4. **Error Handling**: Handle Redis failures gracefully
5. **Cache Size**: Monitor memory usage
6. **Eviction Policy**: Configure appropriate policy
7. **Invalidation**: Invalidate on updates
8. **Monitoring**: Track hit/miss rates
9. **Fallback**: Fallback to database on cache miss
10. **Security**: Use password authentication

## Cache Invalidation Checklist

When updating data, invalidate:
- Direct resource cache
- Related resource caches
- List/collection caches
- Search result caches
- Aggregated data caches
