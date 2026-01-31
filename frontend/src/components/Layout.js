import React, { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import './Layout.css';

export default function Layout() {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    setShowProfileDropdown(false);
    navigate('/login');
  };

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">
          <img src="/logo.png" alt="DishDash" className="logo-image" />
          <span className="logo-text">DishDash</span>
        </Link>
        <nav>
          <Link to="/menu">Menu</Link>
          <Link to="/restaurants">Restaurants</Link>
          <Link to="/cart">Cart</Link>
          {isAuthenticated ? (
            <>
              <div className="profile-dropdown-container" ref={dropdownRef}>
                <button
                  className="profile-button"
                  onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                >
                  <span className="profile-icon">👤</span>
                  <span className="profile-name">{user?.firstName || 'Profile'}</span>
                  <span className={`dropdown-arrow ${showProfileDropdown ? 'open' : ''}`}>▼</span>
                </button>

                {showProfileDropdown && (
                  <div className="profile-dropdown">
                    <div className="dropdown-header">
                      <div className="user-avatar">👤</div>
                      <div className="user-info">
                        <div className="user-name">{user?.firstName} {user?.lastName}</div>
                        <div className="user-email">{user?.email}</div>
                      </div>
                    </div>
                    <div className="dropdown-divider"></div>
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      <span className="dropdown-icon">👤</span>
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/orders"
                      className="dropdown-item"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      <span className="dropdown-icon">📦</span>
                      <span>My Orders</span>
                    </Link>
                    <Link
                      to="/dashboard"
                      className="dropdown-item"
                      onClick={() => setShowProfileDropdown(false)}
                    >
                      <span className="dropdown-icon">📊</span>
                      <span>Dashboard</span>
                    </Link>
                    <div className="dropdown-divider"></div>
                    <button
                      className="dropdown-item logout-item"
                      onClick={handleLogout}
                    >
                      <span className="dropdown-icon">🚪</span>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-logo">
              <img src="/logo.png" alt="DishDash" />
              <h3>DishDash</h3>
            </div>
            <p className="footer-tagline">Premium food delivery at your doorstep</p>
            <div className="footer-social">
              <a href="#" aria-label="Facebook">📘</a>
              <a href="#" aria-label="Instagram">📷</a>
              <a href="#" aria-label="Twitter">🐦</a>
              <a href="#" aria-label="YouTube">📺</a>
            </div>
          </div>

          <div className="footer-section">
            <h4>Company</h4>
            <ul>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/team">Team</Link></li>
              <li><Link to="/blog">Blog</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>For You</h4>
            <ul>
              <li><Link to="/menu">Browse Menu</Link></li>
              <li><Link to="/restaurants">Restaurants</Link></li>
              <li><Link to="/offers">Offers</Link></li>
              <li><Link to="/help">Help & Support</Link></li>
            </ul>
          </div>

          <div className="footer-section">
            <h4>Contact</h4>
            <ul>
              <li>📧 support@dishdash.com</li>
              <li>📞 +91 1800-123-4567</li>
              <li>📍 Mumbai, India</li>
              <li>🕐 24/7 Support</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} DishDash. All rights reserved.</p>
          <div className="footer-links">
            <Link to="/privacy">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms">Terms of Service</Link>
            <span>•</span>
            <Link to="/cookies">Cookie Policy</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
