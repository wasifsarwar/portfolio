import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import land from '../land.json';

const places = [
  {
    name: 'Dhaka',
    lat: 23.81,
    lon: 90.41,
    story: 'I was born and raised in Dhaka. Bengali music, paintings, and TV shows still make me feel close to home, even from thousands of miles away.',
    link: 'My game, Dhaka Dash',
    href: '/playground/#dhaka-dash',
  },
  {
    name: 'Seattle',
    lat: 47.606,
    lon: -122.332,
    story: 'My family and I immigrated here from Dhaka. I love Seattle’s coffee, the outdoors, and the tech scene. Building websites in a class at UW got me hooked on coding. My Nordstrom internship convinced me to make it my career.',
    link: 'My internships at Nordstrom',
    href: '/work/#nordstrom',
  },
  {
    name: 'Philadelphia',
    lat: 39.953,
    lon: -75.165,
    story: 'JPMorgan Chase brought me to Philly. I love solving hard problems with my team. It’s easy to strike up a conversation here, and the friends I’ve made are why I call this city home.',
    link: 'Bengalis of Philadelphia',
    href: '/playground/#bengalis',
  },
];

const rad = Math.PI / 180;
const tilt = 26 * rad;
const R = 209;
const tau = 2 * Math.PI;
function point(lat: number, lon: number) {
  const c = Math.cos(lat * rad);
  return [c * Math.sin(lon * rad), Math.sin(lat * rad), c * Math.cos(lon * rad)];
}
// Equal spacing along parallels, with closely spaced pixels toward the limb.
const dots = land.flatMap((spans, i) => {
  const lat = i - 89.5;
  const step = 1.23 / Math.cos(lat * rad);
  const row: number[][] = [];
  for (let j = 0; j < spans.length; j += 2) {
    for (let x = Math.ceil(spans[j] / 10 / step) * step; x < spans[j + 1] / 10; x += step)
      row.push(point(lat, x));
  }
  return row;
});
const guides = [
  ...Array.from({ length: 11 }, (_, i) =>
    Array.from({ length: 181 }, (_, j) => point(i * 15 - 75, j * 2)),
  ),
  ...Array.from({ length: 24 }, (_, i) =>
    Array.from({ length: 91 }, (_, j) => point(j * 2 - 90, i * 15)),
  ),
];

export function drawGlobe(ctx: CanvasRenderingContext2D, lon: number, selected: number, progress: number) {
  const s = Math.sin(lon * rad),
    c = Math.cos(lon * rad),
    a = Math.sin(tilt),
    b = Math.cos(tilt);
  function project([x, y, z]: number[]) {
    const depth = x * s + z * c;
    return [(x * c - z * s) * R, (depth * a - y * b) * R, depth * b + y * a];
  }
  function ring(x: number, y: number, r: number) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
  }
  ctx.clearRect(-320, -270, 640, 540);
  ctx.save();
  ctx.rotate(-0.31);
  // The orbit is a decorative registration line, independent of the place markers.
  const orbit = (from: number, to: number) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, 302, 90, 0, from, to);
    ctx.strokeStyle = 'rgba(233,140,82,.64)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  };
  orbit(Math.PI, tau);
  ctx.restore();
  for (let i = 0; i < 180; i++) {
    const t = (i * tau) / 180;
    const l = i % 15 === 0 ? 10 : i % 5 === 0 ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(230 * Math.cos(t), 230 * Math.sin(t));
    ctx.lineTo((230 + l) * Math.cos(t), (230 + l) * Math.sin(t));
    ctx.strokeStyle = i % 15 === 0 ? '#be845d' : '#48494a';
    ctx.lineWidth = 0.95;
    ctx.stroke();
  }
  ring(0, 0, R);
  const ocean = ctx.createRadialGradient(-60, -95, 8, 0, 0, R);
  ocean.addColorStop(0, '#32302c');
  ocean.addColorStop(0.62, '#181b1f');
  ocean.addColorStop(0.955, '#10151a');
  ocean.addColorStop(1, '#262529');
  ctx.fillStyle = ocean;
  ctx.fill();
  const rim = ctx.createLinearGradient(-135, -180, 50, 180);
  rim.addColorStop(0, '#ffbc7f');
  rim.addColorStop(0.55, '#785340');
  rim.addColorStop(1, '#414245');
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = rim;
  ctx.stroke();
  ctx.beginPath();
  for (const path of guides) {
    let visible = false;
    for (const p of path) {
      const [x, y, z] = project(p);
      if (z > 0) {
        if (visible) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      visible = z > 0;
    }
  }
  ctx.strokeStyle = 'rgba(203,184,166,.19)';
  ctx.lineWidth = 0.65;
  ctx.stroke();
  const ink = ctx.createLinearGradient(-80, -180, 100, 190);
  ink.addColorStop(0, '#ffca90');
  ink.addColorStop(0.39, '#ff8842');
  ink.addColorStop(0.76, '#c65f2b');
  ink.addColorStop(1, '#6d3a28');
  ctx.fillStyle = ink;
  ctx.beginPath();
  for (const p of dots) {
    const [x, y, z] = project(p);
    if (z < 0.02) continue;
    const size = 0.58 + z * 0.87;
    ctx.moveTo(x + size, y);
    ctx.arc(x, y, size, 0, tau);
  }
  ctx.fill();
  ctx.save();
  ctx.rotate(-0.31);
  orbit(0, Math.PI);
  ctx.setLineDash([2, 7]);
  ctx.beginPath();
  ctx.ellipse(0, 0, 283, 82, 0, 0, Math.PI);
  ctx.strokeStyle = '#c49671';
  ctx.stroke();
  ctx.restore();
  places.forEach(({ lat, lon: lng, name }, i) => {
    const [x, y, z] = project(point(lat, lng));
    if (z < 0.1) return;
    ring(x, y, 5);
    ctx.fillStyle = '#fff6e8';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#462815';
    ctx.stroke();
    if (selected !== i) return;
    ring(x, y, 11);
    ctx.strokeStyle = '#fff4db';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    if (progress < 1) {
      ring(x, y, 12 + 24 * progress);
      ctx.strokeStyle = 'rgba(255,193,139,' + (1 - progress) + ')';
      ctx.stroke();
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, (progress - 0.5) * 2);
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 8);
    ctx.lineTo(x + 44, y - 44);
    ctx.lineTo(x + 66, y - 44);
    ctx.strokeStyle = '#fff3db';
    ctx.stroke();
    // Projection coordinates scale with the globe. Keep city labels readable on phones.
    const size = Math.min(28, Math.max(15, (13 * 640) / ctx.canvas.clientWidth));
    ctx.font = `500 ${size}px 'Sora Variable', sans-serif`;
    ctx.textBaseline = 'middle';
    const width = ctx.measureText(name).width + 22;
    const left = Math.min(x + 65, 314 - width);
    ctx.fillStyle = '#101112';
    ctx.beginPath();
    ctx.roundRect(left, y - 44 - size, width, size * 2, 6);
    ctx.fill();
    ctx.fillStyle = '#fcf6e9';
    ctx.fillText(name, left + 11, y - 44);
    ctx.restore();
  });
}

