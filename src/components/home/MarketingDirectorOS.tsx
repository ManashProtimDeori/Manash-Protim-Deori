import { TourObject } from '../tour/TourObject';
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const modules = [
  {
    title: 'Proof',
    description: 'Claims tied to evidence, assumptions and limitations.',
    object: 'microscope' as const,
  },
  {
    title: 'Decisions',
    description: 'Signals translated into choices, trade-offs and action.',
    object: 'chess' as const,
  },
  {
    title: 'Measurement',
    description: 'Marketing variables connected to commercial economics.',
    object: 'gauge' as const,
  },
];

export const MarketingDirectorOS: React.FC = () => {
  return (
    <section id="decision-system" className="apple-section apple-os-section tour-stop">
      <div className="wide">
        <div className="apple-section-heading">
          <div>
            <span className="apple-kicker">Marketing Director OS</span>
            <h2>See how the thinking works.</h2>
            <p>Evidence, decision logic and measurement — connected as one operating system.</p>
          </div>
          <Link to="/director-os" className="apple-text-link">Open the system <ArrowUpRight /></Link>
        </div>

        <div className="apple-os-grid">
          {modules.map(module => (
            <Link to="/director-os" className="apple-os-card tour-exhibit" key={module.title}>
              <TourObject object={module.object} />
              <div className="tour-plaque">
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
