import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      if (isRegister) {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password, phone }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || 'Registration failed');
          return;
        }

        // Switch to login view after successful registration
        setIsRegister(false);
        setPassword('');
        setSuccessMsg('Registration successful. Please log in.');
      } else {
        const res = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();

        if (!res.ok) {
          setError(data.message || 'Login failed');
          return;
        }

        login(data.customer, data.token);
        navigate('/my-parcels');
      }
    } catch {
      setError('Unable to reach the server. Please try again.');
    }
  };

  return (
    <div className="container page-fade">
      <div className="login-grid">
        {/* Left brand panel (visible on desktop) */}
        <section className="login-hero" aria-label="SwiftParcel features">
          <div>
            <div className="login-hero-brand">📦 SwiftParcel</div>
            <h2 className="login-hero-tagline">Book. Track. Delivered.</h2>
            <p className="login-hero-sub">
              Modern parcel logistics built for fast pickups, transparent pricing,
              and real-time delivery updates.
            </p>

            <ul className="login-features">
              <li className="login-feature-item">
                <span className="login-feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </span>
                <span>Live status tracking from hub to doorstep</span>
              </li>
              <li className="login-feature-item">
                <span className="login-feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                  </svg>
                </span>
                <span>Fast booking with instant charge estimates</span>
              </li>
              <li className="login-feature-item">
                <span className="login-feature-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </span>
                <span>Secure, role-based customer &amp; agent access</span>
              </li>
            </ul>
          </div>
          <p className="text-small" style={{ color: '#c7d2fe' }}>
            Trusted hub-to-city courier network
          </p>
        </section>

        {/* Right authentication card */}
        <section className="card login-card">
          <div className="login-card-header">
            <h1 className="page-title">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-muted">
              {isRegister
                ? 'Sign up to start booking and tracking parcels.'
                : 'Sign in to manage your parcels and bookings.'}
            </p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {successMsg && <div className="alert alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <>
                <div className="form-field">
                  <label className="label" htmlFor="name">
                    Full Name
                  </label>
                  <input
                    id="name"
                    className="input"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Mehta"
                    required
                  />
                </div>

                <div className="form-field">
                  <label className="label" htmlFor="phone">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    className="input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    required
                  />
                </div>
              </>
            )}

            <div className="form-field">
              <label className="label" htmlFor="email">
                Email Address
              </label>
              <input
                id="email"
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="form-field">
              <label className="label" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full">
              {isRegister ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <p className="login-toggle">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button type="button" className="btn-link" onClick={toggleMode}>
              {isRegister ? 'Sign in' : 'Register'}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
