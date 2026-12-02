import { useEffect, useMemo, useState } from 'react';
import api from '../lib/api.js';
import { getBooksFromResponse, getErrorMessage, sortBooks } from '../lib/books.js';
import BookCard from './BookCard.jsx';

export default function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadBooks() {
      setLoading(true);
      setError('');
      try {
        const params = { limit: 100 };
        if (genreId) params.genreId = genreId;
        if (search) params.search = search;
        const response = await api.get('/books', { params, signal: controller.signal });
        const nextBooks = getBooksFromResponse(response.data);
        if (active) setBooks(nextBooks);
      } catch (requestError) {
        if (active && requestError.code !== 'ERR_CANCELED') {
          setError(getErrorMessage(requestError));
          setBooks([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBooks();
    return () => {
      active = false;
      controller.abort();
    };
  }, [genreId, search, retry]);

  const visibleBooks = useMemo(() => sortBooks(books, sortBy), [books, sortBy]);

  if (loading) {
    return (
      <div className="book-grid" aria-label="Loading books" aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => <div className="book-skeleton" key={index} />)}
      </div>
    );
  }

  if (error) {
    return (
      <section className="state-panel error-panel" role="alert">
        <span className="state-icon" aria-hidden="true">!</span>
        <h2>We couldn't load the catalog.</h2>
        <p>{error}</p>
        <button className="button button-primary" type="button" onClick={() => setRetry((value) => value + 1)}>
          Try again
        </button>
      </section>
    );
  }

  if (visibleBooks.length === 0) {
    return (
      <section className="state-panel empty-panel" aria-live="polite">
        <span className="state-icon" aria-hidden="true">⌕</span>
        <h2>No books found</h2>
        <p>Try another title, author or genre. Your next good read may be one search away.</p>
      </section>
    );
  }

  return (
    <section aria-label="Book results">
      <div className="results-caption" aria-live="polite">Showing {visibleBooks.length} {visibleBooks.length === 1 ? 'book' : 'books'}</div>
      <div className="book-grid">
        {visibleBooks.map((book) => <BookCard key={book.id} book={book} />)}
      </div>
    </section>
  );
}
