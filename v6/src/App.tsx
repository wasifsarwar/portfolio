import SiteHeader from './components/SiteHeader';
import { PageLink, PathPrefix } from './PageLink';
import { useEffect } from 'react';
import { ArrowDown, ArrowRight, ArrowUp } from 'lucide-react';
import ContactLinks from './components/ContactLinks';
import About from './components/About';
import Globe from './components/Globe';
import Cache from './components/Cache';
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
              I build distributed systems in <strong>Go and Java</strong>. At Axon, my API processed
              over <strong>600,000 evidence items a month</strong>. Today I work on payments at{' '}
              <strong>JPMorgan Chase</strong>.
            </p>
            <div className="actions">
              <a className="primary" href="#experience">
                Explore my career <ArrowDown size={18} />
              </a>
              <PageLink href="/playground/">
                Side projects <ArrowRight size={17} />
              </PageLink>
            </div>
          </div>
          <Globe />
        </section>
      </div>
      <WorkPreview />
      <Cache />
    </>
  );
}

const projectIDs = new Set([
  'projects',
  'rate-limiter',
  'limiter-demo',
  'dhaka-dash',
  'sprout',
  'bengalis',
  'backend',
  'gocart',
  'mindpulse',
  'hackerprank',
]);
export default function App({ page = 'home', prefix = '' }: { page?: string; prefix?: string }) {
  useEffect(() => {
    function redirectLegacyLink() {
      const id = location.hash.slice(1);
      if (page !== 'home') return;
      if (id === 'about') location.replace(prefix + '/about/');
      if (projectIDs.has(id)) location.replace(prefix + '/playground/#' + id);
    }
    redirectLegacyLink();
    const id = location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    window.addEventListener('hashchange', redirectLegacyLink);
    return () => window.removeEventListener('hashchange', redirectLegacyLink);
  }, [page, prefix]);
  return (
    <PathPrefix.Provider value={prefix}>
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
        <ContactLinks />
        <a href="#home">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
    </PathPrefix.Provider>
  );
}
