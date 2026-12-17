// Build-time only (never hot-reloaded), so it may export data next to render().
/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export { META } from './meta.js';
export { ROUTES } from './routes.js';

// Used only at build time by scripts/prerender.mjs.
export function render(page, lang) {
  return renderToString(
    <React.StrictMode>
      <App initialLang={lang} page={page} />
    </React.StrictMode>
  );
}
