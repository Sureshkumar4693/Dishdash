# Database Schema Design

## Overview

DishDash uses MongoDB with Mongoose ODM. The schema is designed for scalability, performance, and data integrity.

## Collections

### 1. Users Collection

```javascript
{
  _id: ObjectId,
  email: String (unique, required, indexed),
  password: String (hashed, required),
  phone: String (unique, indexed),
  firstName: String (required),
  lastName: String (required),
  role: String (enum: ['customer', 'restaurant', 'delivery_partner', 'admin'], required, indexed),
  isEmailVerified: Boolean (default: false),
  isPhoneVerified: Boolean (default: false),
  isActive: Boolean (default: true, indexed),
  profileImage: String (URL),
  addresses: [{
    _id: ObjectId,
    type: String (enum: ['home', 'work', 'other']),
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    },
    isDefault: Boolean
  }],
  preferences: {
    language: String (default: 'en'),
    currency: String (default: 'USD'),
    notifications: {
      email: Boolean (default: true),
      sms: Boolean (default: true),
      push: Boolean (default: true)
    }
  },
  failedLoginAttempts: Number (default: 0),
  accountLockedUntil: Date,
  lastLogin: Date,
  createdAt: Date (indexed),
  updatedAt: Date,
  deletedAt: Date (soft delete)
}
```

**Indexes**:
- `email`: unique
- `phone`: unique
- `role`: index
- `isActive`: index
- `createdAt`: index

### 2. Restaurants Collection

```javascript
{
  _id: ObjectId,
  ownerId: ObjectId (ref: 'User', required, indexed),
  name: String (required, indexed),
  slug: String (unique, indexed),
  description: String,
  cuisine: [String] (indexed),
  phone: String (required),
  email: String,
  address: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    coordinates: {
      lat: Number (required, indexed),
      lng: Number (required, indexed)
    }
  },
  images: [String],
  logo: String,
  rating: Number (default: 0, indexed),
  totalRatings: Number (default: 0),
  isVerified: Boolean (default: false, indexed),
  isActive: Boolean (default: true, indexed),
  isOpen: Boolean (default: false, indexed),
  openingHours: {
    monday: { open: String, close: String, isClosed: Boolean },
    tuesday: { open: String, close: String, isClosed: Boolean },
    wednesday: { open: String, close: String, isClosed: Boolean },
    thursday: { open: String, close: String, isClosed: Boolean },
    friday: { open: String, close: String, isClosed: Boolean },
    saturday: { open: String, close: String, isClosed: Boolean },
    sunday: { open: String, close: String, isClosed: Boolean }
  },
  deliveryRadius: Number (default: 5), // km
  estimatedPrepTime: Number (default: 30), // minutes
  minOrderAmount: Number (default: 0),
  deliveryFee: Number (default: 0),
  commissionRate: Number (default: 15), // percentage
  paymentMethods: [String],
  createdAt: Date (indexed),
  updatedAt: Date,
  deletedAt: Date
}
```

**Indexes**:
- `ownerId`: index
- `slug`: unique
- `cuisine`: index
- `address.coordinates`: 2dsphere (geospatial)
- `rating`: index
- `isVerified`: index
- `isActive`: index
- `isOpen`: index

### 3. Menu Items Collection

```javascript
{
  _id: ObjectId,
  restaurantId: ObjectId (ref: 'Restaurant', required, indexed),
  name: String (required),
  description: String,
  category: String (required, indexed),
  price: Number (required),
  image: String,
  isVegetarian: Boolean (default: false, indexed),
  isVegan: Boolean (default: false, indexed),
  isAvailable: Boolean (default: true, indexed),
  ingredients: [String],
  allergens: [String],
  nutritionInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number
  },
  variants: [{
    name: String,
    price: Number
  }],
  addons: [{
    name: String,
    price: Number
  }],
  rating: Number (default: 0),
  totalRatings: Number (default: 0),
  orderCount: Number (default: 0),
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date
}
```

**Indexes**:
- `restaurantId`: index
- `category`: index
- `isAvailable`: index
- `isVegetarian`: index
- `isVegan`: index

### 4. Orders Collection

```javascript
{
  _id: ObjectId,
  orderNumber: String (unique, required, indexed),
  customerId: ObjectId (ref: 'User', required, indexed),
  restaurantId: ObjectId (ref: 'Restaurant', required, indexed),
  deliveryPartnerId: ObjectId (ref: 'User'),
  items: [{
    menuItemId: ObjectId (ref: 'MenuItem'),
    name: String,
    quantity: Number,
    price: Number,
    variant: String,
    addons: [{
      name: String,
      price: Number
    }],
    subtotal: Number
  }],
  subtotal: Number (required),
  tax: Number (required),
  deliveryFee: Number (required),
  discount: Number (default: 0),
  total: Number (required),
  paymentMethod: String (enum: ['card', 'cod', 'wallet', 'upi']),
  paymentStatus: String (enum: ['pending', 'paid', 'failed', 'refunded'], default: 'pending', indexed),
  status: String (enum: [
    'pending',
    'confirmed',
    'preparing',
    'ready',
    'assigned',
    'picked_up',
    'on_the_way',
    'delivered',
    'cancelled'
  ], default: 'pending', indexed),
  deliveryAddress: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    zipCode: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  restaurantAddress: {
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  estimatedPrepTime: Number, // minutes
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date,
  timeline: [{
    status: String,
    timestamp: Date,
    note: String
  }],
  cancellationReason: String,
  refundAmount: Number,
  createdAt: Date (indexed),
  updatedAt: Date,
  deletedAt: Date
}
```

