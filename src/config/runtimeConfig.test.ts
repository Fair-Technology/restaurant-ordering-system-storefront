import { afterEach, describe, expect, it, vi } from 'vitest';

const okResponse = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

async function fresh() {
  vi.resetModules();
  return import('./runtimeConfig');
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('runtimeConfig', () => {
  it('populates getters from a successful config.json fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      okResponse({ API_BASE_URL: 'https://x.test/api', STRIPE_PUBLIC_KEY: 'pk_live_1' })
    );
    vi.stubGlobal('fetch', fetchMock);
    const c = await fresh();
    await c.loadRuntimeConfig();
    expect(fetchMock).toHaveBeenCalledWith('/config.json', { cache: 'no-store' });
    expect(c.getApiBaseUrl()).toBe('https://x.test/api');
    expect(c.getStripePublicKey()).toBe('pk_live_1');
    expect(c.getConfigError()).toBeNull();
  });

  it('reports missing required keys via getConfigError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({ API_BASE_URL: 'https://x.test' })));
    const c = await fresh();
    await c.loadRuntimeConfig();
    expect(c.getConfigError()).toContain('STRIPE_PUBLIC_KEY');
    expect(c.getConfigError()).not.toContain('API_BASE_URL');
  });

  it('reports empty values as missing', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(okResponse({ API_BASE_URL: '', STRIPE_PUBLIC_KEY: 'k' })));
    const c = await fresh();
    await c.loadRuntimeConfig();
    expect(c.getConfigError()).toContain('API_BASE_URL');
  });

  it('falls back to VITE_* in DEV when config.json 404s', async () => {
    vi.stubEnv('VITE_API_BASE_URL', 'http://dev.test/api');
    vi.stubEnv('VITE_STRIPE_PUBLIC_KEY', 'pk_test_env');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
    const c = await fresh();
    await c.loadRuntimeConfig();
    expect(c.getConfigError()).toBeNull();
    expect(c.getApiBaseUrl()).toBe('http://dev.test/api');
    expect(c.getStripePublicKey()).toBe('pk_test_env');
  });

  it('sets a config error on fetch failure outside DEV', async () => {
    vi.stubEnv('DEV', false);
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    const c = await fresh();
    await c.loadRuntimeConfig();
    expect(c.getConfigError()).toContain('config.json');
  });

  it('getters work without loadRuntimeConfig()', async () => {
    vi.stubEnv('VITE_API_BASE_URL', '');
    const c = await fresh();
    expect(typeof c.getApiBaseUrl()).toBe('string');
    expect(c.getStripePublicKey()).toBeDefined();
    expect(c.getConfigError()).toBeNull();
  });
});
