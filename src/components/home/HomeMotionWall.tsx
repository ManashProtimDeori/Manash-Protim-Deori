/** Twilight landscape with two photographic F-35As and an animated bird formation. */
function FighterJet({ variant }: { variant: 'lead' | 'wing' }) {
  return (
    <div className={'twilight-jet twilight-jet--' + variant}>
      <div className="twilight-smoke">
        <svg viewBox="0 0 600 64" preserveAspectRatio="none" focusable="false" aria-hidden="true">
          <defs>
            <linearGradient id={'vapor-' + variant} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f4e7dd" stopOpacity="0" />
              <stop offset=".24" stopColor="#eee6df" stopOpacity=".16" />
              <stop offset=".67" stopColor="#f4f1ea" stopOpacity=".43" />
              <stop offset="1" stopColor="#f9f8f5" stopOpacity=".88" />
            </linearGradient>
          </defs>
          <g fill={'url(#vapor-' + variant + ')'}>
            <path d="M0 5 C57 22 86 0 139 16 S219 8 274 19 S353 20 405 25 S491 23 600 31 L600 34 C520 36 464 43 404 40 S325 49 276 43 S185 61 134 49 S45 64 0 59Z" />
            <path opacity=".62" d="M0 22 Q60 13 111 29 T235 27 T350 32 T470 30 L600 32 L600 35 Q507 37 470 38 T345 41 T221 42 T109 46 Q53 35 0 49Z" />
          </g>
        </svg>
      </div>
      <img className="twilight-jet-photo" src="/portfolio/backgrounds/f35a-flight.webp" width={580} height={214} alt="" draggable={false} decoding="async" />
    </div>
  );
}

/** Feathered, articulated migratory-bird silhouette: separate wing surfaces
 *  pivot from the shoulders, with staggered beats across the three birds. */
function Bird({ position }: { position: 'lead' | 'upper' | 'lower' }) {
  const id = 'bird-' + position;
  return (
    <svg className={'twilight-bird twilight-bird--' + position} viewBox="0 0 138 92" focusable="false">
      <defs>
        <linearGradient id={id + '-wing'} x1=".25" y1="0" x2=".8" y2="1">
          <stop stopColor="#7c7770" /><stop offset=".48" stopColor="#575752" /><stop offset="1" stopColor="#252d31" />
        </linearGradient>
        <linearGradient id={id + '-body'} x1="0" y1="0" x2=".25" y2="1">
          <stop stopColor="#a7a095" /><stop offset=".48" stopColor="#746e64" /><stop offset="1" stopColor="#43433e" />
        </linearGradient>
      </defs>
      <g className="twilight-bird-wing twilight-bird-wing--upper">
        <path d="M72 42 C65 31 58 23 49 19 L29 10 4 2 13 10 23 16 13 12 25 23 36 29 26 26 38 37 49 43 61 47Z" fill={'url(#' + id + '-wing)'} stroke="#394044" strokeWidth=".75" />
        <path d="M61 40 Q39 20 16 9 M57 42 Q36 29 24 23 M52 43 Q38 35 30 29" stroke="#b2a89a" strokeOpacity=".43" fill="none" strokeWidth="1.1" strokeLinecap="round"/>
      </g>
      <path d="M43 44 25 36 34 47 26 56 47 51Z" fill="#434742"/>
      <path d="M37 44 C44 36 56 34 69 36 C84 36 89 42 95 44 C98 39 103 35 110 34 L121 34 Q128 34 130 40 L138 43 130 46 Q122 49 115 47 L97 52 Q81 58 66 57 C54 56 43 52 37 44Z" fill={'url(#' + id + '-body)'} stroke="#4b4943" strokeWidth=".8"/>
      <path d="M94 44 Q101 35 111 34 L121 34 Q128 34 130 40 L131 44 Q126 49 115 47 L99 52Z" fill="#293234" />
      <path d="M120 40 Q126 40 127 44 Q121 47 116 45 Q116 42 120 40Z" fill="#d7cfc1"/>
      <circle cx="125" cy="38" r="1.15" fill="#151e20"/>
      <path d="M129 40 138 43 130 46Z" fill="#454943"/>
      <g className="twilight-bird-wing twilight-bird-wing--lower">
        <path d="M68 45 C59 48 53 54 45 61 L25 74 3 88 14 86 29 78 16 88 35 82 47 75 36 84 55 77 Q73 64 80 51Z" fill={'url(#' + id + '-wing)'} stroke="#394044" strokeWidth=".85" />
        <path d="M67 50 Q43 73 12 85 M72 52 Q51 72 28 80 M75 53 Q62 70 44 77" stroke="#b3a99b" strokeOpacity=".48" strokeWidth="1.1" strokeLinecap="round" fill="none"/>
        <path d="M65 48 Q57 51 51 57 Q61 58 72 53Z" fill="#a29b8d" opacity=".65"/>
      </g>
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
