import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">📚</span>
          <span className="brand-text">BookStore</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="nav-link">Books</Link>
          {isAuthenticated && <Link to="/loans" className="nav-link">My Loans</Link>}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <>
              <span className="user-badge">
                <span className="user-icon">👤</span>
                {user?.username}
              </span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
