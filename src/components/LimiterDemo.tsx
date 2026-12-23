import { useState, useEffect } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import './LimiterDemo.css';

export const active = (queue: number[], now: number) => queue.filter((time) => now - time < 10000);

export default function LimiterDemo() {
  const [queue, set] = useState<number[]>([]);
  const [now, tick] = useState(0);
  const [attempt, report] = useState({ count: 0, accepted: false });
  const current = active(queue, now);
  useEffect(() => {
    if (!current.length) return;
    const timer = setInterval(() => tick(performance.now()), 100);
    return () => clearInterval(timer);
  }, [current.length]);
  return (
    <section className="limiter" id="limiter-demo" aria-labelledby="demo-title">
      <h3 id="demo-title">Sliding window</h3>
      <p>This tab accepts up to three requests in any ten-second window.</p>
      <ol className="slots" aria-label="Time until each slot is free">
        {[0, 1, 2].map((i) => {
          const remaining = current[i] === undefined ? 0 : Math.max(0, 10000 - now + current[i]);
          return (
            <li key={i}>
              <span>{remaining ? Math.ceil(remaining / 1000) + 's' : 'Free'}</span>
              <i style={{ transform: 'scaleX(' + remaining / 10000 + ')' }} />
            </li>
          );
        })}
      </ol>
      <div role="status" aria-atomic="true">
        <strong>
          {attempt.count
            ? 'Request ' + attempt.count + (attempt.accepted ? ' accepted' : ' declined')
            : 'Try four quick requests'}
        </strong>
        <p>{3 - current.length} of 3 slots free.</p>
      </div>
      <div className="demo-actions">
        <button
          onClick={() => {
            const time = performance.now();
            const valid = active(queue, time);
            const accepted = valid.length < 3;
            if (accepted) set([...valid, time]);
            tick(time);
            report({ count: attempt.count + 1, accepted });
          }}
        >
          Send request <ArrowRight size={16} />
        </button>
        <button
          onClick={() => {
            set([]);
            report({ count: 0, accepted: false });
          }}
        >
          Reset <RotateCcw size={14} />
        </button>
      </div>
    </section>
  );
}
