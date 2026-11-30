import { defineConfig } from 'vitest/config';

// Unit tests live next to the source; Playwright e2e specs are run by `npm test`.
// Component tests (.test.tsx) opt in to jsdom with a `@vitest-environment jsdom` comment.
export default defineConfig({
  test: { include: ['src/**/*.test.{ts,tsx}'] },
});