**Indexes**:
- `orderNumber`: unique
- `customerId`: index
- `restaurantId`: index
- `deliveryPartnerId`: index
- `status`: index
- `paymentStatus`: index
- `createdAt`: index
- Compound: `{customerId, createdAt}`

### 5. Delivery Partners Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required, unique, indexed),
  vehicleType: String (enum: ['bike', 'car', 'scooter']),
  vehicleNumber: String,
  licenseNumber: String,
  isVerified: Boolean (default: false, indexed),
  isAvailable: Boolean (default: false, indexed),
  currentLocation: {
    coordinates: {
      lat: Number,
      lng: Number
    },
    updatedAt: Date
  },
  rating: Number (default: 0),
  totalRatings: Number (default: 0),
  totalDeliveries: Number (default: 0),
  totalEarnings: Number (default: 0),
  activeDeliveries: [ObjectId] (ref: 'Order'),
  shift: {
    startTime: Date,
    endTime: Date,
    isActive: Boolean
  },
  documents: {
    license: String,
    vehicleRegistration: String,
    insurance: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `userId`: unique
- `isVerified`: index
- `isAvailable`: index
- `currentLocation.coordinates`: 2dsphere
- `rating`: index

### 6. Payments Collection

```javascript
{
  _id: ObjectId,
  orderId: ObjectId (ref: 'Order', required, indexed),
  customerId: ObjectId (ref: 'User', required, indexed),
  amount: Number (required),
  currency: String (default: 'USD'),
  paymentMethod: String (required),
  paymentGateway: String (enum: ['razorpay', 'stripe', 'cod']),
  gatewayTransactionId: String,
  gatewayResponse: Object,
  status: String (enum: ['pending', 'processing', 'success', 'failed', 'refunded'], default: 'pending', indexed),
  refundAmount: Number,
  refundReason: String,
  refundedAt: Date,
  createdAt: Date (indexed),
  updatedAt: Date
}
```

**Indexes**:
- `orderId`: index
- `customerId`: index
- `status`: index
- `gatewayTransactionId`: index
- `createdAt`: index

### 7. Ratings Collection

```javascript
{
  _id: ObjectId,
  orderId: ObjectId (ref: 'Order', required, indexed),
  customerId: ObjectId (ref: 'User', required, indexed),
  restaurantId: ObjectId (ref: 'Restaurant', indexed),
  deliveryPartnerId: ObjectId (ref: 'User', indexed),
  restaurantRating: Number (min: 1, max: 5),
  restaurantComment: String,
  deliveryRating: Number (min: 1, max: 5),
  deliveryComment: String,
  createdAt: Date (indexed),
  updatedAt: Date
}
```

**Indexes**:
- `orderId`: unique
- `customerId`: index
- `restaurantId`: index
- `deliveryPartnerId`: index

### 8. Promo Codes Collection

```javascript
{
  _id: ObjectId,
  code: String (unique, required, uppercase, indexed),
  type: String (enum: ['percentage', 'fixed'], required),
  value: Number (required),
  minOrderAmount: Number,
  maxDiscount: Number,
  validFrom: Date (required),
  validUntil: Date (required, indexed),
  usageLimit: Number,
  usedCount: Number (default: 0),
  isActive: Boolean (default: true, indexed),
  applicableTo: {
    restaurants: [ObjectId],
    cuisines: [String],
    users: [ObjectId]
  },
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `code`: unique
- `validUntil`: index
- `isActive`: index

### 9. Notifications Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', required, indexed),
  type: String (enum: ['order', 'delivery', 'promotion', 'system'], required),
  title: String (required),
  message: String (required),
  data: Object,
  isRead: Boolean (default: false, indexed),
  createdAt: Date (indexed)
}
```

**Indexes**:
- `userId`: index
- `isRead`: index
- `createdAt`: index
- Compound: `{userId, isRead, createdAt}`

### 10. Audit Logs Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: 'User', indexed),
  action: String (required),
  resource: String (required),
  resourceId: ObjectId,
  changes: Object,
  ipAddress: String,
  userAgent: String,
  createdAt: Date (indexed)
}
```

**Indexes**:
- `userId`: index
- `resource`: index
- `createdAt`: index
- Compound: `{resource, resourceId}`

## Relationships

### User → Restaurant
- One-to-One (owner)
- One-to-Many (staff members - future)

### Restaurant → Menu Items
- One-to-Many

### User → Orders
- One-to-Many (customer)
- One-to-Many (restaurant owner)
- One-to-Many (delivery partner)

### Order → Menu Items
- Many-to-Many (through order items)

### Order → Payment
- One-to-One

### Order → Rating
- One-to-One

## Data Integrity

### Referential Integrity
- Use Mongoose references with `ref`
- Cascade delete handlers where appropriate
- Soft deletes for important data

### Validation
- Schema-level validation
- Application-level validation
- Unique constraints
- Required fields

### Indexing Strategy
- Index frequently queried fields
- Compound indexes for common queries
- Geospatial indexes for location queries
- Text indexes for search

## Performance Optimizations

1. **Pagination**: Limit query results
2. **Projection**: Select only needed fields
3. **Aggregation**: Use aggregation pipeline for complex queries
4. **Caching**: Cache frequently accessed data in Redis
5. **Connection Pooling**: Reuse database connections
6. **Read Replicas**: Use read replicas for read-heavy operations
