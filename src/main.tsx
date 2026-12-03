import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import './main.css';
import { getApiBaseUrl, getConfigError, loadRuntimeConfig } from './config/runtimeConfig';
import { migrateLegacyCartKeys } from './utils/cartKeyMigration';
import { reloadOnceFor } from './utils/lazyWithReload';

// Vite fires this when a modulepreload / dynamic-import fetch fails (stale hashed chunk after a deploy).
window.addEventListener('vite:preloadError', () => {
  reloadOnceFor('vite-preload');
});

async function bootstrap() {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  // Environment values come from /config.json, loaded before anything that reads them
  // (store -> baseApi runs createApi at module evaluation) is imported.
  await loadRuntimeConfig();

  const configError = getConfigError();
  if (configError) {
    const p = document.createElement('p');
    p.setAttribute('role', 'alert');
    p.style.cssText = 'font-family:system-ui,sans-serif;padding:2rem;text-align:center';
    p.textContent = configError;
    rootEl.replaceChildren(p);
    return;
  }
  console.info('[config] API base URL:', getApiBaseUrl());

  // Must run before any component dispatches loadCart.
  migrateLegacyCartKeys();

  const [{ store }, { default: App }] = await Promise.all([import('./store'), import('./App.tsx')]);
  createRoot(rootEl).render(
    <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </StrictMode>
  );
}

void bootstrap();
