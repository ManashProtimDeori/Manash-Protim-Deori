import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { EditButton } from '../editor/EditButton';
import { InlineEditable } from '../editor/InlineEditable';
import { TourObject } from '../tour/TourObject';
import { TrailScene } from '../tour/TrailScene';

const pillars = [
  { label: 'Strategy', title: 'Direction before scale', copy: 'Positioning, choices and growth priorities.', href: '/work', object: 'compass' },
  { label: 'Marketing', title: 'Markets into momentum', copy: 'Demand, brand and commercial systems.', href: '/work', object: 'broadcast' },
  { label: 'Analytics', title: 'Evidence into decisions', copy: 'Measurement, economics and decision models.', href: '/tools', object: 'prism' },
  { label: 'AI Systems', title: 'Ideas into working products', copy: 'Intelligence engines, automation and tools.', href: '/lab', object: 'processor' },
] as const;

export function Hero() {
  const { siteConfig, updateSiteConfig } = useData();

  return (
    <>
      <section className="trail-opening" data-trail-scene="crossing" aria-labelledby="home-title">
        <div className="trail-frame">
          <TrailScene scene="crossing" />
          <div className="trail-scene-progress" aria-hidden="true" />
        </div>
        <div className="tour-hero">
          <div className="tour-hero-inner">
            <div className="tour-hero-copy">
              <span className="tour-overline">Marketing · Analytics · AI systems</span>
              <div className="tour-hero-edit"><EditButton type="siteConfig" item={siteConfig} /></div>
              <h1 id="home-title">{siteConfig.name}</h1>
              <InlineEditable
                as="p"
                value={siteConfig.positioning}
                onSave={positioning => updateSiteConfig({ positioning })}
                className="tour-hero-premise"
              />
              <div className="tour-hero-actions">
                <a href="#root-crossing" className="tour-start">Begin the trek <ArrowDown size={17} aria-hidden="true" /></a>
                <Link to="/work">Explore work <ArrowUpRight size={15} aria-hidden="true" /></Link>
              </div>
              <p className="tour-hero-location">{siteConfig.location} · {siteConfig.openStatus}</p>
            </div>
          </div>
          <div className="tour-hero-utilities">
            <span>{siteConfig.tagline}</span>
            <div>
              <a href={import.meta.env.VITE_MARKETING_INTELLIGENCE_URL || 'https://marketing-intelligence-engine.vercel.app'}
                 target="_blank" rel="noreferrer">Open intelligence <ArrowUpRight size={14} aria-hidden="true" /></a>
              <Link to="/about">About</Link>
            </div>
          </div>
        </div>
        <div id="root-crossing" className="trail-crossing-stop">
          <div className="trail-stage-caption">
            <span className="tour-overline">01 / Trailhead</span>
            <h2>Living-root crossing</h2>
            <a href="#disciplines" className="trail-scene-link">
              Continue to portfolio stops <ArrowDown size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section id="disciplines" className="tour-stop tour-disciplines" aria-labelledby="disciplines-title">
        <div className="wide">
          <div className="tour-stop-heading">
            <span className="tour-overline">Trailhead · Khasi Hills, Meghalaya</span>
            <h2 id="disciplines-title">Four disciplines, one practice.</h2>
          </div>
          <div className="tour-pillar-grid">
            {pillars.map(pillar => (
              <Link to={pillar.href} className="tour-exhibit tour-pillar" key={pillar.label}>
                <TourObject object={pillar.object} />
                <div className="tour-plaque">
                  <span className="tour-overline">{pillar.label}</span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.copy}</p>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
