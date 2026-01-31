import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';
import { authAPI } from '../services/api';

export default function Register() {
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.register(form);
      console.log('Register response:', data);
      if (data.success) {
        // Set credentials in Redux
        dispatch(setCredentials({ accessToken: data.data.accessToken, user: data.data.user }));
        console.log('Credentials set, navigating to home...');

        // Navigate to home page
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('Registration error:', err);

      let errorMessage = err.response?.data?.error?.message || 'Registration failed';

      // If there are validation details, append them or show the first one
      if (err.response?.data?.error?.details && err.response.data.error.details.length > 0) {
        const firstDetail = err.response.data.error.details[0];
        errorMessage = `${errorMessage}: ${firstDetail.message}`;
      }

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Join DishDash</h2>
          <p>Create your account for exclusive access</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ animationDelay: '0.1s' }}>
            <input
              type="text"
              className="form-control"
              id="firstName"
              name="firstName"
              value={form.firstName}
              onChange={handleChange}
              placeholder=" "
              required
            />
            <label htmlFor="firstName" className="form-label">First Name</label>
          </div>

          <div className="form-group" style={{ animationDelay: '0.2s' }}>
            <input
              type="text"
              className="form-control"
              id="lastName"
              name="lastName"
              value={form.lastName}
              onChange={handleChange}
              placeholder=" "
              required
            />
            <label htmlFor="lastName" className="form-label">Last Name</label>
          </div>

          <div className="form-group" style={{ animationDelay: '0.3s' }}>
            <input
              type="email"
              className="form-control"
              id="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder=" "
              required
            />
            <label htmlFor="email" className="form-label">Email Address</label>
          </div>

          <div className="form-group" style={{ animationDelay: '0.4s' }}>
            <input
              type="password"
              className="form-control"
              id="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder=" "
              required
              minLength="8"
            />
            <label htmlFor="password" className="form-label">Password</label>
          </div>

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Already a member? <Link to="/login">Sign In</Link></p>
        </div>
      </div>
    </div>
  );
}
