import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PageLink } from '../PageLink';
import { resume } from '../profile';
import ContactLinks from './ContactLinks';
import './SiteHeader.css';

const pages = [
  { path: 'work', name: 'Work' },
  { path: 'playground', name: 'Playground' },
  { path: 'about', name: 'About' },
];

export default function SiteHeader({ page }: { page: string }) {
  const links = useRef<HTMLDivElement>(null);
  const contact = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const compact = window.matchMedia?.('(max-width: 50rem)');
    const closeMenu = () => links.current?.hidePopover?.();
    compact?.addEventListener('change', closeMenu);
    return () => compact?.removeEventListener('change', closeMenu);
  }, []);

  return (
    <header className="siteHeader">
      <div className="wrap siteBar">
        <PageLink href="/" className="siteBrand" aria-label="WS. Wasif Siddique home">
          WS<span>.</span>
        </PageLink>
        <nav
          aria-label="Primary"
          onBlur={({ relatedTarget }) => {
            if (!(relatedTarget instanceof Element)) return;
            if (!relatedTarget.closest('#siteLinks, .siteToggle')) links.current?.hidePopover?.();
            if (!relatedTarget.closest('#contactLinks, .contactToggle')) contact.current?.hidePopover?.();
          }}
        >
          <button className="siteToggle" popoverTarget="siteLinks" aria-label="Site menu">
            Menu <ChevronDown size={16} aria-hidden />
          </button>
          <div id="siteLinks" popover="auto" ref={links} onClick={() => links.current?.hidePopover?.()}>
            {pages.map(({ path, name }) => (
              <PageLink
                key={path}
                href={'/' + path + '/'}
                aria-current={page === path ? 'page' : undefined}
              >
                {name}
              </PageLink>
            ))}
          </div>
          <a className="contactFallback" href="#contact">Contact</a>
          <button className="contactToggle" popoverTarget="contactLinks">
            Contact <ChevronDown size={16} aria-hidden />
          </button>
          <div id="contactLinks" ref={contact} popover="auto" role="group" aria-label="Contact Wasif">
            <ContactLinks showArrows />
          </div>
          <a className="siteResume" href={resume} target="_blank" rel="noreferrer">
            Résumé <ArrowUpRight size={16} />
          </a>
        </nav>
      </div>
    </header>
  );
}
