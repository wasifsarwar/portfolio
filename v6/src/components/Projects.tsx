import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Github, ChevronDown } from 'lucide-react';
import { github } from '../profile';
import LimiterDemo from './LimiterDemo';
import './Projects.css';

const pages = 'https://wasifsarwar.github.io/';

const builds = [
  {
    id: 'dhaka-dash',
    title: 'Dhaka Dash',
    repo: 'dhaka-dash',
    image: 'dhaka-dash',
    alt: 'A green auto-rickshaw weaving through Dhaka traffic',
    summary:
      'Steer an auto-rickshaw through Dhaka and collect cups of cha. The game checks when traffic will reach you so there’s time to switch lanes, even during a boost.',
    action: 'Play Dhaka Dash',
  },
  {
    id: 'sprout',
    title: 'Sprout Idle Garden',
    repo: 'Idle-Garden',
    image: 'garden',
    alt: 'A gardener, a tiny house and a single daisy on an isometric island',
    summary:
      'Move a flowerpot and you can change a gardener’s route. In this Godot game, gardeners follow sidewalks and bridges to the closest bloom they can reach.',
    action: 'Play Sprout',
  },
  {
    id: 'bengalis',
    title: 'Bengalis of Philadelphia',
    repo: 'bengalisofphiladelphia',
    image: 'philadelphia',
    alt: 'Community photos laid out like prints in a family album',
    summary:
      'A calendar and photo archive for Philadelphia’s Bengali community. I paired snapshots from local gatherings with stitch patterns inspired by nakshi kantha, a Bengali quilting tradition.',
    action: 'Visit site',
    actionLabel: 'Visit site for Bengalis of Philadelphia',
  },
];

const java = github + '/RateLimiter/blob/main/src/main/java/com/';

function CodeLink({ repo, title }: { repo: string; title: string }) {
  return (
    <a href={github + '/' + repo} aria-label={'View code for ' + title}>
      <Github size={16} /> View code
    </a>
  );
}

function CheckInVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    const showPoster = () => {
      video.poster = '/projects/mindpulse.webp';
    };
    if (!window.IntersectionObserver) return showPoster();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          showPoster();
          observer.disconnect();
        }
      },
      { rootMargin: '400px' },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      controls
      playsInline
      preload="none"
      width="1008"
      height="868"
      aria-label="MindPulse sample check-in"
      src="/projects/mindpulse.mp4"
    >
      <track default kind="captions" srcLang="en" label="English" src="/projects/mindpulse.vtt" />
    </video>
  );
}

