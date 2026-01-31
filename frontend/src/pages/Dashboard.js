import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import '../styles/Dashboard.css';

export default function Dashboard() {
    const { user } = useSelector((state) => state.auth);

    const stats = [
        { icon: '📦', label: 'Total Orders', value: '12', color: '#d4af37' },
        { icon: '⭐', label: 'Favorite Items', value: '8', color: '#ff6b6b' },
        { icon: '💰', label: 'Total Spent', value: '₹4,850', color: '#51cf66' },
        { icon: '🎯', label: 'Loyalty Points', value: '245', color: '#4c6ef5' }
    ];

    const recentOrders = [
        { id: 1, restaurant: 'The Golden Spoon', items: 3, total: 850, status: 'Delivered', date: '2026-01-28' },
        { id: 2, restaurant: 'Spice Garden', items: 2, total: 420, status: 'Delivered', date: '2026-01-25' }
    ];

    return (
        <div className="dashboard-page">
            <div className="dashboard-container">
                {/* Header */}
                <div className="dashboard-header">
                    <div>
                        <h1>Welcome back, {user?.firstName}!</h1>
                        <p>Here's what's happening with your account</p>
                    </div>
                    <Link to="/menu" className="btn-order-now">
                        Order Now
                    </Link>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                    {stats.map((stat, index) => (
                        <div key={index} className="stat-card" style={{ '--stat-color': stat.color }}>
                            <div className="stat-icon">{stat.icon}</div>
                            <div className="stat-info">
                                <div className="stat-value">{stat.value}</div>
                                <div className="stat-label">{stat.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Quick Actions */}
                <div className="quick-actions">
                    <h2>Quick Actions</h2>
                    <div className="actions-grid">
                        <Link to="/menu" className="action-card">
                            <span className="action-icon">🍽️</span>
                            <span className="action-text">Browse Menu</span>
                        </Link>
                        <Link to="/orders" className="action-card">
                            <span className="action-icon">📦</span>
                            <span className="action-text">My Orders</span>
                        </Link>
                        <Link to="/cart" className="action-card">
                            <span className="action-icon">🛒</span>
                            <span className="action-text">View Cart</span>
                        </Link>
                        <Link to="/profile" className="action-card">
                            <span className="action-icon">👤</span>
                            <span className="action-text">Edit Profile</span>
                        </Link>
                    </div>
                </div>

                {/* Recent Orders */}
                <div className="recent-orders-section">
                    <div className="section-header">
                        <h2>Recent Orders</h2>
                        <Link to="/orders" className="view-all-link">View All →</Link>
                    </div>
                    <div className="orders-list">
                        {recentOrders.map(order => (
                            <div key={order.id} className="order-card">
                                <div className="order-info">
                                    <div className="order-restaurant">🍴 {order.restaurant}</div>
                                    <div className="order-details">
                                        {order.items} items • ₹{order.total}
                                    </div>
                                </div>
                                <div className="order-status">
                                    <span className="status-badge status-delivered">{order.status}</span>
                                    <span className="order-date">{order.date}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
