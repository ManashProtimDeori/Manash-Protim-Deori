import { useEffect, useRef, useState } from 'react';

const poster = '/media/seven-sisters.webp';

export function HomeMotionWall() {
  const video = useRef<HTMLVideoElement>(null);
  const [animate, setAnimate] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setAnimate(!preference.matches);
      setMuted(true);
    };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  return (
    <>
      <div className="home-motion-wall" aria-hidden="true" style={{ pointerEvents: 'none', background: `center / cover url("${poster}")` }}>
        {animate && <video ref={video} src="/media/seven-sisters.mp4" poster={poster}
          autoPlay loop playsInline muted={muted} disablePictureInPicture
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          onError={() => setAnimate(false)} />}
      </div>
      {animate && <button type="button" aria-label="Background sound" aria-pressed={!muted}
        onClick={() => {
          const player = video.current;
          if (!player) return;
          player.muted = !muted;
          setMuted(player.muted);
          if (!player.muted) void player.play().catch(() => setMuted(true));
        }}
        style={{ position: 'fixed', bottom: 'max(1rem, env(safe-area-inset-bottom))', left: '1rem', zIndex: 9, background: '#181818', color: 'white', borderRadius: '2rem', padding: '.55rem .85rem', fontSize: '.8rem' }}>
        {muted ? 'Sound off' : 'Sound on'}
      </button>}
    </>
  );
}
