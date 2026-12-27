import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import CachePath from './CachePath';
import { useRateLimiter, windowMs } from './useRateLimiter';
import './Beyond.css';

// Fifty 200 ms ticks, with a longer stroke at each full second.
const ticks = (
  <>
    <path d="M2.5 14H500" strokeDasharray="5 5" strokeWidth="17" />
    <path d="M2.5 14H500" strokeDasharray="5 45" strokeWidth="27" />
  </>
);

function SlotMeter({ ms }: { ms: number }) {
  const lit = Math.ceil((ms / windowMs) * 50);
  return (
    <svg className="ticks" aria-hidden="true" viewBox="0 0 500 28" preserveAspectRatio="none">
      <g>{ticks}</g>
      <g className="lit" style={{ clipPath: `inset(0 ${100 - lit * 2}% 0 0)` }}>
        {ticks}
      </g>
    </svg>
  );
}

function rememberPosition() {
  history.replaceState({ ...history.state, beyondY: window.scrollY }, '');
}

function RatePreview() {
  const { remaining, free, attempts, blocked, send, reset } = useRateLimiter();
  const retry = Math.ceil(Math.min(...remaining) / 1000);

  function status() {
    if (!attempts) return 'Each request holds one slot for ten seconds.';
    if (free === remaining.length) return 'All three slots are open again.';
    if (blocked) {
      if (free) return 'A slot is open. Try again.';
      return (
        <>
          Request {attempts} blocked.
          <span className="retryHint"> Wait for the first slot to open.</span>
        </>
      );
    }
    const available = free ? free + (free === 1 ? ' slot open.' : ' slots open.') : 'All slots full.';
    return 'Request ' + attempts + ' accepted. ' + available;
  }

  return (
    <article className="ratePreview" aria-labelledby="rateTitle">
      <h3 id="rateTitle">
        <a href="/playground/#rate-limiter" onClick={rememberPosition}>
          Rate limiter <ArrowUpRight size={19} aria-hidden />
        </a>
      </h3>
      <p>
        A rate limiter protects a service from bursts of traffic.
        <span className="tryHint"> Try sending four requests in a row.</span>
      </p>
      <ol className="slotMeter" aria-label="Time until each slot reopens">
        {remaining.map((ms, i) => (
          <li key={i} className={ms ? 'inUse' : undefined}>
            <span>Slot {i + 1}</span>
            <SlotMeter ms={ms} />
            <span className="slotTime">{ms ? (Math.ceil(ms / 100) / 10).toFixed(1) + 's' : 'Open'}</span>
          </li>
        ))}
      </ol>
      <div className="tryRate">
        <button className="primary" type="button" onClick={send}>
          Send request <ArrowRight size={17} aria-hidden />
        </button>
        <button type="button" onClick={reset} disabled={!attempts}>
          <RotateCcw size={15} aria-hidden /> Reset
        </button>
      </div>
      <div className="rateResult">
        <span role="status" aria-atomic="true">
          {status()}
        </span>
        {blocked && !free && (
          <span aria-hidden="true">
            {' '}
            Try again in {retry} {retry === 1 ? 'second' : 'seconds'}.
          </span>
        )}
      </div>
      <noscript>Only three requests can pass in any ten seconds. Enable JavaScript to try it.</noscript>
    </article>
  );
}

export default function Beyond() {
  return (
    <section className="wrap beyond" id="beyond" aria-labelledby="beyond-title" tabIndex={-1}>
      <div className="beyondHeading">
        <h2 id="beyond-title">Beyond work</h2>
        <p>Two backend experiments you can try and a game set in the city where I grew up.</p>
        <a href="/playground/" onClick={rememberPosition}>
          Explore the Playground <ArrowRight size={17} aria-hidden />
        </a>
      </div>
      <div className="picks">
        <RatePreview />
        <div className="otherPicks">
          <a href="/playground/#cache" onClick={rememberPosition}>
            <div className="cacheThumb">
              <CachePath
                saved={['/projects/garden-thumb.webp']}
                image="/projects/garden-thumb.webp"
                pending={false}
              />
            </div>
            <div>
              <h3>
                Image caching <ArrowUpRight size={19} aria-hidden />
              </h3>
              <p>Request the same image twice and see why it only downloads once.</p>
            </div>
          </a>
          <a href="/playground/#dhaka-dash" onClick={rememberPosition}>
            <img src="/projects/dhaka-run.png" width="384" height="604" alt="" loading="lazy" />
            <div>
              <h3>
                Dhaka Dash <ArrowUpRight size={19} aria-hidden />
              </h3>
              <p>Steer a green auto-rickshaw through traffic and collect cups of cha.</p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
