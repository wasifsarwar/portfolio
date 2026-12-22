import { useRef, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import './LimiterDemo.css';

function inWindow(queue: number[], now: number) {
  return queue.filter(time => time > now - 10);
}

function send(queue: number[], now: number) {
  const active = inWindow(queue, now);
  return active.length < 3 ? [...active, now] : active;
}

// Replay one user's requests with a manual clock. Declined attempts never enter the queue.
const initial = [0, 2, 4, 5].reduce(send, [] as number[]);
const afterWait = inWindow(initial, 11);
const steps = [
  {
    now: 5, queue: initial, action: 'Advance to 11s',
    result: 'Request declined at 5s', detail: 'The requests at 0s, 2s and 4s took all three slots.',
  },
  {
    now: 11, queue: afterWait, action: 'Retry request',
    result: 'The 0s request expired', detail: 'At 11s, only 2s and 4s still count. One slot is free.',
  },
  {
    now: 11, queue: send(afterWait, 11), action: 'Replay',
    result: 'Retry accepted at 11s', detail: 'The window now holds requests at 2s, 4s and 11s.',
  },
];

function Timeline({ now, queue }: { now: number; queue: number[] }) {
  // The horizontal scale spans -5s to 11s, so the whole window stays visible.
  const position = (time: number) => 28 + (time + 5) * 30;
  return (
    <svg className="timeline" aria-hidden="true" viewBox="0 0 536 176" fill="none">
      <defs>
        <linearGradient id="request-top" x2=".8" y2="1">
          <stop stopColor="#ffbf87" /><stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <g id="request" strokeLinejoin="round">
          <path d="M-23 0v25L0 37V12Z" fill="#ca4813" stroke="#ff8b50" />
          <path d="M23 0v25L0 37V12Z" fill="#86310f" stroke="#ff792e" />
          <path d="M-23 0L0 -12 23 0 0 12Z" fill="url(#request-top)" stroke="#ffbf87" />
          <path d="M-8 -1l6 5 11 -8" stroke="#472206" strokeWidth="3" />
        </g>
      </defs>
      <g className="window" transform={'translate(' + (now - 5) * 30 + ' 0)'}>
        <path d="M28 37H328V132H28Z" fill="currentColor" opacity=".08" />
        <path d="M28 126V37H328V126" stroke="currentColor" strokeDasharray="3 5" />
        <path d="M28 28V16H100M256 16H328V28" stroke="currentColor" />
        <text x="178" y="21" fill="currentColor">10s window</text>
      </g>
      <path d="M8 132H528" stroke="#87888c" />
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={'M' + position(i - 5) + ' 132v7'} stroke="#87888c" />
      ))}
      {[-5, 0, 2, 4, 5, 11].map(time => (
        <text key={time} x={position(time)} y="164" fill="#e5e4e2">{time}</text>
      ))}
      {[0, 2, 4, 11].map(time => (
        <g key={time} transform={'translate(' + position(time) + ' 88)'}>
          <path d="M-22 23L0 12 22 23 0 34Z" stroke="#939597" strokeDasharray="4 4" />
          <use className="request-block" href="#request" opacity={queue.includes(time) ? 1 : 0} />
        </g>
      ))}
      <g transform={'translate(' + position(5) + ' 58)'} opacity={now > 5 ? .55 : 1}>
        <path d="M0 16V74" stroke="#ffaba1" strokeDasharray="3 4" />
        <circle r="14" fill="#421e1b" stroke="#ffaba1" strokeWidth="2" />
        <path d="M-5 -5l10 10M-5 5L5 -5" stroke="#ffaba1" strokeWidth="3" />
      </g>
    </svg>
  );
}

export default function LimiterDemo() {
  const [step, setStep] = useState(0);
  const primary = useRef<HTMLButtonElement>(null);
  const { action, result, detail, now, queue } = steps[step];
  return (
    <section className="limiter" id="limiter-demo" tabIndex={-1} aria-labelledby="demo-title">
      <h4 id="demo-title">Sliding window simulation</h4>
      <p>3 requests per user in 10 seconds.</p>
      <Timeline now={now} queue={queue} />
      <div role="status" aria-atomic="true">
        <strong>{result}</strong>
        <p>{detail}</p>
      </div>
      <div className="demo-actions">
        <button type="button" ref={primary} onClick={() => setStep((step + 1) % steps.length)}>
          {action} {step === 2 ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
        </button>
        {step === 1 && <button type="button" onClick={() => { setStep(0); primary.current?.focus(); }}>Reset</button>}
      </div>
    </section>
  );
}
