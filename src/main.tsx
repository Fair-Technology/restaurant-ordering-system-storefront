import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import './main.css';
import App from './App.tsx';
import { migrateLegacyCartKeys } from './utils/cartKeyMigration';
import { reloadOnceFor } from './utils/lazyWithReload';

// Vite fires this when a modulepreload / dynamic-import fetch fails (stale hashed chunk after a deploy).
window.addEventListener('vite:preloadError', () => {
  reloadOnceFor('vite-preload');
});

// Must run before any component dispatches loadCart.
migrateLegacyCartKeys();

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = createRoot(rootEl);
  root.render(
    <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
    </StrictMode>
  );
}
