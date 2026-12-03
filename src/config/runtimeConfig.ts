/**
 * Runtime environment config. The build is environment-agnostic: values come from a
 * `/config.json` that belongs to the deployed environment, not from the bundle.
 * Key names are the old VITE_* names without the prefix. This is the ONLY module that
 * may read `import.meta.env.VITE_*`.
 */
interface RuntimeConfig {
  API_BASE_URL: string;
  STRIPE_PUBLIC_KEY: string;
}

const REQUIRED_KEYS: (keyof RuntimeConfig)[] = ['API_BASE_URL', 'STRIPE_PUBLIC_KEY'];

let config: RuntimeConfig | null = null;
let configError: string | null = null;

const envFallback = (): RuntimeConfig => ({
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:7071/api',
  STRIPE_PUBLIC_KEY: import.meta.env.VITE_STRIPE_PUBLIC_KEY ?? '',
});

export async function loadRuntimeConfig(): Promise<void> {
  config = null;
  configError = null;
  let raw: unknown;
  try {
    const res = await fetch('/config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    raw = await res.json();
  } catch {
    if (import.meta.env.DEV) {
      config = envFallback();
    } else {
      configError = 'Configuration error: could not load /config.json. Contact support.';
    }
    return;
  }
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const missing = REQUIRED_KEYS.filter((k) => typeof obj[k] !== 'string' || obj[k] === '');
  if (missing.length > 0) {
    configError = `Configuration error: missing ${missing.join(', ')}. Contact support.`;
    return;
  }
  config = {
    API_BASE_URL: obj.API_BASE_URL as string,
    STRIPE_PUBLIC_KEY: obj.STRIPE_PUBLIC_KEY as string,
  };
}

export const getApiBaseUrl = (): string => (config ?? envFallback()).API_BASE_URL;
export const getStripePublicKey = (): string => (config ?? envFallback()).STRIPE_PUBLIC_KEY;
export const getConfigError = (): string | null => configError;
