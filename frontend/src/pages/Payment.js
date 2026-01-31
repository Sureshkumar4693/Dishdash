import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from '../store/slices/cartSlice';
import '../styles/Payment.css';

const PAYMENT_METHODS = [
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
    { id: 'upi', name: 'UPI', icon: '📱' },
    { id: 'netbanking', name: 'Net Banking', icon: '🏦' },
    { id: 'cod', name: 'Cash on Delivery', icon: '💰' },
];

export default function Payment() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const [orderDetails, setOrderDetails] = useState(null);
    const [selectedMethod, setSelectedMethod] = useState('card');
    const [processing, setProcessing] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    // Card details
    const [cardNumber, setCardNumber] = useState('');
    const [cardName, setCardName] = useState('');
    const [expiryDate, setExpiryDate] = useState('');
    const [cvv, setCvv] = useState('');

    // UPI details
    const [upiId, setUpiId] = useState('');

    // Address
    const [address, setAddress] = useState({
        street: '',
        city: '',
        state: '',
        pincode: '',
        phone: ''
    });

    useEffect(() => {
        // Load order details from localStorage
        const pending = localStorage.getItem('pendingOrder');
        if (pending) {
            setOrderDetails(JSON.parse(pending));
        } else {
            navigate('/cart');
        }
    }, [navigate]);

    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        if (parts.length) {
            return parts.join(' ');
        } else {
            return value;
        }
    };

    const handleCardNumberChange = (e) => {
        setCardNumber(formatCardNumber(e.target.value));
    };

    const handleExpiryChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.slice(0, 2) + '/' + value.slice(2, 4);
        }
        setExpiryDate(value);
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        setProcessing(true);

        // Simulate payment processing
        setTimeout(() => {
            setProcessing(false);
            setPaymentSuccess(true);

            // Clear cart and order details
            dispatch(clearCart());
            localStorage.removeItem('pendingOrder');

            // Redirect to orders page after 3 seconds
            setTimeout(() => {
                navigate('/orders');
            }, 3000);
        }, 2000);
    };

    if (!orderDetails) {
        return <div className="payment-loading">Loading...</div>;
    }

    if (paymentSuccess) {
        return (
            <div className="payment-success-page">
                <div className="success-animation">
                    <div className="success-checkmark">✓</div>
                </div>
                <h1>Payment Successful!</h1>
                <p>Your order has been placed successfully</p>
                <div className="order-id">Order ID: #DH{Date.now().toString().slice(-6)}</div>
                <p className="redirect-message">Redirecting to orders page...</p>
            </div>
        );
    }

    return (
        <div className="payment-page">
            <div className="payment-container">
                <h1 className="payment-title">Complete Your Payment</h1>

                <div className="payment-content">
                    {/* Payment Methods & Form */}
                    <div className="payment-form-section">
                        {/* Payment Methods */}
                        <div className="payment-methods">
                            <h2>Select Payment Method</h2>
                            <div className="payment-methods-grid">
                                {PAYMENT_METHODS.map(method => (
                                    <button
                                        key={method.id}
                                        className={`payment-method-btn ${selectedMethod === method.id ? 'active' : ''}`}
                                        onClick={() => setSelectedMethod(method.id)}
                                    >
                                        <span className="method-icon">{method.icon}</span>
                                        <span className="method-name">{method.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Delivery Address */}
                        <div className="address-section">
                            <h2>Delivery Address</h2>
                            <form className="address-form">
                                <input
                                    type="text"
                                    placeholder="Street Address"
                                    value={address.street}
                                    onChange={(e) => setAddress({ ...address, street: e.target.value })}
                                    required
                                />
                                <div className="form-row">
                                    <input
                                        type="text"
                                        placeholder="City"
                                        value={address.city}
                                        onChange={(e) => setAddress({ ...address, city: e.target.value })}
                                        required
                                    />
                                    <input
                                        type="text"
                                        placeholder="State"
                                        value={address.state}
                                        onChange={(e) => setAddress({ ...address, state: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-row">
                                    <input
                                        type="text"
                                        placeholder="Pincode"
                                        value={address.pincode}
                                        onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                                        maxLength="6"
                                        required
                                    />
                                    <input
                                        type="tel"
                                        placeholder="Phone Number"
                                        value={address.phone}
                                        onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                                        maxLength="10"
                                        required
                                    />
                                </div>
                            </form>
                        </div>

                        {/* Payment Details Form */}
                        <div className="payment-details-section">
                            <h2>Payment Details</h2>

                            {selectedMethod === 'card' && (
                                <form className="payment-form" onSubmit={handlePayment}>
                                    <div className="form-group">
                                        <label>Card Number</label>
                                        <input
                                            type="text"
                                            placeholder="1234 5678 9012 3456"
                                            value={cardNumber}
                                            onChange={handleCardNumberChange}
                                            maxLength="19"
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Cardholder Name</label>
                                        <input
                                            type="text"
                                            placeholder="John Doe"
                                            value={cardName}
                                            onChange={(e) => setCardName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Expiry Date</label>
                                            <input
                                                type="text"
                                                placeholder="MM/YY"
                                                value={expiryDate}
                                                onChange={handleExpiryChange}
                                                maxLength="5"
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>CVV</label>
                                            <input
                                                type="password"
                                                placeholder="123"
                                                value={cvv}
                                                onChange={(e) => setCvv(e.target.value)}
                                                maxLength="3"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <button type="submit" className="pay-btn" disabled={processing}>
                                        {processing ? 'Processing...' : `Pay ₹${orderDetails.total.toFixed(2)}`}
                                    </button>
                                </form>
                            )}

                            {selectedMethod === 'upi' && (
                                <form className="payment-form" onSubmit={handlePayment}>
                                    <div className="form-group">
                                        <label>UPI ID</label>
                                        <input
                                            type="text"
                                            placeholder="yourname@upi"
                                            value={upiId}
                                            onChange={(e) => setUpiId(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <button type="submit" className="pay-btn" disabled={processing}>
                                        {processing ? 'Processing...' : `Pay ₹${orderDetails.total.toFixed(2)}`}
                                    </button>
                                </form>
                            )}

                            {selectedMethod === 'netbanking' && (
                                <form className="payment-form" onSubmit={handlePayment}>
                                    <div className="form-group">
                                        <label>Select Bank</label>
                                        <select required>
                                            <option value="">Choose your bank</option>
                                            <option value="sbi">State Bank of India</option>
                                            <option value="hdfc">HDFC Bank</option>
                                            <option value="icici">ICICI Bank</option>
                                            <option value="axis">Axis Bank</option>
                                        </select>
                                    </div>
                                    <button type="submit" className="pay-btn" disabled={processing}>
                                        {processing ? 'Processing...' : `Pay ₹${orderDetails.total.toFixed(2)}`}
                                    </button>
                                </form>
                            )}

                            {selectedMethod === 'cod' && (
                                <form className="payment-form" onSubmit={handlePayment}>
                                    <div className="cod-info">
                                        <p>💰 Pay with cash when your order is delivered</p>
                                        <p className="cod-note">Please keep exact change handy</p>
                                    </div>
                                    <button type="submit" className="pay-btn" disabled={processing}>
                                        {processing ? 'Processing...' : 'Place Order'}
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="payment-summary">
                        <h2>Order Summary</h2>

                        <div className="summary-items">
                            {orderDetails.items.map((item, index) => (
                                <div key={index} className="summary-item">
                                    <div className="summary-item-info">
                                        <span className="item-name">{item.name}</span>
                                        <span className="item-qty">x{item.quantity}</span>
                                    </div>
                                    <span className="item-price">₹{(item.price * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="summary-divider"></div>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>₹{orderDetails.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Delivery Fee</span>
                            <span>{orderDetails.deliveryFee === 0 ? 'FREE' : `₹${orderDetails.deliveryFee.toFixed(2)}`}</span>
                        </div>
                        <div className="summary-row">
                            <span>GST (5%)</span>
                            <span>₹{orderDetails.tax.toFixed(2)}</span>
                        </div>
                        {orderDetails.discount > 0 && (
                            <div className="summary-row discount">
                                <span>Discount</span>
                                <span>−₹{orderDetails.discount.toFixed(2)}</span>
                            </div>
                        )}

                        <div className="summary-divider"></div>

                        <div className="summary-total">
                            <span>Total Amount</span>
                            <span>₹{orderDetails.total.toFixed(2)}</span>
                        </div>

                        <div className="secure-payment">
                            <span className="lock-icon">🔒</span>
                            <span>Secure Payment</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
