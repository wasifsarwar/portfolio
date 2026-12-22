import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/sora';
import '@fontsource/jetbrains-mono/latin-400.css';
import './index.css';
import App from './App';

const root = document.getElementById('root')!;
const prefix = /^\/v6(?:\/|$)/.test(location.pathname) ? '/v6' : '';
const route = location.pathname.slice(prefix.length + 1).split('/')[0].replace(/\.html$/, '');
const app = (
  <StrictMode>
    <App page={route || 'home'} prefix={prefix} />
  </StrictMode>
);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
