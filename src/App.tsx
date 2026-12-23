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
              I’ve spent over five years building distributed systems in <strong>Java and Go</strong>.
              At <strong>JPMorgan Chase</strong>, I work on card pricing and the software that
              allocates <strong>1M+ credit card payments a day</strong>.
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

function positionOnArrival(page: string) {
  const { hash } = location;
  if (!hash && history.state?.beyondY == null) return;
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  const returning = navigation?.type === 'back_forward';
  const savedY = returning && page === 'home' ? history.state?.beyondY : undefined;
  const target = !returning && hash ? document.getElementById(hash.slice(1)) : null;
  target?.scrollIntoView({ behavior: 'instant' });

  // Font swaps can move a project. WebKit can also reapply #beyond after restoring Back.
  if (typeof savedY !== 'number' && !(target && page === 'playground')) return;
  const controller = new AbortController();
  const { signal } = controller;
  const cancel = () => controller.abort();
  for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'pagehide']) {
    window.addEventListener(event, cancel, { signal, passive: true });
  }
  async function settle() {
    await document.fonts.ready;
    requestAnimationFrame(() => {
      if (signal.aborted || location.hash !== hash) return;
      if (target) {
        target.scrollIntoView({ behavior: 'instant' });
      } else {
        window.scrollTo({ top: savedY, behavior: 'instant' });
        // Don't reuse this position if the next trip starts elsewhere on Home.
        const { beyondY, ...rest } = history.state;
        history.replaceState(rest, '');
      }
      cancel();
    });
  }
  if (document.readyState === 'complete') settle();
  else window.addEventListener('pageshow', settle, { signal, once: true });
  return cancel;
}

export default function App({ page = 'home' }: { page?: string }) {
  useEffect(() => {
    function redirectLegacyLink() {
      const id = location.hash.slice(1);
      if (page !== 'home') return;
      if (id === 'about') location.replace('/about/');
      if (projectIDs.has(id)) location.replace('/playground/#' + id);
    }
    redirectLegacyLink();
    const cancelPositioning = positionOnArrival(page);
    window.addEventListener('hashchange', redirectLegacyLink);
    return () => {
      cancelPositioning?.();
      window.removeEventListener('hashchange', redirectLegacyLink);
    };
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
