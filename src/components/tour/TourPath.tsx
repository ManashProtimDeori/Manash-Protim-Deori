import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { TrailSound } from './TrailSound';

export const stations = [
  { id: 'disciplines', label: 'Disciplines', destination: '/about' },
  { id: 'case-studies', label: 'Case studies', destination: '/work' },
  { id: 'decision-system', label: 'Decision system', destination: '/director-os' },
  { id: 'tools', label: 'Tools', destination: '/tools' },
  { id: 'writing', label: 'Writing', destination: '/writing' },
  { id: 'contact', label: 'Summit · Contact', destination: '/contact' },
];

export function TourPath({ home }: { home: boolean }) {
  const rail = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const path = rail.current;
    const main = document.getElementById('main-content');
    if (!path || !main) return;
    const scenes = home ? Array.from(main.querySelectorAll<HTMLElement>('[data-trail-scene]')) : [];
    const viewports = scenes.map(scene => scene.querySelector('.trail-frame'));
    const header = home ? document.querySelector('header.site-header-premium') : null;
    const links = Array.from(path.querySelectorAll<HTMLAnchorElement>('[data-stop]'));
    const targets = links.map(link => document.getElementById(link.dataset.stop ?? ''));
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let current = -1;

    function update() {
      frame = 0;
      if (!path || !main) return;
      const bounds = main.getBoundingClientRect();
      const view = window.innerHeight;
      const range = Math.max(1, bounds.height - view);
      path.style.setProperty('--tour-progress', String(Math.min(1, Math.max(0, -bounds.top / range))));

      const headerHeight = header?.getBoundingClientRect().height ?? 52;
      for (let index = 0; index < scenes.length; index += 1) {
        const scene = scenes[index];
        if (motion.matches) {
          scene.style.removeProperty('--trek-progress');
          continue;
        }
        const sceneBounds = scene.getBoundingClientRect();
        const frameHeight = viewports[index]?.getBoundingClientRect().height ?? view;
        const distance = Math.max(1, sceneBounds.height - frameHeight);
        const progress = Math.min(1, Math.max(0, (headerHeight - sceneBounds.top) / distance));
        scene.style.setProperty('--trek-progress', progress.toFixed(4));
      }

      const active = targets.reduce((last, section, index) => (
        section && section.getBoundingClientRect().top < view * 0.45 ? index : last
      ), -1);
      if (current !== active) {
        links[current]?.removeAttribute('aria-current');
        links[active]?.setAttribute('aria-current', 'location');
        current = active;
      }
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const size = new ResizeObserver(queue);
    size.observe(main);
    if (header) size.observe(header);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    motion.addEventListener('change', queue);
    queue();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      motion.removeEventListener('change', queue);
      links[current]?.removeAttribute('aria-current');
    };
  }, [home, pathname]);

  return (
    <div className="tour-path" ref={rail}>
      <div className="tour-progress" aria-hidden="true" />
      {home && (
        <>
          <TrailSound />
          <nav className="tour-map" aria-label="Meghalaya trek stops">
            {stations.map(stop => (
              <a key={stop.id} href={'#' + stop.id} data-stop={stop.id}>
                <span>{stop.label}</span>
              </a>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

export function TourDestinations() {
  const { pathname } = useLocation();
  const index = stations.findIndex(stop => (
    pathname === stop.destination || pathname.startsWith(stop.destination + '/')
    || (stop.id === 'writing' && pathname.startsWith('/research'))
    || (stop.id === 'disciplines' && ['/experience', '/now', '/uses'].includes(pathname))
    || (stop.id === 'decision-system' && pathname === '/lab')
    || (stop.id === 'case-studies' && pathname === '/archive')
  ));
  if (index === -1) return null;
  const next = stations[index + 1];
  return (
    <nav className="tour-destinations" aria-label="Continue the portfolio tour">
      <Link to="/">← Portfolio tour</Link>
      {next && <Link to={next.destination}>{next.label} →</Link>}
    </nav>
  );
}
