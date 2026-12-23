import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/sora';
import '@fontsource/jetbrains-mono/latin-400.css';
import './index.css';
import App from './App';

const root = document.getElementById('root')!;
const route = location.pathname.split('/')[1].replace(/\.html$/, '');
const app = (
  <StrictMode>
    <App page={route || 'home'} />
  </StrictMode>
);
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
