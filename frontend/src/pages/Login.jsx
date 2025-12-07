import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { isAdmin } from '../api/api';
import Loader from '../components/Loader';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      // Check if user is admin and redirect accordingly
      if (isAdmin()) {
        navigate('/admin/tasks');
      } else {
        navigate('/tasks');
      }
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Clear any existing invalid tokens before login attempt
    // (Login endpoint doesn't need auth, so we clear to avoid sending invalid tokens)
    const oldToken = localStorage.getItem('token');
    if (oldToken) {
      // Try to clear, but we'll get a fresh one on successful login
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('userInfo');
    }

    const result = await login(email, password);

    if (result.success) {
      // Small delay to ensure state is updated
      setTimeout(() => {
        // Check if user is admin
        if (isAdmin()) {
          navigate('/admin/tasks');
        } else {
          navigate('/tasks');
        }
      }, 100);
    } else {
      setError(result.error || 'Login failed. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="container-custom">
      <div className="card-custom">
        <h2 className="text-center mb-4" style={{ color: '#667eea' }}>
          🔐 Login
        </h2>
        {error && (
          <div className="alert alert-danger alert-custom" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Email Address
            </label>
            <input
              type="email"
              className="form-control form-control-custom"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          <div className="mb-4">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              type="password"
              className="form-control form-control-custom"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>
          <button
            type="submit"
            className="btn btn-custom"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-center mt-4">
          Don't have an account?{' '}
          <Link to="/register" className="text-link">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;


