import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Vitest does not expose global afterEach unless configured to do so.
// Register cleanup explicitly so one test cannot leak rendered DOM into another.
afterEach(() => {
  cleanup();
});
