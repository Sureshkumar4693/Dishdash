import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { removeFromCart, updateQuantity, clearCart } from '../store/slices/cartSlice';
import '../styles/Cart.css';

export default function Cart() {
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = subtotal > 500 ? 0 : 40;
  const taxRate = 0.05; // 5% GST
  const tax = subtotal * taxRate;
  const total = subtotal + deliveryFee + tax - discount;

  const handleQuantityChange = (itemId, newQuantity) => {
    if (newQuantity === 0) {
      dispatch(removeFromCart(itemId));
    } else {
      dispatch(updateQuantity({ id: itemId, quantity: newQuantity }));
    }
  };

  const handleApplyPromo = () => {
    // Mock promo code validation
    if (promoCode.toUpperCase() === 'DISH50') {
      setDiscount(50);
      alert('Promo code applied! ₹50 discount');
    } else if (promoCode.toUpperCase() === 'FIRST100') {
      setDiscount(100);
      alert('Promo code applied! ₹100 discount');
    } else {
      alert('Invalid promo code');
    }
  };

  const handleProceedToPayment = () => {
    if (items.length === 0) return;

    // Check if user is authenticated
    if (!user) {
      // Redirect to login page if not authenticated
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    // Store order details in localStorage for payment page
    const orderDetails = {
      items,
      subtotal,
      deliveryFee,
      tax,
      discount,
      total,
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('pendingOrder', JSON.stringify(orderDetails));
    navigate('/payment');
  };

  if (items.length === 0) {
    return (
      <div className="empty-cart">
        <div className="empty-cart-content">
          <div className="empty-cart-icon">🛒</div>
          <h2>Your Cart is Empty</h2>
          <p>Looks like you haven't added anything to your cart yet</p>
          <Link to="/menu" className="btn-explore">
            Explore Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        <div className="cart-header">
          <h1>Shopping Cart</h1>
          <button className="clear-cart-btn" onClick={() => dispatch(clearCart())}>
            Clear All
          </button>
        </div>

        <div className="cart-content">
          {/* Cart Items */}
          <div className="cart-items-section">
            <div className="cart-items">
              {items.map((item) => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-image">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="cart-item-details">
                    <h3>{item.name}</h3>
                    <p className="cart-item-category">{item.category}</p>
                    {item.isVegetarian && <span className="veg-badge-small">🌱 Veg</span>}
                    <div className="cart-item-price">₹{item.price}</div>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-controls-cart">
                      <button
                        className="qty-btn-cart"
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="qty-display-cart">{item.quantity}</span>
                      <button
                        className="qty-btn-cart"
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-item-total">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </div>

                    <button
                      className="remove-btn"
                      onClick={() => dispatch(removeFromCart(item.id))}
                      title="Remove item"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="promo-section">
              <input
                type="text"
                placeholder="Enter promo code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="promo-input"
              />
              <button className="apply-promo-btn" onClick={handleApplyPromo}>
                Apply
              </button>
            </div>
            <div className="promo-hints">
              <small>Try: DISH50 or FIRST100</small>
            </div>
          </div>

          {/* Order Summary */}
          <div className="order-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Subtotal ({items.length} items)</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div className="summary-row">
              <span>Delivery Fee</span>
              <span className={deliveryFee === 0 ? 'free-delivery' : ''}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee.toFixed(2)}`}
              </span>
            </div>

            <div className="summary-row">
              <span>GST (5%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>

            {discount > 0 && (
              <div className="summary-row discount-row">
                <span>Discount</span>
                <span>−₹{discount.toFixed(2)}</span>
              </div>
            )}

            {subtotal < 500 && (
              <div className="free-delivery-notice">
                Add ₹{(500 - subtotal).toFixed(2)} more for FREE delivery
              </div>
            )}

            <div className="summary-divider"></div>

            <div className="summary-row total-row">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>

            <button className="checkout-btn" onClick={handleProceedToPayment}>
              Proceed to Payment
            </button>

            <div className="payment-methods-preview">
              <p>We accept:</p>
              <div className="payment-icons">
                <span>💳</span>
                <span>📱</span>
                <span>🏦</span>
                <span>💰</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
