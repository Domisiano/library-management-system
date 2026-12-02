# Library Catalog Client (Week 3)

React + Vite frontend for the existing NestJS library API.

## Requirements

- Node.js 20.19+ or 22.12+
- The NestJS API running at `http://localhost:3000`

## Setup

```bash
cd client
npm install
```

The committed `.env` points to the local NestJS API:

```env
VITE_API_URL=http://localhost:3000
```

Change this value only when the API runs at a different URL. Vite exposes `VITE_` variables to browser code, so never put secrets in this file.

## Run

In terminal 1, start the backend from the repository's `api` directory:

```bash
cd api
npm run start:dev
```

In terminal 2, start the frontend:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`.

## Verify

```bash
npm run test:run
npm run build
```

## API contract used

- `GET /genres` returns a JSON array of genres.
- `GET /books?limit=100&genreId=<id>&search=<text>` returns `{ data: Book[], meta: { total, page, limit, totalPages } }`.
- `GET /books/:id` returns one book, including its related `genre`.

The backend's current `BooksService` applies case-insensitive matching against both title and author. The frontend deliberately requests `limit=100` because the API defaults to 10 records and the seeded catalog contains 16 books.

## Features

- Responsive catalog grid and individual book detail route.
- Search by title or author, debounced by 400ms with timer cleanup.
- Genre filter populated from the live API.
- Client-side sorting by title or author.
- Loading skeletons, request errors with retry, and empty results state.
- AbortController cleanup to prevent stale requests from updating unmounted components.
