import { useCallback, useEffect, useState } from 'react';
import SearchBar from '../components/SearchBar.jsx';
import BookGrid from '../components/BookGrid.jsx';
import api from '../lib/api.js';
import { getErrorMessage } from '../lib/books.js';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [genres, setGenres] = useState([]);
  const [genreError, setGenreError] = useState('');
  const [genresLoading, setGenresLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function loadGenres() {
      setGenresLoading(true);
      setGenreError('');
      try {
        const response = await api.get('/genres', { signal: controller.signal });
        if (!Array.isArray(response.data)) throw new Error('The genres API returned an unexpected response format.');
        setGenres(response.data);
      } catch (error) {
        if (error.code !== 'ERR_CANCELED') setGenreError(getErrorMessage(error));
      } finally {
        if (!controller.signal.aborted) setGenresLoading(false);
      }
    }
    loadGenres();
    return () => controller.abort();
  }, []);

  const handleSearch = useCallback((nextSearch) => setSearch(nextSearch), []);

  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">A world of stories awaits</p>
          <h1>Find your next <em>great read.</em></h1>
          <p className="hero-description">Explore the collection, discover new subjects and find books worth getting lost in.</p>
        </div>
        <div className="hero-decoration" aria-hidden="true"><span>READ</span><span>·</span><span>LEARN</span><span>·</span><span>GROW</span></div>
      </section>

      <section className="catalog-section" aria-labelledby="catalog-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The collection</p>
            <h2 id="catalog-heading">Browse the library</h2>
          </div>
          <p className="section-note">Thoughtful discoveries start here.</p>
        </div>

        <div className="catalog-toolbar">
          <SearchBar onSearch={handleSearch} />
          <div className="filter-control">
            <label htmlFor="genre-filter">Genre</label>
            <select id="genre-filter" value={genreId} onChange={(event) => setGenreId(event.target.value)} disabled={genresLoading}>
              <option value="">All genres</option>
              {genres.map((genre) => <option key={genre.id} value={String(genre.id)}>{genre.name}</option>)}
            </select>
          </div>
          <div className="filter-control sort-control">
            <label htmlFor="sort-books">Sort by</label>
            <select id="sort-books" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
          </div>
        </div>
        {genreError && <p className="inline-error" role="alert">Genre filters could not be loaded: {genreError}</p>}
        <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
      </section>
    </>
  );
}
