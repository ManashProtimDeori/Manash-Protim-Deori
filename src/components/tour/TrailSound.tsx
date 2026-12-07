import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

declare global {
  interface Window {
    portfolioSoundtrack: { setEnabled: (enabled: boolean) => void };
  }
}

export function TrailSound() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => () => window.portfolioSoundtrack?.setEnabled(false), []);
  return (
    <div className="trail-sound">
      <button type="button" aria-label="Background music" aria-pressed={enabled} onClick={() => {
        window.portfolioSoundtrack.setEnabled(!enabled);
        setEnabled(!enabled);
      }}>
        {enabled ? <Volume2 size={17} aria-hidden="true" /> : <VolumeX size={17} aria-hidden="true" />}
        <span>{enabled ? 'Sound on' : 'Sound off'}</span>
      </button>
    </div>
  );
}
