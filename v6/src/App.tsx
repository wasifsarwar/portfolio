import { PathPrefix, PageLink } from './PageLink';
import { useEffect } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { email, github, linkedin, resume } from './profile';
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
              I build distributed systems in <strong>Go and Java</strong>. I work on payments at{' '}
              <strong>JPMorgan Chase</strong>. At Axon, I built an API that processed over{' '}
              <strong>600,000 evidence items a month</strong>.
            </p>
            <div className="actions">
              <PageLink className="primary" href="/work/">
                View my work <ArrowRight size={18} />
              </PageLink>
              <a href="#cache">
                Try the cache <ArrowDown size={17} />
              </a>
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
      <header id="home">
        <div className="wrap bar">
          <PageLink href="/" className="brand" aria-label="WS. Wasif Siddique home">
            WS<span>.</span>
          </PageLink>
          <nav aria-label="Primary">
            <PageLink href="/work/" aria-current={page === 'work' ? 'page' : undefined}>
              Work
            </PageLink>
            <PageLink href="/playground/" aria-current={page === 'playground' ? 'page' : undefined}>
              Playground
            </PageLink>
            <PageLink href="/about/" aria-current={page === 'about' ? 'page' : undefined}>
              About
            </PageLink>
            <a className="wide" href="#contact">
              Contact
            </a>
            <a className="cv" href={resume} target="_blank" rel="noreferrer">
              Résumé <ArrowUpRight size={16} />
            </a>
          </nav>
        </div>
      </header>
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
      <footer id="contact" className="wrap">
        <a href={'mailto:' + email}>
          <Mail size={17} />
          {email}
        </a>
        <a href={github}>
          <Github size={17} />
          GitHub
        </a>
        <a href={linkedin}>
          <Linkedin size={17} />
          LinkedIn
        </a>
        <a href="#home">
          Back to top <ArrowUp size={17} />
        </a>
      </footer>
    </PathPrefix.Provider>
  );
}
