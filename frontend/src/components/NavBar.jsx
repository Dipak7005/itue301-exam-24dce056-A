import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  const initial = customer?.name?.[0] || customer?.email?.[0] || 'U';

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link
          to={token ? '/my-parcels' : '/'}
          className="navbar-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span aria-hidden="true">📦</span>
          <span>SwiftParcel</span>
        </Link>

        {/* Desktop navigation */}
        <div className="navbar-desktop">
          <nav className="navbar-links" aria-label="Main navigation">
            <NavLink to="/book" className="nav-link">
              Book Parcel
            </NavLink>
            <NavLink to="/my-parcels" className="nav-link">
              My Parcels
            </NavLink>
            {/* Only agents can see the Agent Panel link */}
            {role === 'agent' && (
              <NavLink to="/agent" className="nav-link">
                Agent Panel
              </NavLink>
            )}
          </nav>

          {token && (
            <div className="navbar-user">
              <span className="user-avatar" title={customer?.email || 'User'}>
                {initial}
              </span>
              {role && <span className="badge role-chip">{role}</span>}
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile hamburger button */}
        <button
          type="button"
          className="hamburger-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {menuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>

      {/* Mobile dropdown menu */}
      {menuOpen && (
        <nav className="navbar-mobile-menu" aria-label="Mobile navigation">
          <NavLink
            to="/book"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            Book Parcel
          </NavLink>
          <NavLink
            to="/my-parcels"
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            My Parcels
          </NavLink>
          {role === 'agent' && (
            <NavLink
              to="/agent"
              className="nav-link"
              onClick={() => setMenuOpen(false)}
            >
              Agent Panel
            </NavLink>
          )}

          {token && (
            <div className="navbar-mobile-user">
              <div className="navbar-user">
                <span className="user-avatar">{initial}</span>
                {role && <span className="badge role-chip">{role}</span>}
              </div>
              <button
                type="button"
                className="btn btn-outline"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
