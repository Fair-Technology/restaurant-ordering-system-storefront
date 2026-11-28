# Storefront browser tests

These are Playwright end-to-end specs that run against a **mocked backend**: API
responses are faked in-test (see `tests/fixtures/`), not the real `rs-backend`. They
run before this app deploys.

Tests that need the real backend, or that exercise rs-storefront together with another
app, belong in `rs-e2e`, not here.

Exceptions in this folder that are NOT browser tests against a faked backend:

- `specs/slug-redirect.spec.ts` uses Playwright's `request` only (no browser). It starts
  its own HTTP server and drives the real shell handler against a stubbed backend.
- `specs/no-customer-accounts.spec.ts` loads a page without mocking any API route; it
  only asserts the "page doesn't exist" heading and makes no backend call of its own.

Update this note if another exception is added.
