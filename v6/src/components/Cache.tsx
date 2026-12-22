import { PageLink } from '../PageLink';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw, ChevronDown } from 'lucide-react';
import CachePath from './CachePath';
import './Cache.css';

const pictures = [
  {
    id: 'dhaka-dash',
    title: 'Dhaka Dash',
    small: 'dhaka-thumb',
    full: 'dhaka-dash',
  },
  {
    id: 'sprout',
    title: 'Sprout',
    small: 'garden-thumb',
    full: 'garden',
  },
  {
    id: 'bengalis',
    title: 'Bengalis of Philadelphia',
    small: 'philadelphia-thumb',
    full: 'philadelphia',
  },
];

function formatSize(bytes: number) {
  if (bytes < 1000) return bytes + (bytes === 1 ? ' byte' : ' bytes');
  return (bytes / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '\u00a0KB';
}

type Entry = { url: string; size: number };
type Result = { index: number; kind: 'hit' | 'miss'; file: Entry };
export default function Cache() {
  const [index, select] = useState(0);
  const [counts, setCounts] = useState({ reads: 0, fetches: 0, saved: 0 });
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
      setCounts((c) => ({ ...c, reads: c.reads + 1, saved: c.saved + cached.size }));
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
      setCounts((c) => ({ ...c, reads: c.reads + 1, fetches: c.fetches + 1 }));
    } catch {
      if (!controller.signal.aborted) fail(true);
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  const visible = result?.index === index ? result : null;
  const cached = entries.current.get(index);
  // Show the selected copy at the front of the folder, including when revisiting a project.
  const saved = [...entries.current.values()]
    .filter((entry) => entry !== cached)
    .map((entry) => entry.url);
  if (cached) saved.push(cached.url);
  const action = busy
    ? 'Fetching…'
    : error
      ? 'Try again'
      : cached
        ? 'Request again'
        : 'Request image';

  function outcome() {
    if (busy) return 'Fetching the image from this site…';
    if (error) return 'The image didn’t load. Try again or choose another project.';
    if (cleared) return 'Cache cleared. The next request will need a new download.';
    if (visible?.kind === 'hit')
      return 'Cache hit. This tab reused its copy and skipped the server.';
    if (visible)
      return `Cache miss. Downloaded ${formatSize(visible.file.size)}. Request it again to use the saved copy.`;
    if (cached) return 'This image is still in memory. Request it again to reuse your copy.';
    return 'Request an image twice. Watch what happens at the server.';
  }

  return (
    <section id="cache" tabIndex={-1} className="wrap lab" aria-labelledby="cache-title">
      <div className="lesson">
        <h2 id="cache-title">Two requests, one download.</h2>
        <p>
          At <strong>JPMorgan Chase</strong>, I used caching to reduce repeated API calls. A cache
          saves an answer so the next request can skip a trip to the server.
        </p>
        <p>Try it with artwork from my side projects.</p>
      </div>

      <div className="samples">
        <div className="picker" role="group" aria-label="Choose project artwork">
          {pictures.map((item, i) => (
            <button
              key={item.id}
              aria-pressed={i === index}
              aria-label={item.title}
              disabled={busy}
              onClick={() => {
                if (index === i) return;
                select(i);
                show(null);
                fail(false);
                setCleared(false);
              }}
            >
              <img src={'/projects/' + item.small + '.webp'} width="76" height="40" alt="" />
            </button>
          ))}
        </div>
        <PageLink href={'/playground/#' + picture.id}>
          {picture.title} <ArrowUpRight size={16} />
        </PageLink>
      </div>

      <div className="reader">
        <button className="primary" onClick={read} aria-disabled={busy}>
          {action} <ArrowRight size={17} />
        </button>
        <button
          aria-disabled={busy || !saved.length}
          onClick={() => {
            if (busy || !saved.length) return;
            release();
            show(null);
            setCleared(true);
            fail(false);
          }}
        >
          <RotateCcw size={15} /> Clear cache
        </button>
      </div>

      <div className="cacheDemo">
        <CachePath
          key={counts.reads + '-' + index}
          path={visible?.kind}
          image={visible?.file.url}
          saved={saved}
          pending={busy}
        />

        <div className="cacheResult" role="status" aria-atomic="true">
          <p>{outcome()}</p>
          <p className="totals">
            <span>
              {counts.reads} {counts.reads === 1 ? 'request' : 'requests'}
            </span>{' '}
            <span>
              {counts.fetches} {counts.fetches === 1 ? 'download' : 'downloads'}
            </span>{' '}
            <strong>{formatSize(counts.saved)} saved</strong>
          </p>
        </div>
      </div>

      <noscript>
        The first request downloads the image. The second uses the copy in this tab. Enable
        JavaScript to try it.
      </noscript>
      <details className="tradeoff">
        <summary>
          What if the image changes? <ChevronDown size={17} />
        </summary>
        <p>
          You’d see the old copy until you clear the cache or reload the page. To keep results
          fresh, a service can give each copy an expiration time or remove it when the original
          changes.
        </p>
        <p>
          I count the size of each image this tab reuses. That’s the data you save by skipping a
          download. Clearing the cache removes the images and keeps your totals.
        </p>
      </details>
    </section>
  );
}
