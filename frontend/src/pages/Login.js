import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../store/slices/authSlice';
import { authAPI } from '../services/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await authAPI.login({ email, password });
      console.log('Login response:', data);
      if (data.success) {
        // Set credentials in Redux
        dispatch(setCredentials({ accessToken: data.data.accessToken, user: data.data.user }));
        console.log('Credentials set, navigating to home...');

        // Navigate to home page
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);

      let errorMessage = err.response?.data?.error?.message || 'Login failed';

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
          <h2>Welcome Back</h2>
          <p>Sign in to continue your culinary journey</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group" style={{ animationDelay: '0.1s' }}>
            <input
              type="email"
              className="form-control"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder=" "
              required
            />
            <label htmlFor="email" className="form-label">Email Address</label>
          </div>

          <div className="form-group" style={{ animationDelay: '0.2s' }}>
            <input
              type="password"
              className="form-control"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder=" "
              required
            />
            <label htmlFor="password" className="form-label">Password</label>
          </div>

          <button type="submit" className="btn-auth" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="auth-footer">
          <p>Don't have an account? <Link to="/register">Create Account</Link></p>
        </div>
      </div>
    </div>
  );
}
