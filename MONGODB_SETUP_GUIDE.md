# MongoDB Setup Guide for DishDash

This guide will help you set up MongoDB Compass and connect it to your DishDash project.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Install MongoDB](#install-mongodb)
3. [Install MongoDB Compass](#install-mongodb-compass)
4. [Connect to Database](#connect-to-database)
5. [Seed Database](#seed-database)
6. [Verify Connection](#verify-connection)
7. [Database Structure](#database-structure)

---

## 🔧 Prerequisites

- Windows 10 or later
- Node.js installed
- Internet connection for downloading MongoDB

---

## 📥 Install MongoDB

### Option 1: MongoDB Community Server (Recommended)

1. **Download MongoDB**
   - Go to: https://www.mongodb.com/try/download/community
   - Select:
     - Version: Latest (7.0 or higher)
     - Platform: Windows
     - Package: MSI
   - Click **Download**

2. **Install MongoDB**
   - Run the downloaded `.msi` file
   - Choose **Complete** installation
   - ✅ Check **"Install MongoDB as a Service"**
   - ✅ Check **"Install MongoDB Compass"** (GUI tool)
   - Click **Install**

3. **Verify Installation**
   Open PowerShell or Command Prompt and run:
   ```powershell
   mongod --version
   ```
   You should see the MongoDB version information.

4. **Start MongoDB Service**
   MongoDB should start automatically. To check:
   ```powershell
   Get-Service -Name MongoDB
   ```
   
   If not running, start it:
   ```powershell
   Start-Service -Name MongoDB
   ```

---

## 🖥️ Install MongoDB Compass (if not installed)

MongoDB Compass is a GUI for MongoDB that makes it easy to visualize and manage your data.

1. **Download**
   - Go to: https://www.mongodb.com/try/download/compass
   - Select **Windows 64-bit (7.0 or higher)**
   - Click **Download**

2. **Install**
   - Run the downloaded installer
   - Follow the installation wizard
   - Launch MongoDB Compass

---

## 🔌 Connect to Database

### Step 1: Configure Your Project

Your `.env` file is already configured:
```env
MONGODB_URI=mongodb://localhost:27017/dishdash
```

This means:
- **Host**: localhost (your computer)
- **Port**: 27017 (default MongoDB port)
- **Database**: dishdash

### Step 2: Connect Using MongoDB Compass

1. **Open MongoDB Compass**

2. **Connection String**
   In the connection window, enter:
   ```
   mongodb://localhost:27017
   ```

3. **Click "Connect"**

4. **You should see:**
   - `admin` database (default)
   - `config` database (default)
   - `local` database (default)
   - `dishdash` database (will appear after seeding)

---

## 🌱 Seed Database

Your project includes a seed script to populate the database with sample data.

### Step 1: Run the Seed Script

Open PowerShell/Terminal in the backend directory:

```powershell
cd d:\DishDash\backend
```

Run the seed script:
```powershell
node seed.js
```

### Expected Output:
```
✅ MongoDB Connected
🗑️  Cleared existing data
✅ Admin user created: admin@dishdash.com
✅ Created 2 customers
✅ Restaurant owner created
✅ Created 2 restaurants
✅ Created 8 menu items

🎉 Database seeded successfully!

📊 Summary:
   • Users: 4 (1 admin, 2 customers, 1 owner)
   • Restaurants: 2
   • Menu Items: 8

🔑 Login Credentials:
   Admin:
   - Email: admin@dishdash.com
   - Password: Admin@123

   Customer:
   - Email: customer1@example.com
   - Password: Password@123

   Restaurant Owner:
   - Email: owner@goldspoon.com
   - Password: Owner@123

✅ Database connection closed
```

### Step 2: Verify in MongoDB Compass

1. **Refresh** the database list in MongoDB Compass
2. Click on **dishdash** database
3. You should see these collections:
   - 📄 **users** (4 documents)
   - 📄 **restaurants** (2 documents)
   - 📄 **menuitems** (8 documents)
   - 📄 **orders** (0 documents - empty initially)
   - 📄 **payments** (0 documents - empty initially)
   - 📄 **carts** (0 documents - empty initially)
   - 📄 **ratings** (0 documents - empty initially)

---

## ✅ Verify Connection

### Test 1: Check Backend Connection

1. Make sure backend is running:
   ```powershell
   cd d:\DishDash\backend
   npm start
   ```

2. Look for this log:
   ```
   MongoDB connected
   Server running on port 5001 in development mode
   ```

### Test 2: Test Login API

Open PowerShell and run:
```powershell
curl -X POST http://localhost:5001/api/v1/auth/login `
  -H "Content-Type: application/json" `
  -d '{"email":"customer1@example.com","password":"Password@123"}'
```

Expected response:
```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "user": {
      "id": "...",
      "email": "customer1@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  }
}
```

### Test 3: Login via Frontend

1. Open browser: `http://localhost:3001`
2. Click **Login**
3. Enter:
   - Email: `customer1@example.com`
   - Password: `Password@123`
4. Should redirect to homepage ✅

---

## 🗄️ Database Structure

### Collections Overview

#### 1. **users** Collection
Stores all user data (customers, restaurant owners, delivery partners, admins)

**Fields:**
- `_id`: Unique identifier
- `email`: User email (unique)
- `password`: Hashed password
- `firstName`, `lastName`: User name
- `role`: customer | restaurant | delivery_partner | admin
- `addresses`: Array of delivery addresses
- `phone`: Contact number
- `isEmailVerified`: Email verification status
- `createdAt`, `updatedAt`: Timestamps

**Sample Document:**
```json
{
  "_id": "ObjectId(...)",
  "email": "customer1@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "role": "customer",
  "phone": "+919876543211",
  "isEmailVerified": true,
  "addresses": [{
    "type": "home",
    "addressLine1": "123 Main Street",
    "city": "Mumbai",
    "zipCode": "400001"
  }],
  "createdAt": "2026-01-31T04:24:13.000Z"
}
```

#### 2. **restaurants** Collection
Stores restaurant information

**Fields:**
- `_id`: Unique identifier
- `ownerId`: Reference to User (restaurant owner)
- `name`: Restaurant name
- `slug`: URL-friendly name
- `description`: Restaurant description
- `cuisine`: Array of cuisine types
- `address`: Complete address with coordinates
- `images`, `logo`: Restaurant images
- `rating`, `totalRatings`: Rating information
- `isVerified`, `isActive`, `isOpen`: Status flags
- `openingHours`: Operating hours
- `deliveryRadius`, `deliveryFee`: Delivery info
- `minOrderAmount`: Minimum order value

#### 3. **menuitems** Collection
Stores food items for each restaurant

**Fields:**
- `_id`: Unique identifier
- `restaurantId`: Reference to Restaurant
- `name`: Item name
- `description`: Item description
- `category`: Breakfast, Lunch, Dinner, etc.
- `price`: Item price
- `image`: Item image URL
- `isVegetarian`, `isVegan`: Diet preferences
- `isAvailable`: Availability status
- `ingredients`: Array of ingredients
- `rating`, `totalRatings`: Rating info
- `orderCount`: Popularity metric

#### 4. **orders** Collection
Stores customer orders (populated when orders are placed)

**Fields:**
- `orderNumber`: Unique order ID
- `customerId`: Reference to User
- `restaurantId`: Reference to Restaurant
- `items`: Array of ordered items
- `subtotal`, `tax`, `deliveryFee`, `total`: Pricing
- `status`: pending | confirmed | preparing | delivered | cancelled
- `paymentMethod`: card | cod | wallet | upi
- `paymentStatus`: pending | paid | failed
- `deliveryAddress`: Delivery location
- `timeline`: Order status history

#### 5. **carts** Collection
Stores active carts (populated when users add items)

#### 6. **payments** Collection
Stores payment transactions

#### 7. **ratings** Collection
Stores user reviews and ratings

---

## 🔍 Useful MongoDB Compass Operations

### Browse Data
1. Click on a collection (e.g., `users`)
2. View all documents in list view
3. Click on a document to see full details

### Search/Filter
In the filter bar, enter MongoDB query:
```json
{ "role": "customer" }
```
```json
{ "email": "admin@dishdash.com" }
```
```json
{ "isVegetarian": true }
```

### Add New Document
1. Click **ADD DATA** → **Insert Document**
2. Enter JSON data
3. Click **Insert**

### Update Document
1. Hover over a document
2. Click the **pencil icon** (Edit)
3. Modify fields
4. Click **Update**

### Delete Document
1. Hover over a document
2. Click the **trash icon** (Delete)
3. Confirm deletion

---

## 🎯 Common MongoDB Commands (via Compass Shell)

At the bottom of Compass, click **>_MONGOSH** to open the shell:

### Show all databases:
```javascript
show dbs
```

### Switch to dishdash database:
```javascript
use dishdash
```

### Show all collections:
```javascript
show collections
```

### Count documents:
```javascript
db.users.countDocuments()
db.restaurants.countDocuments()
db.menuitems.countDocuments()
```

### Find all users:
```javascript
db.users.find().pretty()
```

### Find customers only:
```javascript
db.users.find({ role: "customer" }).pretty()
```

### Find vegetarian items:
```javascript
db.menuitems.find({ isVegetarian: true }).pretty()
```

### Find by restaurant:
```javascript
// First get restaurant ID
db.restaurants.findOne({ name: "The Golden Spoon" })

// Then find menu items
db.menuitems.find({ restaurantId: ObjectId("...") }).pretty()
```

---

## 🚀 Next Steps

1. ✅ MongoDB is installed and running
2. ✅ Database is seeded with sample data
3. ✅ MongoDB Compass is connected
4. ✅ Backend can connect to database

### Now you can:
- 👤 **Login** with the test accounts
- 🍕 **Browse** menu items (from database)
- 🛒 **Add to cart** (will store in database)
- 📦 **Place orders** (will create order documents)
- ⭐ **Rate restaurants** (will create rating documents)

---

## 🆘 Troubleshooting

### MongoDB Service Not Running

```powershell
# Check service status
Get-Service -Name MongoDB

# Start service
Start-Service -Name MongoDB

# Restart service
Restart-Service -Name MongoDB
```

### Connection Refused

1. Check if MongoDB is running
2. Verify port 27017 is not blocked
3. Check firewall settings

### Can't Connect to localhost:27017

Try using 127.0.0.1 instead:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/dishdash
```

### Database Not Appearing in Compass

1. Refresh the database list
2. Run the seed script again
3. Check if backend is connected successfully

---

## 📚 Additional Resources

- MongoDB Manual: https://docs.mongodb.com/manual/
- MongoDB Compass Docs: https://docs.mongodb.com/compass/
- Mongoose Docs: https://mongoosejs.com/docs/

---

**Status:** ✅ Ready to use!  
**Last Updated:** 2026-01-31
