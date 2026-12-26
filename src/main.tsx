import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initPwaListeners, registerServiceWorker } from './lib/pwa';

initPwaListeners();
if (import.meta.env.PROD) {
  window.addEventListener('load', () => {
    registerServiceWorker().catch(() => {});
  });
}

createRoot(document.getElementById('root')!).render(<App />);
