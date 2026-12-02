# Install these Week 3 files into your existing repository

1. Download and extract `Week3-Library-Catalog-Implementation.zip`.
2. Copy the extracted `client` folder into the root of your existing `library-management-system` folder (the same level as `api`).
3. Copy the extracted `.github` folder into the repository root. Merge it with an existing `.github` folder if one exists.
4. Replace the repository root `.gitignore` with the supplied `.gitignore`. It preserves the existing API ignore rules and explicitly allows the safe local-only `client/.env` (`VITE_API_URL=http://localhost:3000`) to be committed.
5. Keep your existing `api/.env` private; do not upload it.
6. Open PowerShell in the repository root and run:

```powershell
cd client
npm install
npm run test:run
npm run build
```

7. In a second terminal, run the API from `api` using `npm run start:dev`. Keep it running, then start the frontend with `npm run dev` from `client`.
8. Open `http://localhost:5173` and verify the catalog interactions listed in `WEEK3-IMPLEMENTATION.md`.
9. In GitHub Desktop, review the changed files, commit with `Week 3: build React library catalog and search`, and push to `main`.

The existing GitHub integration in this session could read the repository but rejected branch creation and file writes with HTTP 403. Therefore these files have not been pushed to GitHub from this session. The archive is prepared for merging into the local clone.
