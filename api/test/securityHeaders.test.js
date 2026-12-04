import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { handleShell } from '../src/lib/shell.js';
import { SECURITY_HEADERS } from '../src/lib/securityHeaders.js';

const ORIGIN = 'https://store.example.com';
const SHELL = '<html><head><!--og-inject--><title>x</title></head><body></body></html>';
const SHOP = { slug: 'fish', name: 'Fish & Chips', address: { city: 'Leeds' }, branding: { heroImageUrl: null, logoUrl: null } };

function mkFetch({ shopFail, shellFail } = {}) {
  return async (url) => {
    if (url.startsWith(`${ORIGIN}/assets/`)) return { ok: true, status: 200 };
    if (url === `${ORIGIN}/index.html`) {
      if (shellFail) throw new Error('down');
      return { ok: true, text: async () => SHELL };
    }
    if (/\/legal\/platform$/.test(url)) return { ok: true, text: async () => JSON.stringify({ platformName: 'Speiseland' }) };
    const m = /\/shops\/slug\/([^/]+)$/.exec(url);
    if (shopFail || !m || !['fish', 'retired'].includes(m[1])) return { ok: false, status: shopFail ? 500 : 404, text: async () => '' };
    return { ok: true, text: async () => JSON.stringify(SHOP) };
  };
}
const run = (path, f = mkFetch()) =>
  handleShell({ originalUrl: `${ORIGIN}${path}`, deps: { fetch: f, shellCache: new Map(), metaCache: new Map(), backendBase: 'https://be/api' } });

function assertSecure(r) {
  assert.equal(r.headers['content-security-policy'], SECURITY_HEADERS['Content-Security-Policy']);
  assert.equal(r.headers['x-frame-options'], SECURITY_HEADERS['X-Frame-Options']);
  assert.equal(r.headers['x-content-type-options'], SECURITY_HEADERS['X-Content-Type-Options']);
  assert.equal(r.headers['referrer-policy'], SECURITY_HEADERS['Referrer-Policy']);
}

test('SECURITY_HEADERS equals globalHeaders in staticwebapp.config.json', () => {
  const cfg = JSON.parse(readFileSync(new URL('../../staticwebapp.config.json', import.meta.url), 'utf8'));
  assert.deepEqual(SECURITY_HEADERS, cfg.globalHeaders);
});

test('shop landing page carries the security headers', async () => {
  const r = await run('/shops/fish');
  assert.equal(r.status, 200);
  assertSecure(r);
});

test('shop sub-path carries the security headers', async () => {
  const r = await run('/shops/fish/checkout');
  assert.equal(r.status, 200);
  assertSecure(r);
});

test('platform front page keeps the security headers when x-robots-tag is dropped', async () => {
  const r = await run('/');
  assert.equal(r.status, 200);
  assert.equal(r.headers['x-robots-tag'], undefined);
  assertSecure(r);
});

test('cold-cache shell failure -> minimal page carries the security headers', async () => {
  const r = await run('/shops/fish', mkFetch({ shellFail: true, shopFail: true }));
  assert.equal(r.status, 200);
  assertSecure(r);
});

test('cold-cache shell failure on / -> platform fallback carries the security headers', async () => {
  const r = await run('/', mkFetch({ shellFail: true }));
  assert.equal(r.status, 200);
  assertSecure(r);
});

test('301 retired-slug redirect carries the security headers alongside location', async () => {
  const r = await run('/shops/retired');
  assert.equal(r.status, 301);
  assert.equal(r.headers.location, '/shops/fish');
  assertSecure(r);
});
