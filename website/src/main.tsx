import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import fallbackSettings from './data/settings.json';
import type { Settings } from './types';

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root fehlt');
ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <BrowserRouter>
      <App defaultSettings={fallbackSettings as Settings} />
    </BrowserRouter>
  </React.StrictMode>,
);

// PWA Service Worker (mit Update-Erkennung)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const sw = reg.installing;
        sw?.addEventListener('statechange', () => {
          if (sw.state === 'installed' && navigator.serviceWorker.controller) {
            // Neue Version verfügbar -> automatisch aktualisieren
            sw.postMessage({ type: 'SKIP_WAITING' });
          }
        });
      });
    }).catch(() => { /* PWA optional */ });
  });
}
