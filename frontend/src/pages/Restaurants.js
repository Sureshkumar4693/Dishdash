import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/Restaurants.css';

const MOCK_RESTAURANTS = [
  {
    id: 1,
    name: 'The Golden Spoon',
    cuisine: 'Multi-Cuisine',
    rating: 4.8,
    deliveryTime: '25-30 min',
    minOrder: 200,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600',
    tags: ['Fast Delivery', 'Popular'],
    discount: '50% OFF'
  },
  {
    id: 2,
    name: 'Spice Garden',
    cuisine: 'Indian',
    rating: 4.7,
    deliveryTime: '30-35 min',
    minOrder: 250,
    image: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600',
    tags: ['Authentic', 'Spicy'],
    discount: '40% OFF'
  },
  {
    id: 3,
    name: 'Pizza Paradise',
    cuisine: 'Italian',
    rating: 4.9,
    deliveryTime: '20-25 min',
    minOrder: 300,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600',
    tags: ['Bestseller', 'Fast Delivery'],
    discount: '60% OFF'
  },
  {
    id: 4,
    name: 'Sushi Master',
    cuisine: 'Japanese',
    rating: 4.8,
    deliveryTime: '35-40 min',
    minOrder: 400,
    image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600',
    tags: ['Premium', 'Fresh'],
    discount: '30% OFF'
  },
  {
    id: 5,
    name: 'Burger Barn',
    cuisine: 'American',
    rating: 4.6,
    deliveryTime: '20-25 min',
    minOrder: 180,
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=600',
    tags: ['Fast Food', 'Popular'],
    discount: '50% OFF'
  },
  {
    id: 6,
    name: 'Thai Orchid',
    cuisine: 'Thai',
    rating: 4.7,
    deliveryTime: '30-35 min',
    minOrder: 280,
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?w=600',
    tags: ['Authentic', 'Spicy'],
    discount: '40% OFF'
  },
  {
    id: 7,
    name: 'Mediterranean Delight',
    cuisine: 'Mediterranean',
    rating: 4.8,
    deliveryTime: '25-30 min',
    minOrder: 320,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600',
    tags: ['Healthy', 'Fresh'],
    discount: '35% OFF'
  },
  {
    id: 8,
    name: 'Dragon Wok',
    cuisine: 'Chinese',
    rating: 4.6,
    deliveryTime: '25-30 min',
    minOrder: 220,
    image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600',
    tags: ['Popular', 'Fast Delivery'],
    discount: '45% OFF'
  },
  {
    id: 9,
    name: 'Taco Fiesta',
    cuisine: 'Mexican',
    rating: 4.7,
    deliveryTime: '20-25 min',
    minOrder: 200,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600',
    tags: ['Spicy', 'Popular'],
    discount: '50% OFF'
  },
  {
    id: 10,
    name: 'French Bistro',
    cuisine: 'French',
    rating: 4.9,
    deliveryTime: '40-45 min',
    minOrder: 500,
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600',
    tags: ['Premium', 'Fine Dining'],
    discount: '25% OFF'
  },
  {
    id: 11,
    name: 'Curry House',
    cuisine: 'Indian',
    rating: 4.5,
    deliveryTime: '30-35 min',
    minOrder: 240,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=600',
    tags: ['Authentic', 'Vegetarian Options'],
    discount: '40% OFF'
  },
  {
    id: 12,
    name: 'Seafood Shack',
    cuisine: 'Seafood',
    rating: 4.8,
    deliveryTime: '35-40 min',
    minOrder: 450,
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600',
    tags: ['Fresh', 'Premium'],
    discount: '30% OFF'
  },
  {
    id: 13,
    name: 'Vegan Vibes',
    cuisine: 'Vegan',
    rating: 4.7,
    deliveryTime: '25-30 min',
    minOrder: 260,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
    tags: ['Healthy', 'Plant-Based'],
    discount: '40% OFF'
  },
  {
    id: 14,
    name: 'BBQ Nation',
    cuisine: 'Barbecue',
    rating: 4.6,
    deliveryTime: '30-35 min',
    minOrder: 350,
    image: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=600',
    tags: ['Grilled', 'Popular'],
    discount: '35% OFF'
  },
  {
    id: 15,
    name: 'Pasta Palace',
    cuisine: 'Italian',
    rating: 4.8,
    deliveryTime: '25-30 min',
    minOrder: 280,
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=600',
    tags: ['Authentic', 'Bestseller'],
    discount: '45% OFF'
  },
  {
    id: 16,
    name: 'Breakfast Club',
    cuisine: 'Breakfast',
    rating: 4.5,
    deliveryTime: '20-25 min',
    minOrder: 150,
    image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=600',
    tags: ['Morning Special', 'Fast Delivery'],
    discount: '50% OFF'
  },
  {
    id: 17,
    name: 'Dessert Dreams',
    cuisine: 'Desserts',
    rating: 4.9,
    deliveryTime: '25-30 min',
    minOrder: 200,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=600',
    tags: ['Sweet Treats', 'Popular'],
    discount: '40% OFF'
  },
  {
    id: 18,
    name: 'Korean Kitchen',
    cuisine: 'Korean',
    rating: 4.7,
    deliveryTime: '30-35 min',
    minOrder: 300,
    image: 'https://images.unsplash.com/photo-1498654896293-37aacf113fd9?w=600',
    tags: ['Authentic', 'Spicy'],
    discount: '35% OFF'
  },
  {
    id: 19,
    name: 'Cafe Mocha',
    cuisine: 'Cafe',
    rating: 4.6,
    deliveryTime: '15-20 min',
    minOrder: 120,
    image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600',
    tags: ['Coffee', 'Quick Bites'],
    discount: '30% OFF'
  },
  {
    id: 20,
    name: 'Steakhouse Supreme',
    cuisine: 'Steakhouse',
    rating: 4.9,
    deliveryTime: '40-45 min',
    minOrder: 600,
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600',
    tags: ['Premium', 'Fine Dining'],
    discount: '25% OFF'
  }
];

