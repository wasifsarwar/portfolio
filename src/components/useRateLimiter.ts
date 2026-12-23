import { useEffect, useState } from 'react';

export const windowMs = 10_000;
const empty = { opensAt: [0, 0, 0], now: 0, attempts: 0, blocked: false };

// Both demos use the same rule. Each keeps its own clock and request history.
export function useRateLimiter() {
  const [state, setState] = useState(empty);
  const remaining = state.opensAt.map((time) => Math.max(0, time - state.now));
  const free = remaining.filter((ms) => ms === 0).length;
  const running = free < remaining.length;

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      const now = performance.now();
      setState((previous) => ({ ...previous, now }));
    }, 100);
    return () => window.clearInterval(timer);
  }, [running]);

  function send() {
    // Check the actual click time, even between ticks or after a backgrounded tab.
    const now = performance.now();
    setState(({ opensAt, attempts }) => {
      const slot = opensAt.findIndex((time) => time <= now);
      const blocked = slot === -1;
      const next = blocked ? opensAt : opensAt.map((time, i) => (i === slot ? now + windowMs : time));
      return { opensAt: next, now, attempts: attempts + 1, blocked };
    });
  }

  return {
    remaining,
    free,
    attempts: state.attempts,
    blocked: state.blocked,
    send,
    reset: () => setState(empty),
  };
}
