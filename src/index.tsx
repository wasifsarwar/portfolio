/// <reference types="vite/client" />
import '@fontsource-variable/newsreader';
import '@fontsource-variable/sora';
import '@fontsource/jetbrains-mono/latin-400.css';
import './index.css';
import './components/SiteHeader.css';
import './components/About.css';
import './App.css';
import { setupNavigation } from './navigation';

const route = location.pathname.split('/')[1].replace(/\.html$/, '');
const page = !route || route === 'index' ? 'home' : route;

if (import.meta.env.DEV) {
  // In development Vite serves an empty shell. Production has complete HTML.
  const [{ createRoot }, { flushSync }, { createElement, StrictMode }, { default: App }] =
    await Promise.all([import('react-dom/client'), import('react-dom'), import('react'), import('./App')]);
  const root = createRoot(document.getElementById('root')!);
  flushSync(() => root.render(createElement(StrictMode, null, createElement(App, { page }))));
}

setupNavigation(page);
