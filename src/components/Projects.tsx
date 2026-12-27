import { useEffect, useRef } from 'react';
import { ArrowDown, ArrowUpRight, Github, ChevronDown } from 'lucide-react';
import { github } from '../profile';
import Cache from './Cache';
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
      'Dodge traffic in a green auto-rickshaw and collect cups of cha. Try a speed boost and watch how much time you have to switch lanes.',
    action: 'Play Dhaka Dash',
  },
  {
    id: 'sprout',
    title: 'Sprout Idle Garden',
    repo: 'Idle-Garden',
    image: 'garden',
    alt: 'A gardener, a tiny house and a single daisy on an isometric island',
    summary:
      'Move a flowerpot and see if the gardener changes course. In this Godot game, each gardener looks for the nearest flower they can reach by sidewalk or bridge.',
    action: 'Play Sprout',
  },
  {
    id: 'bengalis',
    title: 'Bengalis of Philadelphia',
    repo: 'bengalisofphiladelphia',
    image: 'philadelphia',
    alt: 'Community photos laid out like prints in a family album',
    summary:
      'I created a calendar and photo archive for Philadelphia’s Bengali community. Find the next gathering or browse photos from past events.',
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
        <nav aria-label="Playground sections">
          <a href="#rate-limiter">Rate limiter <ArrowDown size={16} /></a>
          <a href="#cache">Image caching <ArrowDown size={16} /></a>
          <a href="#backend">Backend projects <ArrowDown size={16} /></a>
          <a href="#games">Games &amp; more <ArrowDown size={16} /></a>
        </nav>
      </div>

      <article id="rate-limiter" className="feature" tabIndex={-1} aria-labelledby="limiter-title">
        <div className="feature-intro">
          <h2 id="limiter-title">Rate Limiter</h2>
          <p className="question">When can you retry a request?</p>
        </div>
        <LimiterDemo />
        <div className="implementation">
          <p>
            Each accepted request holds a slot for ten seconds. A declined request adds no extra wait.
            Try again as soon as the first slot opens.
          </p>
          <p>
            This demo runs in your browser. My first Java implementation kept every user’s queue in a
            growing map. In the second, I gave each queue its own lock so different users could send
            requests concurrently. Caffeine expires idle queues after ten minutes.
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

      <Cache />
      <div className="projects-heading backend-heading" id="backend" tabIndex={-1}>
        <h2>More backend projects</h2>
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
            My Go API returns the whole catalog from PostgreSQL in one request. React filters it
            locally, so changing the price range skips another API call. As the catalog grows, so does
            the initial download.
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
              See a saved API response <ChevronDown size={17} />
            </summary>
            <p>Selected fields from one product in a saved 50-product response.</p>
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
            Watch a recorded check-in. The prototype retrieves similar counseling examples and sends
            them to Claude as context for a response.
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

      <div className="projects-heading backend-heading" id="games" tabIndex={-1}>
        <h2>Games and community</h2>
      </div>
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
    </section>
  );
}
