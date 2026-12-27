import SiteHeader from './components/SiteHeader';
import { ArrowUp, House } from 'lucide-react';
import ContactLinks from './components/ContactLinks';
import About from './components/About';
import Home from './components/Home';
import { Work } from './components/Work';
import Projects from './components/Projects';

export default function App({ page = 'home' }: { page?: string }) {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader page={page} />
      <main id="main" tabIndex={-1}>
        {page === 'work' ? (
          <Work />
        ) : page === 'playground' ? (
          <Projects />
        ) : page === 'about' ? (
          <About />
        ) : (
          <Home />
        )}
      </main>
      <footer id="contact" tabIndex={-1} className="wrap">
        <ContactLinks invite={page === 'home'} />
        {page === 'home' ? (
          <a href="#main">
            Back to top <ArrowUp size={17} aria-hidden />
          </a>
        ) : (
          <a href="/">
            <House size={17} aria-hidden /> Home
          </a>
        )}
      </footer>
    </>
  );
}
