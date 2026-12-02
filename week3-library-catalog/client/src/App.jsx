import { Link, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/" aria-label="Library Catalog home">
            <span className="brand-mark" aria-hidden="true">L</span>
            <span><strong>Open Shelf</strong><small>Library catalog</small></span>
          </Link>
          <nav aria-label="Main navigation">
            <Link className="nav-link" to="/">Discover books</Link>
          </nav>
        </div>
      </header>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="site-footer">Open Shelf <span>·</span> Discover your next read.</footer>
    </div>
  );
}

function NotFound() {
  return (
    <section className="state-panel" role="alert">
      <p className="eyebrow">404 · Page not found</p>
      <h1>We couldn't find that page.</h1>
      <Link className="button button-primary" to="/">Return to catalog</Link>
    </section>
  );
}
