import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_ENDPOINT from '../config/config';
import '../styles/auth.css';
import loginImage from '../../assets/login_image.png';

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    const cleanEmail = email.trim().toLowerCase();

    if (!EMAIL_FORMAT.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (!password) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await axios.post(`${API_ENDPOINT}/users/login`, {
        email: cleanEmail,
        password: password,
      });

      if (result.data.success) {
        // ! Store only the User ID for fetching profile & user-specific inventory
        localStorage.setItem('shelflyUserId', result.data.user.id);
        navigate('/dashboard');
      } else {
        setErrorMessage(result.data.message);
      }
    } catch (error) {
      const serverMsg =
        error.response?.data?.message || 'Unable to connect to the server.';
      setErrorMessage(serverMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <Link to="/" className="auth-logo">
        <span className="logo-green">SHELF</span>
        <span className="logo-dark">LY.</span>
      </Link>

      <div className="login-left">
        <div className="login-box">
          <p className="login-welcome">Welcome to</p>
          <Link to="/" className="login-brand-heading">
            <span className="logo-green">SHELF</span>
            <span className="logo-dark">LY.</span>
          </Link>
          <p className="login-subtitle">
            Sign in to monitor your stock levels and warehouse activity
          </p>

          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="auth-input"
                placeholder="Enter your Email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className="auth-input"
                  placeholder="Enter your Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
              <a href="#forgot" className="forgot-link">
                Forgot Password?
              </a>
            </div>

            {errorMessage && (
              <p style={{ color: '#b91c1c', fontSize: '0.82rem', fontWeight: 500 }}>
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              className="btn-auth-submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Logging In...' : 'Log In'}
            </button>

            <p className="auth-switch-text">
              Don&apos;t have an account? <Link to="/signup">Sign up</Link>
            </p>
          </form>
        </div>
      </div>

      <div className="login-right">
        <div className="login-circle-bg">
          <img
            src={loginImage}
            alt="Warehouse Inventory Management"
            className="login-illustration"
          />
        </div>
      </div>
    </div>
  );
}

export default Login;