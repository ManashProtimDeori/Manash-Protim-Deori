import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, MapPin, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { normalizeHeadline } from '../../utils/headline';
import { TrailSound } from '../tour/TrailSound';
import { getTrailFrame, lastTrailStop, trailStops } from './route';
import type { createTrailWorld } from './trail-world';
import './expedition.css';

const crossing = trailStops[0];

function ScenePhoto({ photo, focus, hero = false }: { photo: string; focus: number; hero?: boolean }) {
  return (
    <picture className="expedition-photo" style={{ '--frame-focus': `${focus * 100}%` } as CSSProperties} aria-hidden="true">
      {photo === 'crossing' && (
        <source media="(max-width: 640px)" srcSet="/media/tour/crossing-mobile.webp" />
      )}
      <img
        src={`/media/tour/${photo}.webp`}
        alt=""
        width={1480}
        height={986}
        fetchPriority={hero ? 'high' : 'low'}
        decoding="async"
      />
    </picture>
  );
}

function RouteMap({ active, onSelect }: { active: number; onSelect?: (index: number) => void }) {
  return (
    <nav className="expedition-map" aria-label="Meghalaya trail map">
      <ol>
        {trailStops.map((stop, index) => (
          <li key={stop.id}>
            {onSelect ? (
              <button type="button" onClick={() => onSelect(index)} aria-current={index === active ? 'step' : undefined}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{stop.name}</span>
              </button>
            ) : (
              <Link to={'/trek#' + stop.id}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span>{stop.name}</span>
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function ExpeditionEntrance() {
  const { siteConfig } = useData();
  return (
    <section className="expedition-entrance" aria-labelledby="expedition-title">
      <ScenePhoto photo={crossing.photo} focus={crossing.focus} hero />
      <div className="expedition-entrance-layout">
        <div className="expedition-intro">
          <p className="expedition-location"><MapPin size={15} aria-hidden="true" /> Khasi Hills, Meghalaya</p>
          <h1 id="expedition-title">A trek through<br />Meghalaya</h1>
          <p className="expedition-byline">{siteConfig.name} <span aria-hidden="true">·</span> {siteConfig.tagline}</p>
          <p className="expedition-intro-copy">{siteConfig.positioning}</p>
          <div className="expedition-actions">
            <Link className="expedition-enter" to="/trek">Enter the trek <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link className="expedition-link" to="/portfolio">Browse portfolio <ArrowUpRight size={15} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="expedition-overview">
          <p>Trail stops</p>
          <RouteMap active={0} />
        </div>
      </div>
    </section>
  );
}

function useExhibits() {
  const { siteConfig, projects, tools, articles } = useData();
  return [
    {
      heading: siteConfig.name,
      description: siteConfig.positioning,
      links: [
        { to: '/about', label: 'About Manash' },
        { to: '/quick-profile', label: '60-second profile' },
        { to: '/portfolio', label: 'Portfolio overview' },
      ],
    },
    {
      heading: 'Ideas in practice',
      description: 'Case studies in strategy, marketing, analytics, and AI.',
      links: [
        ...projects.filter(project => project.featured).slice(0, 2).map(project => ({
          to: '/work/' + project.slug, label: normalizeHeadline(project.title),
        })),
        { to: '/work', label: 'All case studies' },
      ],
    },
    {
      heading: 'Think with the system',
      description: 'Working tools for decisions about growth, positioning, and measurement.',
      links: [
        ...tools.slice(0, 2).map(tool => ({ to: '/tools/' + tool.slug, label: tool.name })),
        { to: '/tools', label: 'All decision tools' },
      ],
    },
    {
      heading: 'Ideas worth exploring',
      description: 'Research-backed writing on markets, strategy, and decision systems.',
      links: [
        ...articles.slice(0, 2).map(article => ({ to: '/writing/' + article.slug, label: normalizeHeadline(article.title) })),
        { to: '/research', label: 'Research library' },
      ],
    },
    {
      heading: 'At the overlook',
      description: siteConfig.openStatus,
      links: [
        { to: '/contact', label: 'Start a conversation' },
        { to: '/writing', label: 'More writing' },
        { to: '/portfolio', label: 'Portfolio overview' },
      ],
    },
  ];
}

function clamp(value: number) {
  return Math.max(0, Math.min(lastTrailStop, value));
}

export function Expedition() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const navigation = useRef<(index: number) => void>(() => {});
  const [active, setActive] = useState(0);
  const exhibits = useExhibits();
  const stop = trailStops[active];
  const exhibit = exhibits[active];

  useEffect(() => {
    const route = track.current;
    const view = stage.current;
    const screen = canvas.current;
    if (!route || !view || !screen) return;
    const images = Array.from(view.querySelectorAll<HTMLImageElement>('.expedition-terrain img'));
    const layers = Array.from(view.querySelectorAll<HTMLElement>('.expedition-terrain .expedition-photo'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let renderer: ReturnType<typeof createTrailWorld> = null;
    let loading = false;
    let disposed = false;
    let frame = 0;
    let currentIndex = -1;
    let currentPosition = 0;
    let eyeX = 0;
    let eyeY = 0;

    function routeBounds() {
      if (!route || !view) return { start: 0, length: 1 };
      const top = parseFloat(getComputedStyle(view).top) || 0;
      return {
        start: window.scrollY + route.getBoundingClientRect().top - top,
        length: Math.max(1, route.offsetHeight - view.offsetHeight),
      };
    }

    function update() {
      frame = 0;
      if (!view) return;
      const { start, length } = routeBounds();
      const position = clamp((window.scrollY - start) / length * lastTrailStop);
      const camera = getTrailFrame(position);
      const index = camera.blend < 0.5 ? camera.from : camera.to;
      if (index !== currentIndex) {
        currentIndex = index;
        setActive(index);
        const fragment = '#' + trailStops[index].id;
        if (window.location.hash !== fragment) {
          window.history.replaceState(window.history.state, '', fragment);
        }
      }
      currentPosition = position;
      const motionFrame = reduced.matches ? { from: index, to: index, blend: 0, forward: 0 } : camera;
      for (let layer = 0; layer < layers.length; layer += 1) {
        const opacity = layer === motionFrame.from ? 1 : layer === motionFrame.to ? motionFrame.blend : 0;
        layers[layer].style.opacity = String(opacity);
        layers[layer].style.setProperty('--visual-travel', String(layer === motionFrame.from ? motionFrame.forward : 0));
      }
      const live = !reduced.matches && renderer?.render({ ...motionFrame, x: eyeX, y: eyeY });
      view.dataset.rendering = live ? 'webgl' : 'photographs';
    }

    function queue() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function enableRenderer() {
      if (reduced.matches || loading || renderer || !screen) return;
      loading = true;
      void import('./trail-world').then(({ createTrailWorld }) => {
        if (disposed || reduced.matches) return;
        renderer = createTrailWorld(screen, trailStops.map((item, index) => ({
          image: images[index], focus: item.focus, profile: item.profile,
        })), queue);
      }).catch(() => {}).finally(() => {
        loading = false;
        if (!disposed) queue();
      });
    }

    function onMotionChange() {
      if (reduced.matches) {
        renderer?.dispose();
        renderer = null;
      } else {
        enableRenderer();
      }
      queue();
    }

    function look(event: PointerEvent) {
      if (!view || event.pointerType !== 'mouse' || reduced.matches) return;
      const bounds = view.getBoundingClientRect();
      eyeX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.25;
      eyeY = (0.5 - (event.clientY - bounds.top) / bounds.height) * 0.15;
      queue();
    }

    function resetLook() {
      eyeX = 0;
      eyeY = 0;
      queue();
    }

    function contextLost(event: Event) {
      event.preventDefault();
      renderer?.dispose();
      renderer = null;
      queue();
    }

    function jump(index: number, behavior: ScrollBehavior) {
      const { start, length } = routeBounds();
      window.scrollTo({ top: start + clamp(index) / lastTrailStop * length, behavior });
    }

    navigation.current = index => {
      if (Math.abs(index - currentPosition) > 0.001) jump(index, reduced.matches ? 'instant' : 'smooth');
    };
    const entry = trailStops.findIndex(item => '#' + item.id === window.location.hash);
    jump(Math.max(entry, 0), 'instant');
    view.focus({ preventScroll: true });
    const observer = new ResizeObserver(queue);
    observer.observe(route);
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    reduced.addEventListener('change', onMotionChange);
    view.addEventListener('pointermove', look, { passive: true });
    view.addEventListener('pointerleave', resetLook);
    screen.addEventListener('webglcontextlost', contextLost);
    screen.addEventListener('webglcontextrestored', enableRenderer);
    enableRenderer();
    queue();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      reduced.removeEventListener('change', onMotionChange);
      view.removeEventListener('pointermove', look);
      view.removeEventListener('pointerleave', resetLook);
      screen.removeEventListener('webglcontextlost', contextLost);
      screen.removeEventListener('webglcontextrestored', enableRenderer);
      renderer?.dispose();
      navigation.current = () => {};
    };
  }, []);

  const next = active < lastTrailStop;
  return (
    <div className="expedition-track" ref={track} style={{ '--legs': lastTrailStop } as CSSProperties}>
      <div
        className="expedition-stage"
        ref={stage}
        tabIndex={0}
        aria-label="Interactive Meghalaya trek"
        onKeyDown={event => {
          if (event.target !== event.currentTarget || event.metaKey || event.ctrlKey || event.altKey) return;
          const destinations: Record<string, number> = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: lastTrailStop };
          if (!Object.hasOwn(destinations, event.key)) return;
          event.preventDefault();
          navigation.current(destinations[event.key]);
        }}
      >
        <div className="expedition-terrain" aria-hidden="true">
          {trailStops.map((item, index) => <ScenePhoto key={item.id} photo={item.photo} focus={item.focus} hero={index === 0} />)}
        </div>
        <canvas className="expedition-world" ref={canvas} aria-hidden="true" />
        <div className="expedition-veil" aria-hidden="true" />
        <div className="expedition-stage-layout">
          <div className="expedition-stop" key={stop.id}>
            <p className="expedition-location"><MapPin size={15} aria-hidden="true" /> {stop.label}</p>
            <h1>{stop.name}</h1>
            <div className="expedition-exhibit">
              <p className="expedition-exhibit-label">{stop.exhibit}</p>
              <h2>{exhibit.heading}</h2>
              <p>{exhibit.description}</p>
              <ul>
                {exhibit.links.map(link => (
                  <li key={link.to}><Link to={link.to}>{link.label} <ArrowUpRight size={14} aria-hidden="true" /></Link></li>
                ))}
              </ul>
            </div>
          </div>
          <RouteMap active={active} onSelect={index => navigation.current(index)} />
        </div>
        <div className="expedition-controls">
          <Link to="/" className="expedition-exit"><ArrowLeft size={16} aria-hidden="true" /> Trail entrance</Link>
          <div className="expedition-stepper" aria-label="Trail navigation">
            <button type="button" disabled={active === 0} onClick={() => navigation.current(active - 1)} aria-label="Previous stop"><ArrowLeft size={19} /></button>
            <span aria-live="polite" className="expedition-count">{active + 1} / {trailStops.length}</span>
            <button type="button" onClick={() => navigation.current(next ? active + 1 : 0)} aria-label={next ? 'Next stop' : 'Restart trek'}>
              {next ? <ArrowRight size={19} /> : <RotateCcw size={17} />}
            </button>
          </div>
          <div className="expedition-extras">
            <span className="expedition-scroll"><ArrowDown size={15} aria-hidden="true" /> Scroll to walk</span>
            <TrailSound />
          </div>
        </div>
      </div>
    </div>
  );
}
