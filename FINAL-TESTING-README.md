# Week 2 final verification pack

Extract this ZIP directly into the root of your existing `library-management-system` folder. Allow it to add `api/verify-week2-api.ps1` and replace `docs/postman_collection.json`. It does not contain or overwrite `.env`.

The PowerShell script reads librarian credentials from your existing `.env`, starts the compiled NestJS API if it is stopped, tests genre CRUD, book reads/search/pagination, patron registration/login, librarian login/JWT, DTO validation, and librarian-only book create/update/delete, then stops only the temporary server it started. It does not print your database URL or password.

Run from the `api` folder:

```powershell
powershell -ExecutionPolicy Bypass -File .\verify-week2-api.ps1
```

Prerequisites already completed in your session: `npm install`, `npx prisma generate`, successful Prisma migration, successful database seed, and `npm run build`.
