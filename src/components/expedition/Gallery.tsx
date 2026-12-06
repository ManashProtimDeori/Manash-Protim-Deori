import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import './gallery.css';

const rooms = [
  ['Portfolio', 'crossing', '/portfolio'],
  ['Case studies', 'objects-cases', '/work'],
  ['Decision systems', 'objects-studio', '/tools'],
  ['Research', 'objects-field', '/research'],
  ['Writing', 'plateau', '/writing'],
  ['Experience', 'ridge', '/experience'],
  ['About Manash', 'summit', '/about'],
];

export function Gallery() {
  const { siteConfig } = useData();
  const [entered, enter] = useState(false);
  const [sound, setSound] = useState(true);
  const [room, selectRoom] = useState(0);
  const [indexOpen, openIndex] = useState(false);
  const position = useRef(0);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const [detail, showDetail] = useState<number | null>(null);
  const hold = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const detailDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (detail !== null) detailDialog.current?.showModal();
    else detailDialog.current?.close();
  }, [detail]);
  useEffect(() => () => clearTimeout(hold.current), []);
  useEffect(() => {
    if (!entered || !canvas.current) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    import('./waterWalk').then(({createWaterWalk}) => {
      if (active && canvas.current) cleanup = createWaterWalk(canvas.current, rooms.map(r => '/media/tour/' + r[1] + '.webp'), () => position.current, showDetail);
    }).catch(() => { if (active) setFallback(true); });
    return () => { active = false; cleanup?.(); };
  }, [entered]);
  const track = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const catalog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!entered || !track.current) return;
    const el = track.current;
    function update() {
      const step = el.scrollTop / Math.max(1, el.clientHeight);
      position.current = Math.min(8, step);
      
      selectRoom(Math.min(8, Math.round(step)));
    }
    el.addEventListener('scroll', update, { passive: true });
    el.focus();
    return () => el.removeEventListener('scroll', update);
  }, [entered]);
  useEffect(() => {
    if (indexOpen) catalog.current?.showModal();
    else catalog.current?.close();
  }, [indexOpen]);
  function play() {
    if (audio.current) {
      audio.current.volume = 0.35;
      void audio.current.play().catch(() => setSound(false));
    }
  }
  function visit(i: number) {
    const el = track.current;
    el?.scrollTo({ top: i * el.clientHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  function begin() {
    clearTimeout(hold.current);
    if (sound) play();
    enter(true);
  }
  const title = rooms[room]?.[0] ?? (room === 7 ? 'The exhibition room' : 'Catalogue');
  return <section className={'mp-gallery ' + (entered ? 'walking' : 'at-door')} aria-label="Portfolio exhibition">
    <audio ref={audio} loop preload="none" src="/media/tour/river-ambience.m4a" />
    <header className="mp-rail"><Link to="/portfolio">{siteConfig.name}</Link><button onClick={() => openIndex(true)}>Catalogue ☰</button></header>
    {!entered ? <div className="mp-door" onPointerDown={e => { if (!(e.target as HTMLElement).closest('button,a')) hold.current=setTimeout(begin,800); }} onPointerUp={() => clearTimeout(hold.current)} onPointerCancel={() => clearTimeout(hold.current)} onPointerLeave={() => clearTimeout(hold.current)}>
      <div className="garden-mid"/><div className="mp-title"><small>Manash Protim Deori</small><h1>Selected<br/><i>Works</i></h1><p>{siteConfig.tagline}</p></div><div className="garden-bridge"/><div className="garden-front"/>
      <button className="mp-enter" onClick={begin}>Enter<small>{sound ? 'with sound' : 'in silence'}</small></button><small className="hold-hint">or click &amp; hold anywhere</small>
    </div> : <>
      <div className="mp-track" ref={track} tabIndex={0} aria-label="Scroll to walk across the water">
        <div style={{ height: '900%' }}><div className="mp-scene">
          <canvas ref={canvas} aria-label="Framed portfolio exhibits on water" />
          {fallback && <img className="walk-fallback" src={'/media/tour/'+rooms[Math.min(room,6)][1]+'.webp'} alt=""/>}
          {room < 7 ? <button className="walk-caption" onClick={()=>showDetail(room)}><small>Room {['I','II','III','IV','V','VI','VII'][room]}</small><strong>{title}</strong><span>View exhibit ↗</span></button>
           : <div className="walk-end"><small>Manash Protim Deori</small><h2>{title}</h2><button onClick={()=>openIndex(true)}>Explore the catalogue ↗</button></div>}
        </div></div>
      </div>
      <nav className="mp-controls" aria-label="Gallery navigation"><button disabled={!room} onClick={() => visit(room - 1)} aria-label="Previous room">←</button><span>{title}</span><progress value={room} max={8}/><button disabled={room === 8} onClick={() => visit(room + 1)} aria-label="Next room">→</button></nav>
    </>}
    <button className="mp-sound" aria-pressed={sound} onClick={() => { if (sound) audio.current?.pause(); else if (entered) play(); setSound(!sound); }}>≋　Sound {sound ? 'on' : 'off'}</button>
    <dialog ref={detailDialog} className="mp-catalog exhibit-sheet" onClose={()=>showDetail(null)}>{detail !== null && <><header><small>Exhibit 0{detail+1} / 07</small><button onClick={()=>showDetail(null)}>Close ×</button></header><img src={'/media/tour/'+rooms[detail][1]+'.webp'} alt=""/><h2>{rooms[detail][0]}</h2><Link to={rooms[detail][2]}>Explore {rooms[detail][0]} ↗</Link></>}</dialog>
    <dialog ref={catalog} className="mp-catalog" onClose={() => openIndex(false)}><header><i>Catalogue</i><button aria-label="Close catalogue" onClick={() => openIndex(false)}>Close ×</button></header><nav>{rooms.map(([name,, path], i) => <Link key={path} to={path}><small>0{i + 1}</small>{name}<span>↗</span></Link>)}</nav></dialog>
  </section>;
}
