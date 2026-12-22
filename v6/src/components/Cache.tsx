import { PageLink } from '../PageLink';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw, Server, Laptop, Layers } from 'lucide-react';

const pictures = [
  {
    id: 'dhaka-dash',
    title: 'Dhaka Dash',
    small: 'dhaka-thumb',
    full: 'dhaka-dash',
    alt: 'A green auto-rickshaw in Dhaka',
  },
  {
    id: 'sprout',
    title: 'Sprout',
    small: 'garden-thumb',
    full: 'garden',
    alt: 'A floating garden island',
  },
  {
    id: 'bengalis',
    title: 'Bengalis of Philadelphia',
    small: 'philadelphia-thumb',
    full: 'philadelphia',
    alt: 'Photo prints from the Bengali community',
  },
];

type Entry = { url: string; size: number };
type Result = { index: number; kind: 'hit' | 'miss'; file: Entry };
export default function Cache() {
  const [index, select] = useState(0);
  const [counts, setCounts] = useState({ reads: 0, fetches: 0 });
  const [result, show] = useState<Result | null>(null);
  const [error, fail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cleared, setCleared] = useState(false);
  const entries = useRef(new Map<number, Entry>());
  const pending = useRef<AbortController | null>(null);
  const picture = pictures[index];
  function release() {
    for (const entry of entries.current.values()) URL.revokeObjectURL(entry.url);
    entries.current.clear();
  }
  useEffect(
    () => () => {
      pending.current?.abort();
      release();
    },
    [],
  );
  async function read() {
    if (pending.current) return;
    setCleared(false);
    fail(false);
    const cached = entries.current.get(index);
    if (cached) {
      show({ kind: 'hit', file: cached, index });
      setCounts((c) => ({ ...c, reads: c.reads + 1 }));
      return;
    }
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    try {
      const response = await fetch('/projects/' + picture.full + '.webp', {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/'))
        throw Error('Missing image');
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      const file = { url: URL.createObjectURL(blob), size: blob.size };
      entries.current.set(index, file);
      show({ index, file, kind: 'miss' });
      setCounts((c) => ({ reads: c.reads + 1, fetches: c.fetches + 1 }));
    } catch {
      if (!controller.signal.aborted) fail(true);
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const visible = result?.index === index ? result : null;
  const status = busy
    ? 'Fetching the full image…'
    : error
      ? 'Image unavailable. Try loading it again.'
      : cleared
        ? 'Cache cleared. The next request will fetch a fresh copy.'
        : visible
          ? (visible.kind === 'hit' ? 'Cache hit. Reused ' : 'Cache miss. Fetched ') +
            visible.file.size.toLocaleString('en-US') +
            ' bytes' +
            (visible.kind === 'hit' ? ' from memory.' : ' from this site.')
          : entries.current.has(index)
            ? 'A copy is in memory. Request it again to reuse it.'
            : 'Only the thumbnail is loaded. Try the full image.';
  return (
    <section id="cache" className="wrap lab" aria-labelledby="cache-title">
      <div className="lesson">
        <h2 id="cache-title">What does a cache save?</h2>
        <p>
          Request the same artwork twice. The first request fetches the full image from this site. The
          second reads the copy in this tab’s memory.
        </p>
        <div
          className="route"
          aria-hidden="true"
          data-path={visible?.kind}
          key={counts.reads + '-' + index}
        >
          <div>
            <Laptop />
            Browser
          </div>
          <i />
          <div>
            <Layers />
            Cache
          </div>
          <i />
          <div>
            <Server />
            Site
          </div>
        </div>
        <div className="reader">
          <button className="primary" onClick={read} disabled={busy}>
            {busy ? 'Loading…' : visible ? 'Request again' : 'Load full image'} <ArrowRight size={17} />
          </button>
          <button
            aria-disabled={busy || !entries.current.size}
            onClick={() => {
              if (busy || !entries.current.size) return;
              release();
              show(null);
              setCleared(true);
              fail(false);
            }}
          >
            <RotateCcw size={15} /> Clear cache
          </button>
        </div>
        <div role="status" aria-atomic="true">
          <p>{status}</p>
          <p>
            <span>
              {counts.reads} successful {counts.reads === 1 ? 'request' : 'requests'}
            </span>{' '}
            ·{' '}
            <span>
              {counts.fetches} site {counts.fetches === 1 ? 'fetch' : 'fetches'}
            </span>{' '}
            ·{' '}
            <span>
              {counts.reads - counts.fetches} cache{' '}
              {counts.reads - counts.fetches === 1 ? 'hit' : 'hits'}
            </span>
          </p>
        </div>
        <noscript>Enable JavaScript to load and cache the images.</noscript>
      </div>
      <div className="artwork">
        <PageLink className="art" data-loaded={!!visible} href={'/playground/#' + picture.id}>
          <div className="print">
            <img
              src={visible?.file.url || '/projects/' + picture.small + '.webp'}
              alt={picture.alt}
              width="1200"
              height="630"
            />
          </div>
          <span>
            {picture.title} <ArrowUpRight size={18} />
          </span>
        </PageLink>
        <div className="picker" role="group" aria-label="Choose project artwork">
          {pictures.map((item, i) => (
            <button
              key={item.id}
              aria-pressed={i === index}
              aria-label={item.title}
              disabled={busy}
              onClick={() => {
                if (index !== i) {
                  select(i);
                  show(null);
                  fail(false);
                  setCleared(false);
                }
              }}
            >
              <img src={'/projects/' + item.small + '.webp'} width="68" height="36" alt="" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
