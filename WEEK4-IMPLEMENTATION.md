# Week 4 – Reading List, Authentication & Space Booking

This implementation extends the existing Week 3 Open Shelf catalogue. It does not replace the NestJS API or remove the catalogue.

## Included

- `context/ReadingListContext.jsx`: Context + `useReducer`, `ADD_BOOK`, `REMOVE_BOOK`, `CLEAR_LIST`, safe localStorage restore and persistence.
- `App.jsx`: wraps all routes in `ReadingListProvider`.
- `pages/LoginPage.jsx` and `pages/RegisterPage.jsx`: controlled forms connected to the existing NestJS `/auth/login` and `/auth/register` endpoints.
- `components/ProtectedRoute.jsx`: redirects unauthenticated visitors to `/login` and remembers the requested destination.
- `pages/SpaceBookingPage.jsx`: controlled space/date/start/end form with validation and a request preview.
- `components/Navbar.jsx`: displays the live reading-list count from Context.
- `pages/ReadingListPage.jsx`: view, remove and clear saved books.
- `components/BookCard.jsx` and `pages/BookDetail.jsx`: add books to the reading list.
- `lib/auth.js` and `lib/api.js`: consistent token storage and Bearer token attachment.
- Tests for the reducer, persistence, protected routes, authentication flows, Navbar and booking form.

## Important backend contract

The current NestJS registration endpoint returns `{ message, user }` and does not return a JWT. The registration page therefore calls `/auth/register`, then `/auth/login` to obtain and store the JWT. Login returns `{ access_token, token_type, user }`.

## Important booking boundary

The current Week 4 backend has no study-space booking endpoint or conflict-checking. The form validates the values and displays a request preview; it does not claim to reserve a room or send a booking to the server. This matches the Week 4 assignment notes, which state that the real backend arrives in the next week.

## Install into the existing repository

1. Extract this ZIP into the root of your existing `library-management-system` folder.
2. Allow folders to merge and replace files when prompted.
3. Confirm the final path is `library-management-system/week3-library-catalog/client/src/...`. Do not create a second nested `library-management-system` folder.
4. Do not delete the existing `api`, Week 3 catalogue files, or database files.

## Run and verify

Terminal 1 (API):

```powershell
cd api
npm install
npm run start:dev
```

Terminal 2 (frontend):

```powershell
cd week3-library-catalog/client
npm install
npm run test:run
npm run build
npm run dev
```

If dependencies are already installed, `npm install` is not necessary.

Set `VITE_API_URL` in `week3-library-catalog/client/.env` only if the API is not running at `http://localhost:3000`:

```env
VITE_API_URL=http://localhost:3000
```

## Manual acceptance checklist

1. Catalogue loads; search, genre filtering, sorting and book details still work.
2. Add a book from a card; the Navbar count increases.
3. Add the same book again; it is not duplicated.
4. Open `/reading-list`; remove a book and clear the list.
5. Refresh; saved books remain.
6. Open `/booking` without a token; the app redirects to `/login`.
7. Register a new patron; the app registers and then logs in using the current API contract.
8. Log out, then log in again.
9. Open `/booking`; submit a valid future date and time range to see the validated preview.
10. Submit an end time equal to or earlier than the start time; validation must reject it.

## Security note

`ProtectedRoute` is frontend route protection for user experience. The NestJS `JwtAuthGuard` must protect any future booking API endpoint. Frontend checks are not a substitute for backend authorization.

## Before committing

Run both `npm run test:run` and `npm run build` from the client directory. Resolve any failure before committing. Then inspect GitHub to ensure all source files—not only this documentation file—are present.
