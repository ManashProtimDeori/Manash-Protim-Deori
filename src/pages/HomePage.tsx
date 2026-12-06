import { LifecycleCards } from '../features/lifecycle/Lifecycle';
import { Hero } from '../components/home/Hero';
import { SelectedAnalyticsWork } from '../components/home/SelectedAnalyticsWork';
import { MarketingDirectorOS } from '../components/home/MarketingDirectorOS';
import { FeaturedWork } from '../components/home/FeaturedWork';
import { InteractiveToolsPreview } from '../components/home/InteractiveToolsPreview';
import { SelectedWriting } from '../components/home/SelectedWriting';
import { ClosingCta } from '../components/home/ClosingCta';

function Landscape({ scene, label }: { scene: 'ridge' | 'summit'; label: string }) {
  return (
    <div className="tour-landscape">
      <img src={`/media/tour/${scene}.webp`} alt="" width={1440} height={960} loading="lazy" decoding="async" />
      <div className="wide"><span className="tour-overline">{label}</span></div>
    </div>
  );
}

export function HomePage() {
  return (
    <div className="tour-home">
      <Hero />
      <div className="tour-steps">
        <div id="case-studies" className="tour-stop tour-cases">
          <FeaturedWork />
          <LifecycleCards />
          <SelectedAnalyticsWork />
        </div>
        <Landscape scene="ridge" label="The ridge" />
        <MarketingDirectorOS />
        <InteractiveToolsPreview />
        <SelectedWriting />
        <Landscape scene="summit" label="The summit" />
        <ClosingCta />
      </div>
    </div>
  );
}
