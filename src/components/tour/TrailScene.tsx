import { ArrowDown, ArrowUpRight } from 'lucide-react';

type Scene = 'crossing' | 'ridge' | 'summit';

export function TrailScene({ scene }: { scene: Scene }) {
  return (
    <div className="trail-camera" aria-hidden="true">
      <picture className="trail-camera-image">
        {scene === 'crossing' && (
          <source media="(max-width: 640px)" srcSet="/media/tour/crossing-mobile.webp" />
        )}
        <img
          src={`/media/tour/${scene}.webp`}
          alt=""
          width={1480}
          height={986}
          fetchPriority={scene === 'crossing' ? 'high' : undefined}
          loading={scene === 'crossing' ? 'eager' : 'lazy'}
          decoding="async"
        />
      </picture>
      <span className="trail-mist" />
    </div>
  );
}

export function TrailPassage({ scene }: { scene: 'ridge' | 'summit' }) {
  const ridge = scene === 'ridge';
  const title = ridge ? 'The ridge' : 'The summit';
  const destination = ridge ? '#decision-system' : '#contact';

  return (
    <section className="trail-passage" data-trail-scene={scene} aria-labelledby={scene + '-title'}>
      <div className="trail-frame">
        <TrailScene scene={scene} />
        <div className="trail-stage-caption">
          <span className="tour-overline">{ridge ? '02 / The climb' : '03 / The overlook'}</span>
          <h2 id={scene + '-title'}>{title}</h2>
          <a href={destination} className="trail-scene-link">
            {ridge ? 'Continue to the decision system' : 'Continue to contact'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <div className="trail-scene-guide" aria-hidden="true">
          <ArrowDown size={16} /> Scroll to continue
        </div>
        <div className="trail-scene-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
