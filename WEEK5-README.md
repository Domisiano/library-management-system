# Week 5 – Borrow Tracking, Space Booking & Admin Routes

This patch extends the existing `library-management-system` repository. It does not replace the Week 1–4 work.

## Included

- Prisma `BorrowStatus` and `BookingStatus` enums.
- `BorrowRequest`, `Space`, and `Booking` models with relational foreign keys.
- Borrow-request creation and patron request history.
- Librarian-only request listing and status updates.
- Server-side overdue-fine calculation using the stored due date.
- Book-copy decrement when a request becomes borrowed and increment on return.
- Space listing and booking creation.
- Backend booking-overlap check that returns HTTP 409 for a conflict.
- Librarian-only booking listing.
- Jest tests for on-time, late, early, and partial-day returns.

## Apply and verify the patch

1. Extract this ZIP into the existing `library-management-system` repository root. Allow the `api` folders to merge.
2. Stop any running NestJS server, Prisma Studio, or test process that may lock the Prisma engine DLL.
3. From the repository root, run `FINISH-WEEK5.bat` (or run `powershell -NoProfile -ExecutionPolicy Bypass -File .\\Finish-Week5.ps1`).

The script preserves your existing `api/.env`, frontend, Week 1–4 files, and original migration. It copies the Week 5 implementation and additive migration, adds a local `DIRECT_URL` entry to `api/.env` if missing (for Neon, it derives the unpooled hostname by removing `-pooler`), then runs Prisma formatting/validation/generation, Nest build, Jest tests, and `prisma migrate deploy`.

The migration SQL is included at `api/prisma/migrations/20261204090000_week5_borrow_booking/migration.sql`. It only creates the Week 5 enums, tables, indexes, and foreign keys; it does not drop or rewrite existing data.

Keep `api/.env` private and never commit database credentials. If the direct Neon endpoint cannot be reached, the script stops safely and prints the failing step. Do not reset the database or delete existing migrations.

## API routes

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/spaces` | Public | List active study spaces |
| POST | `/borrow-requests` | Authenticated patron | Request a book |
| GET | `/borrow-requests/mine` | Authenticated patron | View own requests |
| PATCH | `/admin/borrow-requests/:id` | Librarian | Approve, cancel, mark borrowed/overdue/returned |
| GET | `/admin/borrow-requests` | Librarian | List all requests |
| POST | `/bookings` | Authenticated patron | Reserve a space |
| GET | `/admin/bookings` | Librarian | List all bookings |

All protected routes use the existing Week 2 JWT and role guards.

## Request examples

Create a borrow request:

```json
{ "bookId": 1 }
```

Approve a borrow request (a due date is required):

```json
{ "status": "APPROVED", "dueDate": "2026-12-20T00:00:00.000Z" }
```

Mark it as borrowed:

```json
{ "status": "BORROWED" }
```

Mark it as returned. Do not send `fineAmount`; the backend calculates it:

```json
{ "status": "RETURNED" }
```

Cancel/reject a request:

```json
{ "status": "CANCELLED" }
```

Create a booking:

```json
{
  "spaceId": 1,
  "date": "2026-12-10T00:00:00.000Z",
  "startTime": "10:00",
  "endTime": "11:00"
}
```

Use `Authorization: Bearer <token>` for protected endpoints. A librarian token is required for `/admin/*` routes.

## Booking overlap rule

A conflict exists for the same space and date when:

- Existing start time is earlier than the requested end time; AND
- Existing end time is later than the requested start time.

Adjacent bookings such as 10:00–11:00 and 11:00–12:00 do not overlap.

## Notes

- `CANCELLED` is used for a librarian rejection because the supplied Week 5 `BorrowStatus` enum does not define `REJECTED`.
- Fine calculation uses the assignment's `Math.ceil` whole-day rule and default rate of 10 per day.
- The booking overlap check follows the Week 5 lesson's required `findFirst` pattern. For high-concurrency production systems, a database-level exclusion constraint or serialized transaction should also be considered.
- This assignment's checklist does not require online fine payment; the Stripe/Paystack integration is an optional stretch task and is not included.
