import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { clearAuthSession, getAuthToken } from '../lib/auth.js';

export default function Navbar() {
  const { readingList } = useReadingList();
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated = Boolean(getAuthToken());

  function handleLogout() {
    clearAuthSession();
    navigate('/', { replace: true });
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="Library Catalog home">
          <span className="brand-mark" aria-hidden="true">L</span>
          <span><strong>Open Shelf</strong><small>Library catalog</small></span>
        </Link>

        <nav className="week4-nav" aria-label="Main navigation">
          <Link className="nav-link" to="/">Discover books</Link>
          <Link className="nav-link" to="/reading-list">
            Reading list <span className="reading-count" aria-label={`${readingList.length} saved books`}>
              {readingList.length}
            </span>
          </Link>
          <Link className="nav-link" to="/booking">Book a space</Link>

          {isAuthenticated ? (
            <button className="nav-action" type="button" onClick={handleLogout}>
              Log out
            </button>
          ) : (
            <>
              <Link className="nav-link" to="/login" state={{ from: location }}>
                Log in
              </Link>
              <Link className="nav-register" to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
