import { LifecycleCards } from '../features/lifecycle/Lifecycle';
import { Hero } from '../components/home/Hero';
import { SelectedAnalyticsWork } from '../components/home/SelectedAnalyticsWork';
import { MarketingDirectorOS } from '../components/home/MarketingDirectorOS';
import { FeaturedWork } from '../components/home/FeaturedWork';
import { InteractiveToolsPreview } from '../components/home/InteractiveToolsPreview';
import { SelectedWriting } from '../components/home/SelectedWriting';
import { ClosingCta } from '../components/home/ClosingCta';
import { TrailPassage } from '../components/tour/TrailScene';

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
        <TrailPassage scene="ridge" />
        <MarketingDirectorOS />
        <InteractiveToolsPreview />
        <SelectedWriting />
        <TrailPassage scene="summit" />
        <ClosingCta />
      </div>
    </div>
  );
}
