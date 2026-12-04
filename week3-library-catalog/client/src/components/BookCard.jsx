import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function BookCard({ book }) {
  const available = Number(book.availableCopies ?? 0);
  const genreName = book.genre?.name || 'Uncategorised';
  const { readingList, dispatch } = useReadingList();
  const isSaved = readingList.some(
    (savedBook) => String(savedBook.id) === String(book.id),
  );

  return (
    <article className="book-card">
      <div className="book-cover" aria-hidden="true">
        <span className="cover-label">OPEN SHELF</span>
        <span className="cover-initial">
          {book.title?.trim().charAt(0).toUpperCase() || 'B'}
        </span>
        <span className="cover-lines" />
      </div>

      <div className="book-card-body">
        <span className="genre-pill">{genreName}</span>
        <h2><Link to={`/books/${book.id}`}>{book.title}</Link></h2>
        <p className="book-author">by {book.author}</p>

        <div className="book-card-footer">
          <span className={available > 0 ? 'availability available' : 'availability unavailable'}>
            <span className="status-dot" />
            {available > 0 ? `${available} available` : 'Currently unavailable'}
          </span>
          <Link
            className="text-link"
            to={`/books/${book.id}`}
            aria-label={`View details for ${book.title}`}
          >
            Details <span aria-hidden="true">→</span>
          </Link>
        </div>

        <button
          className="week4-save-button"
          type="button"
          onClick={() => dispatch({ type: 'ADD_BOOK', payload: book })}
          disabled={isSaved}
        >
          {isSaved ? '✓ Saved to reading list' : '+ Add to reading list'}
        </button>
      </div>
    </article>
  );
}
