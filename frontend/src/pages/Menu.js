import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../store/slices/cartSlice';
import axios from 'axios';
import '../styles/Menu.css';

const CATEGORIES = ['All', 'Breakfast', 'Lunch', 'Dinner', 'Appetizers', 'Desserts', 'Beverages'];

export default function Menu() {
    const [menuItems, setMenuItems] = useState([]);
    const [filteredItems, setFilteredItems] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [filterVeg, setFilterVeg] = useState(false);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('popular');

    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isAuthenticated } = useSelector((state) => state.auth);
    const cartItems = useSelector((state) => state.cart.items);

    useEffect(() => {
        fetchMenuItems();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [menuItems, selectedCategory, searchQuery, filterVeg, sortBy]);

    const fetchMenuItems = async () => {
        try {
            setLoading(true);
            // Mock data - replace with actual API call
            const mockData = generateMockMenuItems();
            setMenuItems(mockData);
        } catch (error) {
            console.error('Error fetching menu:', error);
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...menuItems];

        // Category filter
        if (selectedCategory !== 'All') {
            filtered = filtered.filter(item => item.category === selectedCategory);
        }

        // Search filter
        if (searchQuery) {
            filtered = filtered.filter(item =>
                item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Veg filter
        if (filterVeg) {
            filtered = filtered.filter(item => item.isVegetarian);
        }

        // Sort
        if (sortBy === 'popular') {
            filtered.sort((a, b) => b.orderCount - a.orderCount);
        } else if (sortBy === 'rating') {
            filtered.sort((a, b) => b.rating - a.rating);
        } else if (sortBy === 'price-low') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sortBy === 'price-high') {
            filtered.sort((a, b) => b.price - a.price);
        }

        setFilteredItems(filtered);
    };

    const handleAddToCart = (item) => {
        // Allow all users to add to cart
        // Authentication will be required at payment/checkout
        dispatch(addToCart(item));
    };

    const getCartQuantity = (itemId) => {
        const cartItem = cartItems.find(item => item.id === itemId);
        return cartItem ? cartItem.quantity : 0;
    };

    if (loading) {
        return (
            <div className="menu-loading">
                <div className="spinner"></div>
                <p>Loading delicious menu...</p>
            </div>
        );
    }

    return (
        <div className="menu-page">
            {/* Hero Section */}
            <section className="menu-hero">
                <div className="menu-hero-content">
                    <h1>Explore Our Menu</h1>
                    <p>Discover exquisite dishes crafted by master chefs</p>
                </div>
            </section>

            <div className="menu-container">
                {/* Search Bar */}
                <div className="menu-search-section">
                    <div className="search-bar">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search for dishes..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Categories */}
                <div className="menu-categories">
                    {CATEGORIES.map(category => (
                        <button
                            key={category}
                            className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(category)}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                {/* Filters & Sort */}
                <div className="menu-filters">
                    <div className="filter-group">
                        <label className="filter-checkbox">
                            <input
                                type="checkbox"
                                checked={filterVeg}
                                onChange={(e) => setFilterVeg(e.target.checked)}
                            />
                            <span className="veg-icon">🌱</span>
                            Vegetarian Only
                        </label>
                    </div>

                    <div className="sort-group">
                        <label>Sort by:</label>
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="popular">Most Popular</option>
                            <option value="rating">Highest Rated</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                        </select>
                    </div>
                </div>

                {/* Menu Items Grid */}
                <div className="menu-grid">
                    {filteredItems.length === 0 ? (
                        <div className="no-results">
                            <p>No items found matching your criteria</p>
                        </div>
                    ) : (
                        filteredItems.map(item => (
                            <div key={item.id} className="menu-item-card">
                                <div className="menu-item-image">
                                    <img src={item.image} alt={item.name} />
                                    {item.isVegetarian && <span className="veg-badge">🌱</span>}
                                    {item.rating >= 4.5 && <span className="bestseller-badge">Bestseller</span>}
                                </div>

                                <div className="menu-item-content">
                                    <div className="menu-item-header">
                                        <h3>{item.name}</h3>
                                        <div className="rating">
                                            <span className="star">⭐</span>
                                            <span>{item.rating.toFixed(1)}</span>
                                        </div>
                                    </div>

                                    <p className="menu-item-description">{item.description}</p>

                                    <div className="menu-item-meta">
                                        <span className="category-tag">{item.category}</span>
                                        {item.isVegetarian && <span className="veg-tag">Vegetarian</span>}
                                    </div>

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
                        ))
                    )}
                </div>
            </div>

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

// Mock data generator
function generateMockMenuItems() {
    const items = [
        // Breakfast
        { id: 1, name: 'Classic Pancakes', description: 'Fluffy pancakes with maple syrup and butter', category: 'Breakfast', price: 180, rating: 4.5, orderCount: 250, isVegetarian: true, image: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400' },
        { id: 2, name: 'Eggs Benedict', description: 'Poached eggs on English muffin with hollandaise', category: 'Breakfast', price: 280, rating: 4.7, orderCount: 180, isVegetarian: false, image: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=400' },
        { id: 3, name: 'Avocado Toast', description: 'Smashed avocado on sourdough with cherry tomatoes', category: 'Breakfast', price: 220, rating: 4.6, orderCount: 320, isVegetarian: true, image: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?w=400' },

        // Lunch
        { id: 4, name: 'Grilled Chicken Caesar Salad', description: 'Fresh romaine with grilled chicken and parmesan', category: 'Lunch', price: 350, rating: 4.8, orderCount: 420, isVegetarian: false, image: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400' },
        { id: 5, name: 'Margherita Pizza', description: 'Classic pizza with fresh mozzarella and basil', category: 'Lunch', price: 380, rating: 4.9, orderCount: 580, isVegetarian: true, image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400' },
        { id: 6, name: 'Butter Chicken with Naan', description: 'Creamy tomato curry with tender chicken pieces', category: 'Lunch', price: 420, rating: 4.7, orderCount: 510, isVegetarian: false, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400' },
        { id: 7, name: 'Paneer Tikka Masala', description: 'Cottage cheese in rich spiced gravy', category: 'Lunch', price: 340, rating: 4.6, orderCount: 390, isVegetarian: true, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400' },

        // Dinner
        { id: 8, name: 'Grilled Salmon', description: 'Atlantic salmon with lemon butter sauce', category: 'Dinner', price: 650, rating: 4.9, orderCount: 280, isVegetarian: false, image: 'https://images.unsplash.com/photo-1485921325833-c519f76c4927?w=400' },
        { id: 9, name: 'Beef Steak', description: 'Premium ribeye with mashed potatoes', category: 'Dinner', price: 850, rating: 4.8, orderCount: 220, isVegetarian: false, image: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400' },
        { id: 10, name: 'Mushroom Risotto', description: 'Creamy arborio rice with wild mushrooms', category: 'Dinner', price: 480, rating: 4.7, orderCount: 310, isVegetarian: true, image: 'https://images.unsplash.com/photo-1476124369491-c4442c08a7d1?w=400' },

        // Appetizers
        { id: 11, name: 'Crispy Spring Rolls', description: 'Vegetable spring rolls with sweet chili sauce', category: 'Appetizers', price: 180, rating: 4.5, orderCount: 450, isVegetarian: true, image: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400' },
        { id: 12, name: 'Buffalo Wings', description: 'Spicy chicken wings with blue cheese dip', category: 'Appetizers', price: 320, rating: 4.6, orderCount: 380, isVegetarian: false, image: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?w=400' },

        // Desserts
        { id: 13, name: 'Chocolate Lava Cake', description: 'Warm chocolate cake with molten center', category: 'Desserts', price: 220, rating: 4.9, orderCount: 620, isVegetarian: true, image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400' },
        { id: 14, name: 'Tiramisu', description: 'Classic Italian coffee-flavored dessert', category: 'Desserts', price: 250, rating: 4.8, orderCount: 410, isVegetarian: true, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400' },

        // Beverages
        { id: 15, name: 'Fresh Mango Smoothie', description: 'Blended mango with yogurt and honey', category: 'Beverages', price: 150, rating: 4.7, orderCount: 520, isVegetarian: true, image: 'https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400' },
        { id: 16, name: 'Cold Coffee', description: 'Iced coffee with vanilla ice cream', category: 'Beverages', price: 180, rating: 4.6, orderCount: 480, isVegetarian: true, image: 'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=400' },
    ];

    return items;
}
