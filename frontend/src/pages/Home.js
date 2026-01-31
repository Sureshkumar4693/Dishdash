import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Home.css';

const POPULAR_DISHES = [
  {
    id: 1,
    name: 'Margherita Pizza',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400',
    price: 380,
    rating: 4.9,
    category: 'Italian'
  },
  {
    id: 2,
    name: 'Butter Chicken',
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400',
    price: 420,
    rating: 4.8,
    category: 'Indian'
  },
  {
    id: 3,
    name: 'Grilled Salmon',
    image: 'https://images.unsplash.com/photo-1485921325833-c519f76c4927?w=400',
    price: 650,
    rating: 4.9,
    category: 'Seafood'
  },
  {
    id: 4,
    name: 'Chocolate Lava Cake',
    image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400',
    price: 220,
    rating: 4.9,
    category: 'Dessert'
  }
];

export default function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Taste the Extraordinary</h1>
          <p>Premium dishes from the city's finest restaurants, delivered straight to your door.</p>
          <Link to="/menu" className="btn-hero">
            Explore Menu
          </Link>
        </div>
      </section>

      {/* Popular Dishes Section */}
      <section className="popular-section">
        <div className="container">
          <h2 className="section-title">Popular Dishes</h2>
          <p className="section-subtitle">Our customers' favorite picks</p>

          <div className="popular-grid">
            {POPULAR_DISHES.map((dish) => (
              <Link to="/menu" key={dish.id} className="popular-card">
                <div className="popular-image">
                  <img src={dish.image} alt={dish.name} />
                  <div className="popular-overlay">
                    <span className="order-now">Order Now</span>
                  </div>
                </div>
                <div className="popular-info">
                  <div className="popular-header">
                    <h3>{dish.name}</h3>
                    <div className="popular-rating">
                      <span className="star">⭐</span>
                      <span>{dish.rating}</span>
                    </div>
                  </div>
                  <div className="popular-footer">
                    <span className="popular-category">{dish.category}</span>
                    <span className="popular-price">₹{dish.price}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="about-section">
        <div className="container">
          <div className="about-content">
            <div className="about-text">
              <h2 className="section-title">About DishDash</h2>
              <p className="about-description">
                Welcome to <strong>DishDash</strong>, your premier destination for exceptional food delivery.
                We're passionate about connecting food lovers with the finest restaurants in your area,
                bringing culinary excellence right to your doorstep.
              </p>
              <div className="about-features">
                <div className="feature-item">
                  <div className="feature-icon">⚡</div>
                  <h4>Lightning Fast</h4>
                  <p>Average delivery time under 30 minutes</p>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">🍽️</div>
                  <h4>Quality Assured</h4>
                  <p>Only the finest restaurants and ingredients</p>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">🔒</div>
                  <h4>Safe & Secure</h4>
                  <p>Contact-free delivery and secure payments</p>
                </div>
              </div>
              <div className="about-stats">
                <div className="stat-item">
                  <h3>500+</h3>
                  <p>Restaurant Partners</p>
                </div>
                <div className="stat-item">
                  <h3>50K+</h3>
                  <p>Happy Customers</p>
                </div>
                <div className="stat-item">
                  <h3>100K+</h3>
                  <p>Orders Delivered</p>
                </div>
                <div className="stat-item">
                  <h3>4.8★</h3>
                  <p>Average Rating</p>
                </div>
              </div>
            </div>
            <div className="about-image">
              <img src="https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600" alt="About DishDash" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