export default function Globe() {
  const [selected, setSelected] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const angle = useRef(places[0].lon - 40);
  const startX = useRef<number | null>(null);
  const change = (step: number) => setSelected((i) => (i + step + places.length) % places.length);
  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const from = angle.current;
    const distance = ((((places[selected].lon + 12 - from + 540) % 360) + 360) % 360) - 180;
    const begin = performance.now();
    let frame = 0,
      disposed = false;
    function render(now: number) {
      if (disposed || !ctx) return;
      const t = media.matches ? 1 : Math.min(1, Math.max(0, (now - begin) / 1150));
      angle.current = from + distance * (1 - (1 - t) ** 4);
      drawGlobe(ctx, angle.current, selected, t);
      if (t < 1) frame = requestAnimationFrame(render);
    }
    function resize() {
      if (disposed || !ctx) return;
      cancelAnimationFrame(frame);
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(1, Math.round(el.clientWidth * ratio));
      const height = Math.round((width * 540) / 640);
      if (el.width !== width || el.height !== height) {
        el.width = width;
        el.height = height;
      }
      const scale = el.width / 640;
      ctx.setTransform(scale, 0, 0, scale, el.width / 2, el.height / 2);
      render(performance.now());
    }
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(resize);
    });
    observer.observe(el);
    media.addEventListener('change', resize);
    document.fonts.ready.then(resize);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener('change', resize);
    };
  }, [selected]);
  return (
    <figure className="planet" aria-label="Three cities I’ve called home">
      <canvas
        ref={canvas}
        aria-hidden="true"
        width="640"
        height="540"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          startX.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
        onLostPointerCapture={() => {
          startX.current = null;
        }}
        onPointerUp={(e) => {
          if (!e.isPrimary) return;
          if (startX.current !== null && Math.abs(startX.current - e.clientX) > 28)
            change(startX.current > e.clientX ? 1 : -1);
          startX.current = null;
        }}
      />
      <figcaption>
        <button aria-label="Previous place" onClick={() => change(-1)}>
          <ChevronLeft size={19} />
        </button>
        <button aria-label="Next place" onClick={() => change(1)}>
          <ChevronRight size={19} />
        </button>
        <div className="placeStories" aria-live="polite" aria-atomic="true">
          {places.map(({ name, story, link, href }, i) => (
            <div className="placeStory" key={name} aria-hidden={i !== selected}>
              <b>{name}</b>
              <p>{story}</p>
              <a href={href}>
                {link} <ArrowUpRight size={15} aria-hidden />
              </a>
            </div>
          ))}
        </div>
      </figcaption>
    </figure>
  );
}