export default function Restaurants() {
  const [restaurants, setRestaurants] = useState(MOCK_RESTAURANTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [sortBy, setSortBy] = useState('rating');

  const cuisines = ['All', ...new Set(MOCK_RESTAURANTS.map(r => r.cuisine))];

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedCuisine, sortBy]);

  const applyFilters = () => {
    let filtered = [...MOCK_RESTAURANTS];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(r =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.cuisine.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Cuisine filter
    if (selectedCuisine !== 'All') {
      filtered = filtered.filter(r => r.cuisine === selectedCuisine);
    }

    // Sort
    if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'deliveryTime') {
      filtered.sort((a, b) => parseInt(a.deliveryTime) - parseInt(b.deliveryTime));
    } else if (sortBy === 'minOrder') {
      filtered.sort((a, b) => a.minOrder - b.minOrder);
    }

    setRestaurants(filtered);
  };

  return (
    <div className="restaurants-page">
      <section className="restaurants-hero">
        <div className="restaurants-hero-content">
          <h1>Discover Restaurants</h1>
          <p>Choose from {MOCK_RESTAURANTS.length}+ restaurants near you</p>
        </div>
      </section>

      <div className="restaurants-container">
        {/* Search and Filters */}
        <div className="restaurants-controls">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search restaurants or cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-controls">
            <select value={selectedCuisine} onChange={(e) => setSelectedCuisine(e.target.value)}>
              {cuisines.map(cuisine => (
                <option key={cuisine} value={cuisine}>{cuisine}</option>
              ))}
            </select>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="rating">Highest Rated</option>
              <option value="deliveryTime">Fastest Delivery</option>
              <option value="minOrder">Minimum Order</option>
            </select>
          </div>
        </div>

        {/* Restaurants Grid */}
        <div className="restaurants-grid">
          {restaurants.map(restaurant => (
            <Link to={`/restaurants/${restaurant.id}`} key={restaurant.id} className="restaurant-card">
              <div className="restaurant-image">
                <img src={restaurant.image} alt={restaurant.name} />
                {restaurant.discount && (
                  <div className="discount-badge">{restaurant.discount}</div>
                )}
              </div>

              <div className="restaurant-info">
                <h3>{restaurant.name}</h3>
                <p className="cuisine">{restaurant.cuisine}</p>

                <div className="restaurant-meta">
                  <div className="rating">
                    <span className="star">⭐</span>
                    <span>{restaurant.rating}</span>
                  </div>
                  <span className="dot">•</span>
                  <span className="delivery-time">{restaurant.deliveryTime}</span>
                  <span className="dot">•</span>
                  <span className="min-order">₹{restaurant.minOrder}</span>
                </div>

                <div className="restaurant-tags">
                  {restaurant.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
