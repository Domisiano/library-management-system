import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 400 }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => onSearch(query.trim()), delay);
    return () => window.clearTimeout(timer);
  }, [query, delay, onSearch]);

  function handleClear() {
    setQuery('');
    onSearch('');
  }

  return (
    <div className="search-control">
      <label className="sr-only" htmlFor="book-search">Search by title or author</label>
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        id="book-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search by title or author..."
        autoComplete="off"
      />
      {query && (
        <button className="clear-search" type="button" onClick={handleClear} aria-label="Clear search">
          Clear
        </button>
      )}
    </div>
  );
}
