# Week 3 implementation and verification record

## Scope from the course brief

Required files/features: `client/src/main.jsx` BrowserRouter; `client/src/App.jsx` routes `/` and `/books/:id`; `HomePage.jsx` composes the grid/search/genre filter and owns shared filter state; `BookGrid.jsx` fetches `GET /books` with `genreId` and `search` query parameters and handles loading/error/empty states; `BookCard.jsx` renders each book with a stable ID key; `SearchBar.jsx` debounces input and cleans up its timer; `BookDetail.jsx` reads `id` through `useParams()` and fetches `GET /books/:id`; `client/.env` defines `VITE_API_URL`.

## Existing backend contract inspected

- CORS is already enabled in `api/src/main.ts`.
- `GET /books` accepts `genreId`, `search`, `page`, and `limit` query parameters.
- The books service returns a paginated object with `data` and `meta`, not a bare array.
- The books service searches title and author case-insensitively.
- `GET /genres` returns a list of genres.
- `GET /books/:id` returns one book with its related genre.
- The backend defaults to 10 books per page and rejects a limit above 100. The frontend requests 100 to display the current 16-book seed set in one catalog result.

## Implemented

All eight required file paths exist in the client source. Stretch features include title/author sorting and skeleton loading. Automated frontend tests cover the 400ms debounce, timer cancellation, API response unwrapping, invalid response handling, and sorting without mutation. A GitHub Actions workflow is included to run the tests and production build after the files are added to the repository.

## Verification still required on the target machine

This package was prepared in an isolated workspace without network access to GitHub/npm, so dependency installation, Vitest execution, Vite production build, live browser checks, and live API integration have not been executed here. Do not mark the assignment fully verified until these commands pass in the repository:

```powershell
cd client
npm install
npm run test:run
npm run build
```

Then run the API and client in separate terminals and check the live catalog, title search, author search, genre filter, sorting, a book detail URL, a non-existent book URL, and network/server error states.
