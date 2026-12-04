import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(
  readFileSync(resolve(__dirname, '../../staticwebapp.config.json'), 'utf8'),
);
const csp: string = config.globalHeaders['Content-Security-Policy'];

function directive(name: string): string {
  const found = csp
    .split(';')
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${name} `));
  if (!found) throw new Error(`CSP directive ${name} not found`);
  return found;
}

describe('staticwebapp.config.json CSP (Stripe.js)', () => {
  it('script-src allows Stripe.js origins', () => {
    const d = directive('script-src');
    expect(d).toContain('js.stripe.com');
    expect(d).toContain('*.js.stripe.com');
  });

  it('frame-src allows Stripe frames', () => {
    const d = directive('frame-src');
    expect(d).toContain('js.stripe.com');
    expect(d).toContain('*.js.stripe.com');
    expect(d).toContain('hooks.stripe.com');
  });

  it('connect-src allows the Stripe API', () => {
    expect(directive('connect-src')).toContain('api.stripe.com');
  });

  it('script-src does not allow unsafe-inline or unsafe-eval', () => {
    const d = directive('script-src');
    expect(d).not.toContain('unsafe-inline');
    expect(d).not.toContain('unsafe-eval');
  });
});
