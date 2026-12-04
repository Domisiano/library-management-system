# Week 4 – Reading List, Authentication & Space Booking

This overlay extends the existing Week 3 React client without replacing the NestJS API or the existing catalogue.

## Installation

1. Extract this ZIP into the root of the existing `library-management-system` repository.
2. Allow the files to merge into the existing folders and replace the listed Week 3 files when prompted.
3. Do not delete the existing Week 3 catalogue files.

The overlay adds or updates files under `week3-library-catalog/client/`.

## Implemented requirements

- `src/context/ReadingListContext.jsx`: Context + useReducer with `ADD_BOOK`, `REMOVE_BOOK`, `CLEAR_LIST`; restores and persists state in localStorage.
- `src/App.jsx`: wraps application routes in `ReadingListProvider`.
- `src/pages/LoginPage.jsx`: controlled login form posts to `/auth/login`, stores the JWT and user, then returns to the originally requested route when available.
- `src/pages/RegisterPage.jsx`: controlled registration form posts to `/auth/register`; because the current backend registration response does not contain a JWT, it then calls `/auth/login` and stores the returned JWT.
- `src/components/ProtectedRoute.jsx`: redirects users without a token to `/login`, preserving the intended destination.
- `src/pages/SpaceBookingPage.jsx`: controlled space/date/start/end form with client-side validation. The form intentionally previews the request rather than calling a booking API, because the Week 4 notes say backend conflict-checking arrives next week.
- `src/components/Navbar.jsx`: reads the reading-list count from Context.
- `src/pages/ReadingListPage.jsx`: provides the add/remove/clear user flow.
- `src/lib/api.js`: attaches the stored JWT as a Bearer token to API requests.
- Book cards and book details provide an Add to reading list action.

## Important implementation boundaries

- Reading-list persistence is local to the browser. It is not yet synced to a user account.
- The booking form is UI-only. It does not claim that a room has actually been reserved.
- Frontend route protection is a user-experience layer, not the security boundary. The backend must protect future booking endpoints with `JwtAuthGuard`.
- The current backend's registration endpoint returns `{ message, user }`, while login returns `{ access_token, token_type, user }`. The frontend handles this contract without changing the backend.

## Verify on the development machine

Terminal 1:

```powershell
cd api
npm run start:dev
```

Terminal 2:

```powershell
cd week3-library-catalog/client
npm install
npm run test:run
npm run build
npm run dev
```

Open the Vite URL printed in the terminal.

## Manual acceptance checklist

1. Open the catalogue and add a book to the reading list.
2. Add the same book again; the count should not increase.
3. Open `/reading-list`, remove one book, then clear the list.
4. Refresh the page; the list should remain empty or retain any saved books.
5. Open `/booking` in a private/incognito session; you should be redirected to `/login`.
6. Register a new patron; the app should register and then sign in through `/auth/login`.
7. Log out, then log in again.
8. Open `/booking`; submit a valid future date and time range.
9. Try an end time earlier than or equal to the start time; the form should show a validation error.
10. Confirm the Week 3 catalogue, search, genre filter, sorting and book-detail pages still work.