export default function Projects() {
  return (
    <section id="projects" tabIndex={-1} className="wrap section" aria-labelledby="work">
      <div className="projects-heading">
        <h1 id="work">Playground</h1>
        <a href="#backend">
          More backend work <ArrowDown size={16} />
        </a>
      </div>

      <article id="rate-limiter" className="feature" tabIndex={-1} aria-labelledby="limiter-title">
        <div className="feature-intro">
          <h2 id="limiter-title">Rate Limiter</h2>
          <p className="question">When can you retry a request?</p>
        </div>
        <LimiterDemo />
        <div className="implementation">
          <p>
            I built a sliding window rate limiter in Java. Try its rule here in your browser. Each
            accepted click occupies a slot for ten seconds. A declined click doesn’t extend the wait.
          </p>
          <p>
            My first version stored each user’s timestamps in a HashMap that kept growing. The concurrent
            version locks each user’s queue separately so other users can keep sending requests. Caffeine
            clears queues after 10 minutes of inactivity.
          </p>
          <div className="project-actions">
            <CodeLink repo="RateLimiter" title="Rate Limiter" />
            <a href={java + 'ratelimitersingleinstance/RateLimiterSingleInstance.java'}>
              Original Java <ArrowUpRight size={16} />
            </a>
            <a href={java + 'ratelimiter/RateLimiter.java'}>
              Concurrent Java <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </article>

      <div className="gallery">
        {builds.map(({ id, title, repo, image, alt, summary, action, actionLabel }) => (
          <article key={id} id={id} tabIndex={-1} aria-labelledby={id + '-title'}>
            <img src={'/projects/' + image + '.webp'} alt={alt} loading="lazy" />
            <h3 id={id + '-title'}>{title}</h3>
            <p>{summary}</p>
            <div className="project-actions">
              <a className="launch" href={pages + repo + '/'} aria-label={actionLabel}>
                {action} <ArrowUpRight size={16} />
              </a>
              <CodeLink repo={repo} title={title} />
            </div>
          </article>
        ))}
      </div>

      <div className="projects-heading backend-heading" id="backend" tabIndex={-1}>
        <h2>More backend work</h2>
        <a href={github + '?tab=repositories'}>
          All repositories <ArrowUpRight size={16} />
        </a>
      </div>
      <article id="gocart" className="case-study" tabIndex={-1} aria-labelledby="gocart-title">
        <img
          src="/projects/gocart.webp"
          alt="GoCart lists AirPods Pro for $249.99 among 50 catalog results."
          loading="lazy"
          width="1180"
          height="640"
        />
        <div>
          <h3 id="gocart-title">GoCart</h3>
          <p>
            How does a product get from PostgreSQL to a shopper’s screen? My Go API returns the catalog
            in one request. The React storefront sorts the results and lets you filter by price.
          </p>
          <div className="project-actions">
            <a href="https://gocartshopping.netlify.app/products" aria-label="Browse catalog on GoCart">
              Browse catalog <ArrowUpRight size={16} />
            </a>
            <a href={pages + 'gocart/'} aria-label="API docs for GoCart">
              API docs <ArrowUpRight size={16} />
            </a>
            <CodeLink repo="gocart" title="GoCart" />
          </div>
          <details>
            <summary>
              Inspect the API response <ChevronDown size={17} />
            </summary>
            <p>Captured from the catalog. Selected fields from one of 50 products.</p>
            <pre>
              <code>{`GET /products
200 OK

[
  {
    "name": "AirPods Pro (2nd gen)",
    "category": "Audio",
    "price": 249.99
  }
]`}</code>
            </pre>
          </details>
        </div>
      </article>
      <article id="mindpulse" className="case-study" tabIndex={-1} aria-labelledby="mindpulse-title">
        <CheckInVideo />
        <div>
          <h3 id="mindpulse-title">MindPulse</h3>
          <p>
            How can a check-in reflect what someone actually wrote? I built a prototype that retrieves
            similar examples from counseling conversations and gives them to Claude as context for its
            response.
          </p>
          <div className="project-actions">
            <a href={github + '/MindPulse#product-demo'} aria-label="All three scenarios for MindPulse">
              All three scenarios <ArrowUpRight size={16} />
            </a>
            <CodeLink repo="MindPulse" title="MindPulse" />
          </div>
          <details>
            <summary>
              Read the demo transcript <ChevronDown size={17} />
            </summary>
            <p>
              In this 18-second recording, the sample entry shows medication taken, mood and activity at
              10 out of 10 and sleep at 9 out of 10. The user writes “I’ve been feeling great.” The
              prototype displays a low-risk result and suggests keeping up the routine.
            </p>
          </details>
        </div>
      </article>
      <article
        className="backend-project"
        id="hackerprank"
        tabIndex={-1}
        aria-labelledby="hackerprank-title"
      >
        <h3 id="hackerprank-title">HackerPrank</h3>
        <p>
          I built a coding practice app with Spring Boot and PostgreSQL. When a submission fails, the
          tutor can compare the sample output with yours without revealing hidden test cases.
        </p>
        <div className="project-actions">
          <CodeLink repo="hackerprank" title="HackerPrank" />
        </div>
      </article>
    </section>
  );
}
