import SiteHeader from './components/SiteHeader';
import { useEffect } from 'react';
import { ArrowDown, ArrowUp, House } from 'lucide-react';
import ContactLinks from './components/ContactLinks';
import About from './components/About';
import Globe from './components/Globe';
import Beyond from './components/Beyond';
import { Work, WorkPreview } from './components/Work';
import Projects from './components/Projects';
import './App.css';

function Home() {
  return (
    <>
      <div className="sky">
        <section className="wrap opening" aria-labelledby="name">
          <div className="intro">
            <h1 id="name">
              Wasif Siddique<span>.</span>
            </h1>
            <p className="role">Backend Engineer</p>
            <p className="bio">
              I build distributed systems in <strong>Java and Go</strong>. At{' '}
              <strong>JPMorgan Chase</strong>, I work on card pricing and financial calculations.
              Our allocation system supports <strong>1M+ daily payments</strong>.
            </p>
            <div className="actions">
              <a className="primary" href="#experience">
                Explore my career <ArrowDown size={18} />
              </a>
              <a href="#beyond">
                Side projects <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <Globe />
        </section>
      </div>
      <WorkPreview />
      <Beyond />
    </>
  );
}

const projectIDs = new Set([
  'cache',
  'projects',
  'rate-limiter',
  'limiter-demo',
  'dhaka-dash',
  'sprout',
  'bengalis',
  'backend',
  'gocart',
  'mindpulse',
]);
export default function App({ page = 'home' }: { page?: string }) {
  useEffect(() => {
    function redirectLegacyLink() {
      const id = location.hash.slice(1);
      if (page !== 'home') return;
      if (id === 'about') location.replace('/about/');
      if (projectIDs.has(id)) location.replace('/playground/#' + id);
    }
    redirectLegacyLink();
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    window.addEventListener('hashchange', redirectLegacyLink);
    return () => window.removeEventListener('hashchange', redirectLegacyLink);
  }, [page]);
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
