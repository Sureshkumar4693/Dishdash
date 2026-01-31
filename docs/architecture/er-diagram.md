# Entity Relationship Diagram (ERD)

## Visual Representation

```
┌─────────────────┐
│     USERS       │
├─────────────────┤
│ _id (PK)        │
│ email (UQ)      │
│ password        │
│ phone (UQ)      │
│ firstName       │
│ lastName        │
│ role            │
│ addresses[]     │
│ preferences     │
└────────┬────────┘
         │
         │ 1:N
         │
    ┌────┴─────────────────────────────────────┐
    │                                           │
    │                                           │
┌───▼──────────┐                    ┌──────────▼──────┐
│ RESTAURANTS  │                    │ DELIVERY_PARTNERS│
├──────────────┤                    ├──────────────────┤
│ _id (PK)     │                    │ _id (PK)         │
│ ownerId (FK) │◄───────────────────┤ userId (FK)      │
│ name         │                    │ vehicleType      │
│ slug (UQ)    │                    │ isAvailable      │
│ cuisine[]    │                    │ currentLocation  │
│ address      │                    │ rating           │
│ rating       │                    └──────────┬───────┘
│ isOpen       │                               │
└──────┬───────┘                               │
       │                                       │
       │ 1:N                                  │ 1:N
       │                                       │
┌──────▼───────┐                    ┌─────────▼────────┐
│ MENU_ITEMS   │                    │     ORDERS       │
├──────────────┤                    ├──────────────────┤
│ _id (PK)     │                    │ _id (PK)         │
│ restaurantId │                    │ orderNumber (UQ) │
│ name         │                    │ customerId (FK)  │
│ category     │                    │ restaurantId (FK) │
│ price        │                    │ deliveryPartnerId│
│ isAvailable  │                    │ items[]          │
└──────┬───────┘                    │ status           │
       │                            │ paymentStatus    │
       │ N:M                        │ total            │
       │                            │ timeline[]       │
       └────────────────────────────┴────────┬─────────┘
                                             │
                                             │ 1:1
                                             │
                                    ┌────────▼─────────┐
                                    │    PAYMENTS      │
                                    ├──────────────────┤
                                    │ _id (PK)         │
                                    │ orderId (FK)     │
                                    │ customerId (FK)  │
                                    │ amount           │
                                    │ status           │
                                    │ gatewayTxId      │
                                    └──────────────────┘

┌─────────────────┐
│     ORDERS      │
├─────────────────┤
│ _id (PK)        │
│ ...             │
└────────┬────────┘
         │
         │ 1:1
         │
┌────────▼─────────┐
│     RATINGS      │
├──────────────────┤
│ _id (PK)         │
│ orderId (FK)     │
│ customerId (FK)  │
│ restaurantId (FK)│
│ deliveryPartnerId│
│ restaurantRating │
│ deliveryRating   │
└──────────────────┘

┌─────────────────┐
│     USERS       │
├─────────────────┤
│ _id (PK)        │
│ ...             │
└────────┬────────┘
         │
         │ 1:N
         │
┌────────▼─────────┐
│  NOTIFICATIONS  │
├──────────────────┤
│ _id (PK)         │
│ userId (FK)      │
│ type             │
│ title            │
│ message          │
│ isRead           │
└──────────────────┘

┌─────────────────┐
│   PROMO_CODES   │
├─────────────────┤
│ _id (PK)        │
│ code (UQ)       │
│ type            │
│ value           │
│ validUntil      │
│ isActive        │
└─────────────────┘
```

## Relationship Details

### 1. User → Restaurant (1:1)
- **Type**: One-to-One
- **Description**: Each restaurant has one owner (user)
- **Foreign Key**: `Restaurant.ownerId` → `User._id`
- **Constraints**: One user can own one restaurant

