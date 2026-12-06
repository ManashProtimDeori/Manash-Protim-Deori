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
  const [progress, setProgress] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const catalog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!entered || !track.current) return;
    const el = track.current;
    function update() {
      const position = el.scrollTop / Math.max(1, el.clientHeight);
      setProgress(position);
      selectRoom(Math.min(rooms.length - 1, Math.round(position)));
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
  return <section className="mp-gallery" aria-label="Portfolio gallery">
    <audio ref={audio} loop preload="none" src="/media/tour/river-ambience.m4a" />
    <header className="mp-rail"><Link to="/portfolio">{siteConfig.name}</Link><button onClick={() => openIndex(true)}>Catalogue ☰</button></header>
    {!entered ? <div className="mp-door">
      <div className="mp-title"><small>Khasi Hills · Meghalaya</small><h1>Manash<br/><i>Protim Deori</i></h1><p>{siteConfig.tagline}</p></div>
      <button className="mp-enter" onClick={() => { if (sound) play(); enter(true); }}>Enter<small>{sound ? 'with sound' : 'in silence'}</small></button>
    </div> : <>
      <div className="mp-track" ref={track} tabIndex={0} aria-label="Scroll through seven portfolio rooms">
        <div style={{ height: rooms.length * 100 + '%' }}><div className="mp-scene">
          {rooms.map(([name, photo, path], i) => {
            const depth = i - progress;
            if (depth < -1 || depth > 2) return null;
            return <div key={path} aria-hidden={i !== room} className="mp-frame" style={{ transform: 'translate(-50%, -50%) perspective(900px) translateZ(' + (-depth * 700) + 'px)', opacity: Math.min(1, Math.max(0, depth < 0 ? 1 + depth : 1 - depth / 2)), zIndex: rooms.length - i, pointerEvents: i === room ? 'auto' : 'none' }}>
              <img src={'/media/tour/' + photo + '.webp'} alt="" /><Link to={path} tabIndex={i === room ? 0 : -1}><small>{String(i + 1).padStart(2, '0')} / 07</small><h2>{name}</h2><span>Explore ↗</span></Link>
            </div>;
          })}
        </div></div>
      </div>
      <nav className="mp-controls" aria-label="Gallery navigation"><button disabled={!room} onClick={() => visit(room - 1)} aria-label="Previous room">←</button><span>{room + 1} / 7</span><button disabled={room === rooms.length - 1} onClick={() => visit(room + 1)} aria-label="Next room">→</button></nav>
    </>}
    <button className="mp-sound" aria-pressed={sound} onClick={() => { if (sound) audio.current?.pause(); else if (entered) play(); setSound(!sound); }}>≋　Sound {sound ? 'on' : 'off'}</button>
    <dialog ref={catalog} className="mp-catalog" onClose={() => openIndex(false)}><header><i>Catalogue</i><button aria-label="Close catalogue" onClick={() => openIndex(false)}>Close ×</button></header><nav>{rooms.map(([name,, path], i) => <Link key={path} to={path}><small>0{i + 1}</small>{name}<span>↗</span></Link>)}</nav></dialog>
  </section>;
}
