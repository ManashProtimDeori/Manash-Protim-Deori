import { useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export function TrailSound() {
  const sound = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);

  function toggleSound() {
    const audio = sound.current;
    if (!audio) return;
    if (audio.paused) {
      audio.volume = 0.35;
      void audio.play().catch(() => setAvailable(false));
    } else {
      audio.pause();
      setPlaying(false);
    }
  }

  return (
    <div className="trail-sound">
      <audio
        ref={sound}
        src="/media/tour/river-ambience.m4a"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setAvailable(false);
          setPlaying(false);
        }}
      />
      <button
        type="button"
        aria-label="Trail ambience"
        aria-pressed={playing}
        onClick={toggleSound}
        disabled={!available}
      >
        {playing ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
        <span>{!available ? 'Sound unavailable' : playing ? 'Sound on' : 'Sound off'}</span>
      </button>
    </div>
  );
}
