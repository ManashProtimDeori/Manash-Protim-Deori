import { ArrowDown, ArrowUpRight } from 'lucide-react';

const landscapes = ['crossing', 'ridge', 'summit'] as const;

export function TrailBackdrop() {
  return (
    <div className="trail-backdrop" aria-hidden="true">
      {landscapes.map((landscape, index) => (
        <div className="trail-camera" data-trail-image={landscape} key={landscape}>
          <picture className="trail-camera-image">
            {landscape === 'crossing' && (
              <source media="(max-width: 640px)" srcSet="/media/tour/crossing-mobile.webp" />
            )}
            <img
              src={`/media/tour/${landscape}.webp`}
              alt=""
              width={1480}
              height={986}
              fetchPriority={index === 0 ? 'high' : 'low'}
              decoding="async"
            />
          </picture>
          <span className="trail-mist" />
        </div>
      ))}
    </div>
  );
}

export function TrailPassage({ scene }: { scene: 'ridge' | 'summit' }) {
  const ridge = scene === 'ridge';
  const title = ridge ? 'The ridge' : 'The summit';

  return (
    <section className="trail-passage" data-trail-scene={scene} aria-labelledby={scene + '-title'}>
      <div className="trail-stage-caption">
        <span className="tour-overline">{ridge ? '02 / The climb' : '03 / The overlook'}</span>
        <h2 id={scene + '-title'}>{title}</h2>
        <a href={ridge ? '#decision-system' : '#contact'} className="trail-scene-link">
          {ridge ? 'Continue to the decision system' : 'Continue to contact'}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="trail-scene-guide" aria-hidden="true">
        <ArrowDown size={16} /> Scroll to continue
      </div>
    </section>
  );
}
