export const trailStops = [
  { id: 'root-crossing', name: 'Living-root crossing', label: 'The trailhead', exhibit: 'The portfolio', photo: 'crossing', focus: 0.72, profile: 0.4 },
  { id: 'forest-stream', name: 'Forest stream', label: 'Below the ridge', exhibit: 'Case studies', photo: 'stream', focus: 0.63, profile: -0.2 },
  { id: 'stone-ascent', name: 'Stone ascent', label: 'The climb', exhibit: 'Decision systems & tools', photo: 'ridge', focus: 0.64, profile: 1.0 },
  { id: 'cloud-plateau', name: 'Cloud plateau', label: 'Above the valley', exhibit: 'Writing & research', photo: 'plateau', focus: 0.67, profile: 1.8 },
  { id: 'waterfall-overlook', name: 'Waterfall overlook', label: 'The summit', exhibit: 'Continue exploring', photo: 'summit', focus: 0.58, profile: 2.1 },
] as const;

export const lastTrailStop = trailStops.length - 1;

export function getTrailFrame(position: number) {
  const from = Math.floor(position);
  const to = Math.min(lastTrailStop, from + 1);
  const fraction = position - from;
  const mix = Math.min(1, Math.max(0, (fraction - 0.34) / 0.57));
  const blend = mix * mix * (3 - 2 * mix);
  return { from, to, blend, forward: fraction * 0.63 };
}
