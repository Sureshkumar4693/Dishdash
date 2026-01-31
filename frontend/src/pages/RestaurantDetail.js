import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import '../styles/RestaurantDetail.css';

// Mock menu data for each restaurant
const RESTAURANT_MENUS = {
  1: [ // The Golden Spoon
    { id: 101, name: 'Margherita Pizza', price: 380, rating: 4.9, category: 'Italian', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400', isVegetarian: true },
    { id: 102, name: 'Butter Chicken', price: 420, rating: 4.8, category: 'Indian', image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400', isVegetarian: false },
    { id: 103, name: 'Caesar Salad', price: 280, rating: 4.6, category: 'Healthy', image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400', isVegetarian: false },
  ],
  2: [ // Spice Garden
    { id: 201, name: 'Paneer Tikka Masala', price: 340, rating: 4.7, category: 'Indian', image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', isVegetarian: true },
    { id: 202, name: 'Chicken Biryani', price: 380, rating: 4.8, category: 'Indian', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', isVegetarian: false },
    { id: 203, name: 'Dal Makhani', price: 260, rating: 4.5, category: 'Indian', image: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=400', isVegetarian: true },
  ],
  // Add default menu for other restaurants
  default: [
    { id: 301, name: 'House Special', price: 350, rating: 4.7, category: 'Special', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400', isVegetarian: false },
    { id: 302, name: 'Chef Recommendation', price: 420, rating: 4.8, category: 'Special', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400', isVegetarian: false },
    { id: 303, name: 'Vegetarian Delight', price: 280, rating: 4.6, category: 'Vegetarian', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400', isVegetarian: true },
  ]
};

const MOCK_RESTAURANTS = {
  1: { id: 1, name: 'The Golden Spoon', cuisine: 'Multi-Cuisine', rating: 4.8, deliveryTime: '25-30 min', image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800' },
  2: { id: 2, name: 'Spice Garden', cuisine: 'Indian', rating: 4.7, deliveryTime: '30-35 min', image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=800' },
  3: { id: 3, name: 'Pizza Paradise', cuisine: 'Italian', rating: 4.9, deliveryTime: '20-25 min', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800' },
  4: { id: 4, name: 'Sushi Master', cuisine: 'Japanese', rating: 4.8, deliveryTime: '35-40 min', image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=800' },
  5: { id: 5, name: 'Burger Barn', cuisine: 'American', rating: 4.6, deliveryTime: '20-25 min', image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=800' },
};

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);

  const restaurant = MOCK_RESTAURANTS[id] || MOCK_RESTAURANTS[1];
  const menu = RESTAURANT_MENUS[id] || RESTAURANT_MENUS.default;

  const handleAddToCart = (item) => {
    // Allow all users to add to cart
    // Authentication will be required at payment/checkout
    dispatch(addToCart(item));
  };

  const getCartQuantity = (itemId) => {
    const cartItem = cartItems.find(item => item.id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  return (
    <div className="restaurant-detail-page">
      {/* Restaurant Header */}
      <section className="restaurant-header" style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8)), url(${restaurant.image})` }}>
        <div className="restaurant-header-content">
          <h1>{restaurant.name}</h1>
          <p className="cuisine">{restaurant.cuisine}</p>
          <div className="restaurant-meta">
            <div className="rating">
              <span className="star">⭐</span>
              <span>{restaurant.rating}</span>
            </div>
            <span className="dot">•</span>
            <span>{restaurant.deliveryTime}</span>
          </div>
        </div>
      </section>

      {/* Menu Section */}
      <section className="menu-section">
        <div className="menu-container">
          <h2>Menu</h2>
          <div className="menu-grid">
            {menu.map(item => (
              <div key={item.id} className="menu-item-card">
                <div className="menu-item-image">
                  <img src={item.image} alt={item.name} />
                  {item.isVegetarian && <span className="veg-badge">🌱</span>}
                </div>

                <div className="menu-item-content">
                  <div className="menu-item-header">
                    <h3>{item.name}</h3>
                    <div className="rating">
                      <span className="star">⭐</span>
                      <span>{item.rating.toFixed(1)}</span>
                    </div>
                  </div>

                  <p className="menu-item-category">{item.category}</p>

                  <div className="menu-item-footer">
                    <div className="price">
                      <span className="currency">₹</span>
                      <span className="amount">{item.price}</span>
                    </div>

                    {getCartQuantity(item.id) > 0 ? (
                      <div className="quantity-controls">
                        <button
                          className="qty-btn"
                          onClick={() => dispatch(addToCart({ ...item, quantity: -1 }))}
                        >
                          −
                        </button>
                        <span className="qty-display">{getCartQuantity(item.id)}</span>
                        <button
                          className="qty-btn"
                          onClick={() => handleAddToCart(item)}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        className="add-to-cart-btn"
                        onClick={() => handleAddToCart(item)}
                      >
                        Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Floating Cart Button */}
      {cartItems.length > 0 && (
        <button className="floating-cart-btn" onClick={() => navigate('/cart')}>
          <span className="cart-icon">🛒</span>
          <span className="cart-count">{cartItems.length}</span>
          <span className="cart-text">View Cart</span>
        </button>
      )}
    </div>
  );
}
