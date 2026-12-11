import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    const worker = new URL(import.meta.env.BASE_URL + 'sw.js', document.baseURI);
    void navigator.serviceWorker.register(worker).catch(error => console.warn('AI20K offline cache is unavailable.', error));
  }, { once: true });
}
