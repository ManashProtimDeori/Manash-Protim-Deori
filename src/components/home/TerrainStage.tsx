import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { createTerrainScene } from './terrain-scene';

export function TerrainStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ReturnType<typeof createTerrainScene> | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const player = canvas.current;
    if (!player) return;
    let disposed = false;

    const fallBack = () => {
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import('./terrain-scene').then(({ createTerrainScene }) => {
        if (disposed) return;
        scene.current = createTerrainScene(player);
        setReady(scene.current !== null);
      }).catch(() => {
        if (!disposed) fallBack();
      });
    });

    player.addEventListener('webglcontextlost', fallBack);
    observer.observe(player);
    return () => {
      disposed = true;
      observer.disconnect();
      player.removeEventListener('webglcontextlost', fallBack);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  return (
    <div className="terrain-stage">
      <div
        className="terrain-view"
        data-rendering={ready ? 'webgl' : 'poster'}
        onPointerMove={event => {
          if (event.pointerType !== 'mouse') return;
          const bounds = event.currentTarget.getBoundingClientRect();
          scene.current?.point(
            (event.clientX - bounds.left) / bounds.width - 0.5,
            0.5 - (event.clientY - bounds.top) / bounds.height,
          );
        }}
        onPointerLeave={() => scene.current?.point(0, 0)}
      >
        <canvas ref={canvas} aria-hidden="true" />
      </div>
      {ready && (
        <div className="terrain-controls" role="group" aria-label="Rotate terrain model">
          <button type="button" aria-label="Rotate model left" onClick={() => scene.current?.rotate(-1)}>
            <ChevronLeft aria-hidden="true" size={18} />
          </button>
          <span aria-hidden="true">Rotate model</span>
          <button type="button" aria-label="Rotate model right" onClick={() => scene.current?.rotate(1)}>
            <ChevronRight aria-hidden="true" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
