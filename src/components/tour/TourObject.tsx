import type { CSSProperties } from 'react';

const sheets = {
  studio: ['compass', 'broadcast', 'prism', 'processor', 'lifecycle', 'press', 'bridge', 'calculator', 'chain', 'surveyor', 'radar', 'terrain'],
  cases: ['truck', 'harvest', 'civic', 'radio', 'globe', 'abacus', 'server', 'neural', 'constellation', 'microscope', 'notebook', 'experiment'],
  field: ['property', 'tower', 'document', 'phone', 'gauge', 'balance', 'gears', 'optics', 'aperture', 'funnel', 'chess', 'folio'],
} as const;

type ObjectName = (typeof sheets)[keyof typeof sheets][number];
const locations = new Map<ObjectName, { sheet: string; style: CSSProperties }>(
  Object.entries(sheets).flatMap(([sheet, names]) => names.map((name, index) => [
    name, { sheet, style: { left: `-${(index % 4) * 100}%`, top: `-${Math.floor(index / 4) * 100}%` } },
  ])),
);

const bySlug: Record<string, ObjectName> = {
  'hyderabad-political-intelligence': 'civic',
  'strategic-communications-meghalaya': 'radio',
  'india-commercial-ev-growth-advisory': 'truck',
  'canonical-competitive-strategy': 'chess',
  'olam-africa-growth-strategy': 'harvest',
  'marketing-intelligence-engine': 'server',
  'brand-unit-economics-simulator': 'abacus',
  'omnichannel-attribution-framework': 'chain',
  'quick-us-growth-strategy': 'globe',
  'autonomous-market-research-agent': 'neural',
  'strategic-positioning-matrix-engine': 'surveyor',
  'roi-calculator': 'calculator',
  'utm-builder': 'prism',
  'positioning-analyser': 'surveyor',
  'marketing-brief-generator': 'optics',
  'marketsignal-os': 'radar',
  'hillchain-twin': 'terrain',
  'drivetrain-gtm-intelligence-twin': 'gears',
  'agri-commercial-intelligence-engine': 'harvest',
  'mortgage-manufacturing-automation-os': 'property',
  'underwriting-decision-exception-router': 'chess',
  'mortgage-compliance-closing-control-tower': 'tower',
  'mortgage-document-intelligence-reconciliation-engine': 'document',
  'mortgage-product-pricing-scenario-orchestrator': 'balance',
  'borrower-voice-next-best-action-orchestrator': 'phone',
  'mortgage-quality-control-assurance-engine': 'gauge',
  'mortgage-capital-markets-matching-sandbox': 'chain',
  'mortgage-operations-economics-twin': 'gears',
  'fintech-enterprise-workflow-autonomy-os': 'neural',
  'post-search-marketing-funnel': 'funnel',
  'unit-economics-creative-constraint': 'balance',
  'agentic-marketing-workflows': 'neural',
  'goa-governance-2019-2026': 'folio',
  'algorithmic-market-intelligence': 'constellation',
  'incrementality-vs-attribution-decay': 'experiment',
  'interactive-signal-graph': 'constellation',
  'synthetic-persona-focus-group': 'microscope',
  'automated-sentiment-radar': 'radar',
  '01-media-efficiency': 'broadcast',
  '02-distribution-network': 'bridge',
  '03-market-investment': 'property',
};

const themes: [RegExp, ObjectName][] = [
  [/governance|public policy|government|compliance/, 'civic'],
  [/farm|agri|food|horticultur/, 'harvest'],
  [/electric vehicle|fleet|ev transition/, 'truck'],
  [/real estate|property|mortgage|housing/, 'property'],
  [/cost|economics|finance|payback|capital|attribution/, 'calculator'],
  [/automation|workflow|integration|operation|systems/, 'gears'],
  [/ai\b|algorithm|agent|comput|engineer|technical/, 'processor'],
  [/measurement|analysis|analytics|evidence|data/, 'prism'],
  [/marketing|campaign|brand|audience|communication/, 'broadcast'],
  [/strateg|market|consult|growth|management/, 'compass'],
  [/research|study|learn|school|degree|education/, 'microscope'],
  [/design|visual|creative|photo/, 'aperture'],
  [/writ|notebook|paper|read/, 'notebook'],
];

export function TourObject({ object, slug, subject, fallback = 'folio' }: {
  object?: ObjectName;
  slug?: string;
  subject?: string;
  fallback?: ObjectName;
}) {
  const curated = slug && Object.hasOwn(bySlug, slug) ? bySlug[slug] : undefined;
  const motif = object ?? curated
    ?? themes.find(([pattern]) => pattern.test(subject?.toLowerCase() ?? ''))?.[1] ?? fallback;

  const { sheet, style } = locations.get(motif)!;
  return (
    <span className="tour-object" data-object={motif} aria-hidden="true">
      <span className="tour-sprite">
        <img src={`/media/tour/objects-${sheet}.webp`} style={style} alt="" width="1440" height="900" loading="lazy" decoding="async" draggable={false} />
      </span>
    </span>
  );
}
