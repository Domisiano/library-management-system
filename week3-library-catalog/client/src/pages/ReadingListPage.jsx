import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();

  function removeBook(bookId) {
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  }

  function clearList() {
    dispatch({ type: 'CLEAR_LIST' });
  }

  return (
    <section className="week4-page">
      <div className="week4-page-heading">
        <div>
          <p className="eyebrow">Your saved books</p>
          <h1>My reading list</h1>
          <p className="week4-intro">
            {readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved on this device.
          </p>
        </div>

        {readingList.length > 0 && (
          <button className="button button-secondary" type="button" onClick={clearList}>
            Clear list
          </button>
        )}
      </div>

      {readingList.length === 0 ? (
        <div className="state-panel">
          <span className="state-icon" aria-hidden="true">＋</span>
          <h2>Your reading list is empty</h2>
          <p>Explore the catalogue and save books you would like to read.</p>
          <Link className="button button-primary" to="/">Discover books</Link>
        </div>
      ) : (
        <div className="week4-reading-list">
          {readingList.map((book) => (
            <article className="week4-reading-item" key={book.id}>
              <div className="week4-book-initial" aria-hidden="true">
                {book.title?.trim().charAt(0).toUpperCase() || 'B'}
              </div>
              <div className="week4-reading-copy">
                <h2><Link to={`/books/${book.id}`}>{book.title}</Link></h2>
                <p>by {book.author}</p>
                <span>{book.genre?.name || 'Library collection'}</span>
              </div>
              <button
                className="week4-remove"
                type="button"
                onClick={() => removeBook(book.id)}
                aria-label={`Remove ${book.title} from reading list`}
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
