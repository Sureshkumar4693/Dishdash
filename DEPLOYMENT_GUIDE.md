# DishDash - React Food Delivery Application

## ✅ Application Overview

**DishDash** is a full-stack food delivery application built with **React 18.2.0** for the frontend and **Node.js/Express** for the backend.

---

## 🚀 Features Implemented

### ✅ Homepage
- **Hero Section** with call-to-action
- **Popular Dishes** section (5 featured items)
- **About Us** section with company info, features, and statistics
- **Professional Logo** in header and footer
- **Comprehensive Footer** with links and contact info

### ✅ Menu Page
- **42+ Food Items** across 6 categories:
  - Breakfast (8 items)
  - Lunch (10 items)
  - Dinner (8 items)
  - Appetizers (5 items)
  - Desserts (6 items)
  - Beverages (5 items)
- Search, filter, and sort functionality
- Add to cart with quantity controls

### ✅ Restaurants Page
- **20 Restaurants** with diverse cuisines
- Search by name or cuisine
- Filter by cuisine type
- Sort by rating, delivery time, or minimum order
- Restaurant images displayed correctly

### ✅ Restaurant Detail Page
- Restaurant header with image and info
- Menu items specific to each restaurant
- Add to cart functionality
- Quantity controls for items

### ✅ Cart & Checkout
- Shopping cart with item management
- Promo code support
- Order summary with pricing breakdown
- Multiple payment methods (Card, UPI, Net Banking, COD)

### ✅ Authentication
- User login and registration
- Post-login redirection to homepage
- Protected routes for cart and payment

---

## 📦 Tech Stack Confirmation

### Frontend (React)
```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "react-scripts": "5.0.1",
  "@reduxjs/toolkit": "^2.0.0",
  "react-redux": "^9.0.0",
  "axios": "^1.6.2"
}
```

### Backend (Node.js)
- Express.js
- MongoDB with Mongoose
- JWT Authentication
- RESTful API

---

## 🛠️ Local Development

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository**
   ```bash
   cd DishDash
   ```

2. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Configure Environment Variables**

   **Backend** (`backend/.env`):
   ```env
   PORT=5001
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   CORS_ORIGIN=http://localhost:3001
   ```

   **Frontend** (`frontend/.env`):
   ```env
   REACT_APP_API_URL=http://localhost:5001/api/v1
   PORT=3001
   ```

5. **Start the Application**

   **Terminal 1 - Backend:**
   ```bash
   cd backend
   npm start
   ```

   **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm start
   ```

6. **Access the Application**
   - Frontend: `http://localhost:3001`
   - Backend API: `http://localhost:5001/api/v1`

---

## 📤 Deployment Guide

### Frontend Deployment (Vercel/Netlify)

#### Option 1: Vercel
```bash
cd frontend
npm run build
npx vercel --prod
```

#### Option 2: Netlify
```bash
cd frontend
npm run build
# Deploy the 'build' folder to Netlify
```

#### Build Command
```bash
npm run build
```

#### Output Directory
```
build/
```

### Backend Deployment (Heroku/Railway/Render)

#### Option 1: Heroku
```bash
cd backend
heroku create dishdash-api
git push heroku main
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_secret
```

#### Option 2: Railway
1. Connect your GitHub repository
2. Select the `backend` folder
3. Add environment variables in Railway dashboard
4. Deploy automatically

### Environment Variables for Production

**Frontend:**
```env
REACT_APP_API_URL=https://your-backend-url.com/api/v1
```

**Backend:**
```env
PORT=5001
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_secret
CORS_ORIGIN=https://your-frontend-url.com
NODE_ENV=production
```

---

## 🗂️ Project Structure

```
DishDash/
├── frontend/                 # React Application
│   ├── public/
│   │   ├── logo.png         # DishDash logo
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout.js    # Header & Footer
│   │   │   └── Layout.css
│   │   ├── pages/
│   │   │   ├── Home.js      # Homepage with About Us
│   │   │   ├── Menu.js      # 42+ food items
│   │   │   ├── Restaurants.js    # 20 restaurants
│   │   │   ├── RestaurantDetail.js
│   │   │   ├── Cart.js
│   │   │   ├── Payment.js
│   │   │   ├── Login.js
│   │   │   └── Register.js
│   │   ├── styles/
│   │   │   ├── Home.css
│   │   │   ├── Menu.css
│   │   │   ├── Restaurants.css
│   │   │   ├── RestaurantDetail.css
│   │   │   ├── Cart.css
│   │   │   └── Payment.css
│   │   ├── store/
│   │   │   ├── index.js
│   │   │   └── slices/
│   │   │       ├── authSlice.js
│   │   │       └── cartSlice.js
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
└── backend/                  # Node.js/Express API
    ├── src/
    │   ├── models/
    │   ├── routes/
    │   ├── controllers/
    │   └── middleware/
    ├── server.js
    └── package.json
```

---

## 🎯 Key Features for Deployment

### ✅ React Build Optimization
- Production build with `npm run build`
- Code splitting and lazy loading
- Minified and optimized assets
- Service worker for PWA (optional)

### ✅ API Integration
- Axios configured with base URL
- Environment-based API endpoints
- Error handling and interceptors

### ✅ State Management
- Redux Toolkit for global state
- LocalStorage persistence for cart and auth
- Optimized re-renders

### ✅ Responsive Design
- Mobile-first approach
- Breakpoints for tablet and desktop
- Touch-friendly controls

---

## 🔍 Testing Before Deployment

1. **Build the Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Test Production Build Locally**
   ```bash
   npx serve -s build
   ```

3. **Verify All Features**
   - [ ] Homepage loads with logo and sections
   - [ ] Menu shows 42+ items
   - [ ] Restaurants page shows 20 restaurants with images
   - [ ] Restaurant detail shows menu items
   - [ ] Cart functionality works
   - [ ] Payment flow completes
   - [ ] Login/Register works

---

## 📝 Deployment Checklist

- [ ] Update API URLs in `.env` files
- [ ] Test production build locally
- [ ] Configure CORS for production domain
- [ ] Set up MongoDB Atlas for production
- [ ] Configure environment variables on hosting platform
- [ ] Deploy backend first
- [ ] Update frontend API URL
- [ ] Deploy frontend
- [ ] Test all features in production
- [ ] Set up custom domain (optional)
- [ ] Enable HTTPS
- [ ] Monitor application logs

---

## 🐛 Troubleshooting

### Images Not Loading
- Ensure Unsplash URLs are accessible
- Check browser console for CORS errors
- Verify image URLs are correct

### API Connection Issues
- Check `REACT_APP_API_URL` in frontend `.env`
- Verify backend is running
- Check CORS configuration in backend

### Build Errors
- Clear `node_modules` and reinstall
- Delete `build` folder and rebuild
- Check for missing dependencies

---

## 📞 Support

For issues or questions:
- Check console logs for errors
- Verify environment variables
- Ensure all dependencies are installed
- Test API endpoints independently

---

## 🎉 Ready for Deployment!

Your DishDash application is now fully built with React and ready to be deployed to any hosting platform that supports React applications (Vercel, Netlify, AWS Amplify, etc.).

**Happy Deploying! 🚀**
