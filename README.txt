# Week 4 test-fix overlay

Copy the `week3-library-catalog` folder in this archive into the root of your existing
`library-management-system` repository and merge folders.

This patch fixes:
1. Global React Testing Library cleanup between Vitest tests.
2. The Week 3 BookGrid test helper so BookCard renders inside ReadingListProvider.

Then run from `week3-library-catalog/client`:

```powershell
npm run test:run
npm run build
```

Do not commit until the complete test run passes.
