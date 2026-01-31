# DishDash - Advanced MERN Food Delivery Platform

A production-grade, scalable food delivery platform built with MongoDB, Express.js, React, and Node.js.

## 🏗️ Architecture Overview

DishDash is a microservice-ready MERN stack application designed for scalability, real-time tracking, and secure payment processing.

## 📁 Project Structure

```
DishDash/
├── backend/                 # Express.js backend
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   ├── validators/     # Request validators
│   │   └── app.js          # Express app setup
│   ├── tests/              # Backend tests
│   └── server.js           # Server entry point
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── store/          # Redux store
│   │   ├── services/       # API services
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Utilities
│   │   └── App.js          # Root component
│   └── public/              # Static assets
├── admin-panel/             # Admin dashboard (React)
├── delivery-app/            # Delivery partner app (React Native/React)
├── docs/                    # Documentation
│   ├── architecture/       # Architecture docs
│   ├── api/                # API documentation
│   └── deployment/         # Deployment guides
├── docker/                  # Docker configurations
├── scripts/                 # Utility scripts
└── .github/                 # CI/CD workflows
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+
- Redis 7+
- npm or yarn

### Installation

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Install admin panel dependencies
cd ../admin-panel
npm install
```

### Environment Setup

Copy `.env.example` files and configure:
- `backend/.env`
- `frontend/.env`
- `admin-panel/.env`

### Running the Application

```bash
# Start MongoDB
mongod

# Start Redis
redis-server

# Start backend (from backend/)
npm run dev

# Start frontend (from frontend/)
npm start

# Start admin panel (from admin-panel/)
npm start
```

## 🔐 Roles & Permissions

- **Customer**: Browse restaurants, place orders, track deliveries
- **Restaurant**: Manage menu, accept/reject orders, update status
- **Delivery Partner**: Accept deliveries, update location, mark delivered
- **Admin**: Full platform management, analytics, moderation

## 📚 Documentation

- [System Architecture](./docs/architecture/system-architecture.md)
- [API Documentation](./docs/api/api-documentation.md)
- [Database Schema](./docs/architecture/database-schema.md)
- [Deployment Guide](./docs/deployment/deployment-guide.md)

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, MongoDB, Redis, Socket.IO
- **Frontend**: React, Redux Toolkit, React Router, Material-UI
- **Authentication**: JWT, OAuth 2.0
- **Payments**: Razorpay, Stripe
- **Real-time**: Socket.IO
- **Deployment**: Docker, AWS, Vercel

## 📝 License

MIT License
