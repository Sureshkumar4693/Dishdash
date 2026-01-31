# Role-Based Access Control (RBAC) Model

## Overview

DishDash implements a comprehensive RBAC system with four primary roles: Customer, Restaurant, Delivery Partner, and Admin.

## Role Definitions

### 1. Customer
**Purpose**: End users who browse restaurants and place orders

**Permissions**:
- View restaurants and menus
- Add items to cart
- Place orders
- View own order history
- Update own profile
- Manage own addresses
- Rate restaurants and delivery partners
- Cancel own orders (before preparation)
- Request refunds
- View own transactions

**Restrictions**:
- Cannot access restaurant management
- Cannot access delivery features
- Cannot access admin features
- Cannot view other users' data

### 2. Restaurant
**Purpose**: Restaurant owners/managers managing their business

**Permissions**:
- Manage restaurant profile
- Create/update/delete menu items
- View own orders
- Accept/reject orders
- Update order status (preparing, ready)
- Set availability status
- View restaurant analytics
- Manage restaurant settings
- View earnings/reports
- Update preparation time

**Restrictions**:
- Cannot access other restaurants' data
- Cannot access delivery features
- Cannot access admin features
- Cannot modify platform settings

### 3. Delivery Partner
**Purpose**: Delivery personnel managing deliveries

**Permissions**:
- View assigned orders
- Accept/reject delivery assignments
- Update delivery status
- Update live location
- Mark orders as picked up
- Mark orders as delivered
- View delivery history
- View earnings
- Update availability status
- View delivery analytics

**Restrictions**:
- Cannot access restaurant management
- Cannot access customer data (except delivery address)
- Cannot access admin features
- Cannot modify orders

### 4. Admin
**Purpose**: Platform administrators with full access

**Permissions**:
- Full access to all resources
- User management (CRUD)
- Restaurant approval/rejection
- Delivery partner verification
- Order management (override, cancel)
- Platform configuration
- View all analytics
- Content moderation
- Financial reports
- System monitoring
- Feature flag management
- Audit log access

**Restrictions**:
- None (full platform access)

## Permission Structure

### Permission Format
```
<resource>:<action>
```

### Resources
- `users` - User management
- `restaurants` - Restaurant management
- `orders` - Order management
- `menu` - Menu items
- `delivery` - Delivery operations
- `payments` - Payment operations
- `analytics` - Analytics access
- `admin` - Admin operations
- `notifications` - Notification management

### Actions
- `create` - Create new resource
- `read` - View resource
- `update` - Modify resource
- `delete` - Remove resource
- `manage` - Full control over resource

## Permission Matrix

| Resource | Customer | Restaurant | Delivery Partner | Admin |
|----------|----------|------------|------------------|-------|
| users:read (own) | ✅ | ❌ | ❌ | ✅ |
| users:update (own) | ✅ | ❌ | ❌ | ✅ |
| users:read (all) | ❌ | ❌ | ❌ | ✅ |
| restaurants:read | ✅ | ✅ (own) | ❌ | ✅ |
| restaurants:create | ❌ | ❌ | ❌ | ✅ |
| restaurants:update | ❌ | ✅ (own) | ❌ | ✅ |
| menu:read | ✅ | ✅ (own) | ❌ | ✅ |
| menu:create | ❌ | ✅ (own) | ❌ | ✅ |
| menu:update | ❌ | ✅ (own) | ❌ | ✅ |
| orders:create | ✅ | ❌ | ❌ | ✅ |
| orders:read (own) | ✅ | ✅ (own) | ✅ (assigned) | ✅ |
| orders:update | ❌ | ✅ (own, status) | ✅ (assigned, status) | ✅ |
| orders:cancel | ✅ (own, early) | ❌ | ❌ | ✅ |
| delivery:assign | ❌ | ❌ | ❌ | ✅ |
| delivery:accept | ❌ | ❌ | ✅ | ✅ |
| delivery:update_location | ❌ | ❌ | ✅ | ✅ |
| payments:read (own) | ✅ | ✅ (own) | ✅ (own) | ✅ |
| payments:create | ✅ | ❌ | ❌ | ✅ |
| analytics:read | ❌ | ✅ (own) | ✅ (own) | ✅ |
| admin:manage | ❌ | ❌ | ❌ | ✅ |

## Implementation

### Role Enum
```javascript
const ROLES = {
  CUSTOMER: 'customer',
  RESTAURANT: 'restaurant',
  DELIVERY_PARTNER: 'delivery_partner',
  ADMIN: 'admin'
};
```

### Permission Check Middleware
```javascript
const checkPermission = (resource, action) => {
  return async (req, res, next) => {
    const userRole = req.user.role;
    const permissions = ROLE_PERMISSIONS[userRole];
    
    const permission = `${resource}:${action}`;
    
    if (permissions.includes(permission) || permissions.includes(`${resource}:manage`)) {
      // Additional resource-level check (own vs all)
      if (requiresOwnership(resource, action)) {
        if (await checkOwnership(req, resource)) {
          return next();
        }
        return res.status(403).json({ error: 'Access denied' });
      }
      return next();
    }
    
    return res.status(403).json({ error: 'Insufficient permissions' });
  };
};
```

### Resource Ownership Check
- **Own Resources**: User can only access their own data
- **Assigned Resources**: Delivery partner can access assigned orders
- **Restaurant Resources**: Restaurant can access their own restaurant data
- **Admin Override**: Admin can access all resources

## Role Hierarchy

```
Admin (Highest)
  └─ Full access to all resources

Restaurant
  └─ Access to own restaurant and orders

Delivery Partner
  └─ Access to assigned deliveries

Customer (Lowest)
  └─ Access to own profile and orders
```

## Dynamic Permissions

### Feature Flags
- Admin can enable/disable features per role
- A/B testing capabilities
- Gradual feature rollout

### Custom Permissions
- Restaurant can grant permissions to staff
- Admin can create custom roles
- Permission inheritance support

## Security Considerations

1. **Token-Based**: Permissions embedded in JWT token
2. **Server-Side Validation**: Always validate on server
3. **Resource-Level Checks**: Verify ownership/assignment
4. **Audit Logging**: Log all permission checks
5. **Rate Limiting**: Per-role rate limits
6. **Session Management**: Token expiration and refresh
