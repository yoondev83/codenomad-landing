import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { langFromPath, pageFromPath } from './routes';
import { startAnalytics, installClickTracking } from './analytics';
import './index.css';

startAnalytics();
installClickTracking();

// Developer Console Greeting
const greeting = `
%c👋 Hello, Developer!
%cAre you looking for a Salesforce expert?
Let's build something great together.

%c📧 Email: yoondev83@gmail.com
🔗 LinkedIn: https://www.linkedin.com/in/yoonsukchang/
`;

const styleTitle = "font-size: 24px; font-weight: bold; color: #D9480F; margin-bottom: 8px;";
const styleBody = "font-size: 14px; color: #111111;";
const styleContact = "font-size: 14px; font-weight: bold; color: #5C5A55;";

console.log(greeting, styleTitle, styleBody, styleContact);

const root = document.getElementById('root');
const app = (
  <React.StrictMode>
    <App initialLang={langFromPath(window.location.pathname)} page={pageFromPath(window.location.pathname)} />
  </React.StrictMode>
);

// Production pages are prerendered (scripts/prerender.mjs): hydrate them.
// The Vite dev server serves an empty root: render from scratch.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
