import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tailwind.css';
import './styles/g1-unified-shell.css';
import './styles/g5-unified-shell.css';
import { App } from './app/App';
import { normalizeLegacyEntryUrl } from './utils/legacyUrlResolver';

// Old bookmarks from the legacy site (#lesson3, ?view=...) must reach the
// matching route, so they are rewritten before HashRouter reads the URL.
const canonicalEntryUrl = normalizeLegacyEntryUrl(window.location);
if (canonicalEntryUrl) {
  window.history.replaceState(window.history.state, '', canonicalEntryUrl);
}

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element #root not found.');
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
