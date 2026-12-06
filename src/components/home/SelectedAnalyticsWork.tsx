import { TourObject } from '../tour/TourObject';
import React from 'react';
import { ArrowUpRight, Download } from 'lucide-react';
import './SelectedAnalyticsWork.css';

const assetRoot = '/portfolio/assets/';
const cases = [
  {
    id: '01-media-efficiency',
    category: 'Marketing analytics · Slide reconstruction',
    title: 'Omnichannel Media Efficiency',
    metric: '57%',
    metricLabel: 'reported reduction in CPM',
    description: 'Budget reallocation and executive reporting across an anonymized INR 20M omnichannel portfolio. A reconstructed before-and-after slide demonstrates the decision narrative.',
    primary: 2,
    slides: [
      { number: 1, label: 'Before · deliberately cluttered mock source', alt: 'Raw table and overlapping chart series in an intentionally cluttered reconstruction' },
      { number: 2, label: 'After · executive decision slide', alt: 'Reconstructed slide with CPM reduction bridge and sorted channel comparison' },
      { number: 3, label: 'Critique · rubric and corrections', alt: 'Slide reconstruction critique with flaw, correction and acceptance test' },
    ],
    critique: ['Replaced the generic heading with an action title and measurable outcome.', 'Separated CPM from spend share and reconciled the illustrative bridge.', 'Reduced visual noise and sorted channels by decision relevance.'],
    method: 'CPM = spend / impressions × 1,000. USD equivalents use an illustrative INR 83 per USD; channel breakdowns and the driver bridge are synthetic.',
    datasets: [{ name: 'Channel model CSV', file: 'media-channel-model.csv' }],
  },
  {
    id: '02-distribution-network',
    category: 'Operations analytics · Statistical reasoning',
    title: 'Distribution Network Optimization',
    metric: '4,500+',
    metricLabel: 'records analyzed in the original project',
    description: 'A public distribution network study using DMAIC, simulation, cost optimization and sensitivity analysis. The reconstruction focuses on variance, risk and break-even decisions.',
    primary: 1,
    slides: [
      { number: 1, label: 'Diagnosis · sensitivity and tail risk', alt: 'Tornado sensitivity analysis and simulated delivery lead-time percentile distribution' },
      { number: 2, label: 'Decision · cost crossover and pilot trigger', alt: 'Cost curves comparing network models and annotated break-even point' },
    ],
    critique: ['Ranked one-at-a-time cost shocks by their magnitude.', 'Made percentile and whisker definitions explicit; highlighted P90 risk.', 'Replaced unconditional savings with a modeled crossover and pilot trigger.'],
    method: 'The cost functions and simulated lead times are reproducible illustrative inputs, not the original government records or observed project outcomes.',
    datasets: [{ name: 'Cost model CSV', file: 'distribution-model.csv' }, { name: 'Simulated lead times CSV', file: 'simulated-lead-times.csv' }],
  },
  {
    id: '03-market-investment',
    category: 'Commercial strategy · Investment storytelling',
    title: 'Real Estate Investment Thesis',
    metric: '+20%',
    metricLabel: 'reported increase in attributed sales volume',
    description: 'Investor pitch materials and rental-yield guides for a residential portfolio, reconstructed as a micro-market screen and an auditable three-scenario return model.',
    primary: 1,
    slides: [
      { number: 1, label: 'Market screening · yield and appreciation', alt: 'Bubble chart comparing twelve fictional residential micro-markets' },
      { number: 2, label: 'Scenario scorecard · downside to upside', alt: 'Investment scenario comparison of net yield, internal rate of return and payback' },
      { number: 3, label: 'Cash flow · reproducible base case', alt: 'Base-case annual cash flow and year-five proceeds used for IRR' },
    ],
    critique: ['Replaced dense market comparisons with a directly labeled quadrant chart.', 'Separated yield, appreciation, IRR and rental-only payback.', 'Included the cash-flow assumptions behind the financial scorecard.'],
    method: 'The twelve market observations and financial scenarios are illustrative, normalized to a common initial investment; they are not property valuations or historical returns.',
    datasets: [{ name: 'Market screen CSV', file: 'micro-market-screen.csv' }, { name: 'Cash flows CSV', file: 'investment-cash-flows.csv' }],
  },
];

export const SelectedAnalyticsWork: React.FC<{ trail?: boolean }> = ({ trail = false }) => (
  <section id="selected-analytics-work" className="apple-section selected-analytics" aria-labelledby="selected-analytics-heading">
    <div className="wide">
      <div className="apple-section-heading selected-analytics-heading">
        <div>
          <span className="apple-kicker">Selected work · Executive analytics</span>
          <h2 id="selected-analytics-heading">Data into decisions.</h2>
          <p>Three case studies across marketing, operations and commercial strategy — with editable PowerPoint presentations, analytical reasoning and design critique.</p>
        </div>
      </div>
      <div className="selected-analytics-grid">
        {cases.map((item) => {
          const primary = item.slides.find(slide => slide.number === item.primary)!;
          const primaryPath = assetRoot + item.id + '/slide-' + primary.number + '.png';
          return (
            <article key={item.id} className="selected-analytics-card tour-exhibit">
              {!trail && (
                <a className="selected-analytics-cover" href={primaryPath} target="_blank" rel="noopener noreferrer" aria-label={'Open full-size slide: ' + item.title}>
                  <TourObject slug={item.id} />
                  <span className="selected-analytics-expand" aria-hidden="true"><ArrowUpRight size={15} /></span>
                </a>
              )}
              <div className="selected-analytics-body tour-plaque">
                <span className="selected-analytics-category">{item.category}</span>
                <h3>{item.title}</h3>
                <div className="selected-analytics-metric"><strong>{item.metric}</strong><span>{item.metricLabel}</span></div>
                <p>{item.description}</p>
                <a className="selected-analytics-download" href={assetRoot + item.id + '.pptx'} download>
                  <Download size={15} aria-hidden="true" /> Download PowerPoint <span>· {item.slides.length} slides</span>
                </a>
                {trail && (
                  <a className="selected-analytics-slide-link" href={primaryPath} target="_blank" rel="noopener noreferrer">
                    View case study slide <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                )}
                <details className="selected-analytics-details">
                  <summary>{item.id === '01-media-efficiency' ? 'Compare before & after · critique' : 'View slides · methods & critique'}</summary>
                  <div className="selected-analytics-slides">
                    {item.slides.map(slide => {
                      const url = assetRoot + item.id + '/slide-' + slide.number + '.png';
                      return <figure key={slide.number}>
                        <a href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt={slide.alt} width={1600} height={900} loading="lazy" decoding="async" /></a>
                        <figcaption>{slide.label}</figcaption>
                      </figure>;
                    })}
                  </div>
                  <h4>Design & analytical critique</h4>
                  <ol>{item.critique.map(point => <li key={point}>{point}</li>)}</ol>
                  <h4>Methodology & data</h4>
                  <p>{item.method}</p>
                  <div className="selected-analytics-data">{item.datasets.map(data => <a key={data.file} href={assetRoot + data.file} download>{data.name} <Download size={12} aria-hidden="true" /></a>)}</div>
                </details>
              </div>
            </article>
          );
        })}
      </div>
      <p className="selected-analytics-disclosure">Portfolio reconstructions based on professional project experience. Entities are anonymized; reported project achievements are distinguished from illustrative chart data and scenario assumptions. No confidential client records are included.</p>
    </div>
  </section>
);
