import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { resume } from '../profile';
import ContactLinks from './ContactLinks';

const pages = [
  { path: 'work', name: 'Work' },
  { path: 'playground', name: 'Playground' },
  { path: 'about', name: 'About' },
];

export default function SiteHeader({ page }: { page: string }) {
  return (
    <header className="siteHeader">
      <div className="wrap siteBar">
        <a href="/" className="siteBrand" aria-label="WS. Wasif Siddique home">
          WS<span>.</span>
        </a>
        <nav aria-label="Primary">
          <button className="siteToggle" popoverTarget="siteLinks" aria-label="Site menu">
            Menu <ChevronDown size={16} aria-hidden />
          </button>
          <div id="siteLinks" popover="auto">
            {pages.map(({ path, name }) => (
              <a
                key={path}
                href={'/' + path + '/'}
                aria-current={page === path ? 'page' : undefined}
              >
                {name}
              </a>
            ))}
          </div>
          <a className="contactFallback" href="#contact">Contact</a>
          <button className="contactToggle" popoverTarget="contactLinks">
            Contact <ChevronDown size={16} aria-hidden />
          </button>
          <div id="contactLinks" popover="auto" role="group" aria-label="Contact Wasif">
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
