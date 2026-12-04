import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../lib/api.js';
import { getErrorMessage } from '../lib/books.js';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { readingList, dispatch } = useReadingList();

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');
      setBook(null);

      if (!/^\d+$/.test(id)) {
        setError('The book ID in this address is invalid.');
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(`/books/${id}`, {
          signal: controller.signal,
        });
        setBook(response.data);
      } catch (requestError) {
        if (requestError.code !== 'ERR_CANCELED') {
          setError(getErrorMessage(requestError));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <section className="state-panel" aria-live="polite">Loading book details…</section>;
  }

  if (error) {
    return (
      <section className="state-panel error-panel" role="alert">
        <p className="eyebrow">Book details</p>
        <h1>We couldn't find this book.</h1>
        <p>{error}</p>
        <Link className="button button-primary" to="/">Back to catalog</Link>
      </section>
    );
  }

  if (!book) return null;

  const available = Number(book.availableCopies ?? 0);
  const isSaved = readingList.some(
    (savedBook) => String(savedBook.id) === String(book.id),
  );

  return (
    <article className="detail-page">
      <Link className="back-link" to="/">← Back to catalog</Link>

      <div className="detail-layout">
        <div className="detail-cover" aria-hidden="true">
          <span>OPEN SHELF</span>
          <strong>{book.title?.trim().charAt(0).toUpperCase() || 'B'}</strong>
        </div>

        <div className="detail-copy">
          <p className="eyebrow">{book.genre?.name || 'Library collection'}</p>
          <h1>{book.title}</h1>
          <p className="detail-author">Written by {book.author}</p>
          <p className="detail-description">
            A book in the Open Shelf collection. Explore its catalog information below.
          </p>

          <dl className="book-metadata">
            <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>
            <div><dt>Genre</dt><dd>{book.genre?.name || 'Not specified'}</dd></div>
            <div><dt>Total copies</dt><dd>{book.totalCopies}</dd></div>
            <div><dt>Available copies</dt><dd>{book.availableCopies}</dd></div>
          </dl>

          <p className={available > 0 ? 'detail-availability available' : 'detail-availability unavailable'}>
            {available > 0 ? 'Available to borrow' : 'Currently unavailable'}
          </p>

          <button
            className="button button-primary"
            type="button"
            disabled={isSaved}
            onClick={() => dispatch({ type: 'ADD_BOOK', payload: book })}
          >
            {isSaved ? 'Saved to reading list' : 'Add to reading list'}
          </button>
        </div>
      </div>
    </article>
  );
}