### 2. User → Delivery Partner (1:1)
- **Type**: One-to-One
- **Description**: Each delivery partner is a user
- **Foreign Key**: `DeliveryPartner.userId` → `User._id`
- **Constraints**: One user can be one delivery partner

### 3. Restaurant → Menu Items (1:N)
- **Type**: One-to-Many
- **Description**: One restaurant has many menu items
- **Foreign Key**: `MenuItem.restaurantId` → `Restaurant._id`
- **Constraints**: Menu items belong to one restaurant

### 4. User → Orders (1:N) - Customer
- **Type**: One-to-Many
- **Description**: One customer can place many orders
- **Foreign Key**: `Order.customerId` → `User._id`
- **Constraints**: Orders belong to one customer

### 5. Restaurant → Orders (1:N)
- **Type**: One-to-Many
- **Description**: One restaurant receives many orders
- **Foreign Key**: `Order.restaurantId` → `Restaurant._id`
- **Constraints**: Orders belong to one restaurant

### 6. Delivery Partner → Orders (1:N)
- **Type**: One-to-Many
- **Description**: One delivery partner handles many orders
- **Foreign Key**: `Order.deliveryPartnerId` → `User._id`
- **Constraints**: Orders can be assigned to one delivery partner

### 7. Menu Items → Orders (N:M)
- **Type**: Many-to-Many
- **Description**: Many menu items in many orders
- **Implementation**: Through `Order.items[]` array
- **Constraints**: Order items reference menu items

### 8. Order → Payment (1:1)
- **Type**: One-to-One
- **Description**: Each order has one payment record
- **Foreign Key**: `Payment.orderId` → `Order._id`
- **Constraints**: One payment per order

### 9. Order → Rating (1:1)
- **Type**: One-to-One
- **Description**: Each order can have one rating
- **Foreign Key**: `Rating.orderId` → `Order._id`
- **Constraints**: One rating per order

### 10. User → Notifications (1:N)
- **Type**: One-to-Many
- **Description**: One user receives many notifications
- **Foreign Key**: `Notification.userId` → `User._id`
- **Constraints**: Notifications belong to one user

## Cardinality Summary

| Relationship | Type | Cardinality |
|--------------|------|-------------|
| User → Restaurant | Ownership | 1:1 |
| User → Delivery Partner | Identity | 1:1 |
| Restaurant → Menu Items | Contains | 1:N |
| User → Orders (Customer) | Places | 1:N |
| Restaurant → Orders | Receives | 1:N |
| Delivery Partner → Orders | Delivers | 1:N |
| Menu Items ↔ Orders | Contains | N:M |
| Order → Payment | Has | 1:1 |
| Order → Rating | Has | 1:1 |
| User → Notifications | Receives | 1:N |

## Key Constraints

### Primary Keys (PK)
- All collections have `_id` as primary key
- `Order.orderNumber` is unique identifier

### Foreign Keys (FK)
- `Restaurant.ownerId` → `User._id`
- `DeliveryPartner.userId` → `User._id`
- `MenuItem.restaurantId` → `Restaurant._id`
- `Order.customerId` → `User._id`
- `Order.restaurantId` → `Restaurant._id`
- `Order.deliveryPartnerId` → `User._id`
- `Payment.orderId` → `Order._id`
- `Rating.orderId` → `Order._id`
- `Notification.userId` → `User._id`

### Unique Constraints (UQ)
- `User.email`
- `User.phone`
- `Restaurant.slug`
- `Order.orderNumber`
- `PromoCode.code`
- `Rating.orderId` (one rating per order)

## Data Flow Relationships

### Order Lifecycle
```
Customer (User)
    ↓ creates
Order
    ↓ contains
Menu Items
    ↓ assigned to
Restaurant
    ↓ assigned to
Delivery Partner (User)
    ↓ generates
Payment
    ↓ receives
Rating
```

### Notification Flow
```
Order Status Change
    ↓ triggers
Notification
    ↓ sent to
User (Customer/Restaurant/Delivery Partner)
```
