// Navigation works on the prerendered pages independently of the interactive demos.
export function setupNavigation(page: string) {
  const menu = document.getElementById('siteLinks')!;
  const contact = document.getElementById('contactLinks')!;
  const closeMenu = () => menu.hidePopover?.();
  window.matchMedia('(max-width: 50rem)').addEventListener('change', closeMenu);
  menu.addEventListener('click', closeMenu);
  menu.closest('nav')!.addEventListener('focusout', ({ relatedTarget }) => {
    if (!(relatedTarget instanceof Element)) return;
    if (!relatedTarget.closest('#siteLinks, .siteToggle')) closeMenu();
    if (!relatedTarget.closest('#contactLinks, .contactToggle')) contact.hidePopover?.();
  });

  function redirectLegacyLink() {
    const id = location.hash.slice(1);
    if (page !== 'home') return;
    if (id === 'about') location.replace('/about/');
    if (projectIDs.has(id)) location.replace('/playground/#' + id);
  }
  redirectLegacyLink();
  positionOnArrival(page);
  window.addEventListener('hashchange', redirectLegacyLink);
}

const projectIDs = new Set([
  'cache',
  'projects',
  'rate-limiter',
  'limiter-demo',
  'dhaka-dash',
  'sprout',
  'bengalis',
  'backend',
  'games',
  'gocart',
  'mindpulse',
]);

function positionOnArrival(page: string) {
  const { hash } = location;
  if (!hash && history.state?.beyondY == null) return;
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
  const returning = navigation?.type === 'back_forward';
  const savedY = returning && page === 'home' ? history.state?.beyondY : undefined;
  const target = !returning && hash ? document.getElementById(hash.slice(1)) : null;
  target?.scrollIntoView({ behavior: 'instant' });

  // Font swaps can move a project or job. WebKit can also reapply #beyond after restoring Back.
  if (typeof savedY !== 'number' && !(target && (page === 'playground' || page === 'work'))) return;
  const controller = new AbortController();
  const { signal } = controller;
  const cancel = () => controller.abort();
  for (const event of ['pointerdown', 'touchstart', 'wheel', 'keydown', 'pagehide']) {
    window.addEventListener(event, cancel, { signal, passive: true });
  }
  async function settle() {
    await document.fonts.ready;
    requestAnimationFrame(() => {
      if (signal.aborted || location.hash !== hash) return;
      if (target) {
        target.scrollIntoView({ behavior: 'instant' });
      } else {
        window.scrollTo({ top: savedY, behavior: 'instant' });
        // Don't reuse this position if the next trip starts elsewhere on Home.
        const { beyondY, ...rest } = history.state;
        history.replaceState(rest, '');
      }
      cancel();
    });
  }
  if (document.readyState === 'complete') settle();
  else window.addEventListener('pageshow', settle, { signal, once: true });
}
