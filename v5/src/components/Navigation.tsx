import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { resume } from '../profile';
import './Navigation.css';

const links = ['Experience', 'Projects', 'About', 'Contact'];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');
  const toggle = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'));
    let frame = 0;
    function update() {
      frame = 0;
      const header = nav.current?.getBoundingClientRect().bottom ?? 0;
      const marker = header + (window.innerHeight - header) * 0.2;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      let active = 'home';
      for (const section of sections) {
        const { top, bottom } = section.getBoundingClientRect();
        if (top <= marker) active = section.id;
        // Short sections can be fully visible together, even before scrolling reaches the footer.
        if (location.hash === '#' + section.id && top >= header - 1 && bottom <= window.innerHeight + 1) {
          setCurrent(section.id);
          return;
        }
      }
      setCurrent(atEnd && window.scrollY > 0 ? 'contact' : active);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    sections.forEach(section => observer?.observe(section));
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const wide = window.matchMedia('(min-width: 48rem)');
    const close = () => setOpen(false);
    const closeOutside = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) close();
    };
    wide.addEventListener('change', close);
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      wide.removeEventListener('change', close);
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [open]);

  return (
    <header className="site-header">
      <nav className="wrap nav" aria-label="Main" ref={nav}
        onKeyDown={event => {
          if (open && event.key === 'Escape') {
            setOpen(false);
            toggle.current?.focus();
          }
        }}
        onClick={event => {
          if ((event.target as Element).closest('a')) setOpen(false);
        }}>
        <a className="brand" href="#home" aria-label="WS. Wasif Siddique home"
          aria-current={current === 'home' ? 'location' : undefined}>
          <span aria-hidden="true">WS<span>.</span></span>
        </a>
        <button type="button" ref={toggle} className="toggle" aria-label="Toggle menu"
          aria-expanded={open} aria-controls="sections" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <ul id="sections" className="nav-links" data-open={open}>
          {links.map(label => {
            const id = label.toLowerCase();
            return (
              <li key={id}>
                <a href={'#' + id} aria-current={current === id ? 'location' : undefined}>
                  <span>{label}</span>
                </a>
              </li>
            );
          })}
        </ul>
        <a className="resume" href={resume} aria-label="Résumé (PDF)">Résumé <ArrowUpRight size={17} /></a>
      </nav>
    </header>
  );
}
