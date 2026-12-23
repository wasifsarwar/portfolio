import { ArrowRight, RotateCcw } from 'lucide-react';
import { useRateLimiter, windowMs } from './useRateLimiter';
import './LimiterDemo.css';

export default function LimiterDemo() {
  const { remaining, free, attempts, blocked, send, reset } = useRateLimiter();
  return (
    <section className="limiter" id="limiter-demo" aria-labelledby="demo-title">
      <h3 id="demo-title">Sliding window</h3>
      <p>This tab accepts up to three requests in any ten-second window.</p>
      <ol className="slots" aria-label="Time until each slot is free">
        {remaining.map((ms, i) => (
          <li key={i}>
            <span>{ms ? Math.ceil(ms / 1000) + 's' : 'Free'}</span>
            <i style={{ transform: 'scaleX(' + ms / windowMs + ')' }} />
          </li>
        ))}
      </ol>
      <div role="status" aria-atomic="true">
        <strong>
          {attempts
            ? 'Request ' + attempts + (blocked ? ' declined' : ' accepted')
            : 'Try four quick requests'}
        </strong>
        <p>
          {free} of {remaining.length} slots free.
        </p>
      </div>
      <div className="demo-actions">
        <button type="button" onClick={send}>
          Send request <ArrowRight size={16} />
        </button>
        <button type="button" onClick={reset}>
          Reset <RotateCcw size={14} />
        </button>
      </div>
    </section>
  );
}
