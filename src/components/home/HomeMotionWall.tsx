/** Original twilight landscape with a quiet, repeating flyover sequence.
 *  Decorative aircraft and birds stay behind the portfolio's content.
 */
function FighterJet({ variant }: { variant: 'lead' | 'wing' }) {
  return (
    <div className={'twilight-jet twilight-jet--' + variant}>
      <div className="twilight-smoke" />
      <div className="twilight-smoke twilight-smoke--second" />
      <svg className="twilight-jet-silhouette" viewBox="0 0 64 26" fill="currentColor" focusable="false">
        <path d="M62 12.2 55.5 9.7 43 9.1 23 1.8 18 1.8 25.7 9.3 13.4 9.1 6.8 5 2.2 5 5.5 10.4 1.6 11.3 1.6 14.4 5.5 15.2 2.2 21 6.8 21 13.4 16.6 25.7 16.5 18 24 23 24 43 16.8 55.5 16 62 13.5 63 12.9Z" />
        <path d="M42 10.5 53 11.6 56 13 43 13.5Z" fill="#aebdc3" opacity=".65" />
      </svg>
    </div>
  );
}

function Bird({ position }: { position: 'lead' | 'upper' | 'lower' }) {
  return (
    <svg className={'twilight-bird twilight-bird--' + position} viewBox="0 0 32 20" fill="currentColor" focusable="false">
      <path className="twilight-bird-wing twilight-bird-wing--upper" d="M14.6 9.6Q10 2 1 .9Q8 5 10 10.8L15.5 12Z" />
      <path className="twilight-bird-wing twilight-bird-wing--lower" d="M15.5 11Q8 14 1 19Q11 17 17.2 13.1Z" />
      <path d="M10 10.4 15.4 9.1 21 9.5 24 8.3 27 9.8 31 10.5 27 11.5 22.7 11.6 18 13.2 11 12.3Z" />
    </svg>
  );
}

export function HomeMotionWall() {
  return (
    <div className="home-motion-wall" aria-hidden="true">
      <div className="twilight-airshow">
        <div className="twilight-jet-flight">
          <FighterJet variant="lead" />
          <FighterJet variant="wing" />
        </div>
        <div className="twilight-bird-flight">
          <Bird position="lead" />
          <Bird position="upper" />
          <Bird position="lower" />
        </div>
      </div>
    </div>
  );
}
