import SkipIntro from "./SkipIntro"
import StreetlightIntroBoot from "./StreetlightIntroBoot"

const bootScript = `(function(){var el=document.getElementById("streetlight-hero");if(!el)return;try{var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var seen=sessionStorage.getItem("dillon-does-intro")==="1";el.dataset.streetlight=reduce||seen?"done":"play";}catch(e){el.dataset.streetlight="done";}})();`

export default function StreetlightHero() {
  return (
    <section
      id="streetlight-hero"
      data-streetlight="done"
      suppressHydrationWarning
      className="streetlight-hero border-ink relative isolate min-h-[520px] overflow-hidden border-b-[3px] sm:min-h-[640px]"
      aria-labelledby="streetlight-title"
    >
      <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      <StreetlightIntroBoot />
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="night-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#14264A" />
            <stop offset="100%" stopColor="#1B3E78" />
          </linearGradient>
          <linearGradient id="cone-light" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFA23E" stopOpacity="0.95" />
            <stop offset="42%" stopColor="#FFA23E" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFA23E" stopOpacity="0.02" />
          </linearGradient>
          <radialGradient id="bulb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFDFA9" />
            <stop offset="55%" stopColor="#FFA23E" />
            <stop offset="100%" stopColor="#FFA23E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1200" height="720" fill="url(#night-sky)" />
        <g fill="#FFDFA9">
          <circle cx="90" cy="70" r="2.5" />
          <circle cx="210" cy="140" r="2" />
          <circle cx="480" cy="60" r="2.2" />
          <circle cx="620" cy="120" r="1.8" />
          <circle cx="760" cy="48" r="2.4" />
          <circle cx="980" cy="96" r="2" />
          <circle cx="1110" cy="160" r="2.2" />
        </g>
        <polygon
          className="lamp-glow lamp-glow-left"
          points="300,130 90,700 510,700"
          fill="url(#cone-light)"
        />
        <polygon
          className="lamp-glow lamp-glow-right"
          points="900,130 690,700 1110,700"
          fill="url(#cone-light)"
        />
        <g fill="none" strokeLinecap="round">
          <path
            d="M150 680 V210 Q150 78 300 88"
            stroke="#332E26"
            strokeWidth="22"
          />
          <path
            d="M150 680 V210 Q150 78 300 88"
            stroke="#EAD9A8"
            strokeWidth="12"
          />
          <path
            d="M1050 680 V210 Q1050 78 900 88"
            stroke="#332E26"
            strokeWidth="22"
          />
          <path
            d="M1050 680 V210 Q1050 78 900 88"
            stroke="#EAD9A8"
            strokeWidth="12"
          />
        </g>
        <rect x="276" y="62" width="48" height="20" rx="4" fill="#332E26" />
        <rect x="876" y="62" width="48" height="20" rx="4" fill="#332E26" />
        <circle cx="300" cy="96" r="18" fill="#332E26" />
        <circle cx="900" cy="96" r="18" fill="#332E26" />
        <circle
          className="lamp-glow lamp-glow-left"
          cx="300"
          cy="96"
          r="28"
          fill="url(#bulb-glow)"
        />
        <circle
          className="lamp-glow lamp-glow-right"
          cx="900"
          cy="96"
          r="28"
          fill="url(#bulb-glow)"
        />
        <circle
          className="lamp-glow lamp-glow-left"
          cx="300"
          cy="98"
          r="8"
          fill="#FFDFA9"
        />
        <circle
          className="lamp-glow lamp-glow-right"
          cx="900"
          cy="98"
          r="8"
          fill="#FFDFA9"
        />
      </svg>
      <div className="relative z-10 mx-auto flex min-h-[520px] max-w-6xl items-end px-4 pb-12 sm:min-h-[640px] sm:px-6 sm:pb-16">
        <h1
          id="streetlight-title"
          className="font-display grid w-full grid-cols-2 gap-2 text-center text-5xl leading-none font-black tracking-tight sm:text-7xl md:text-8xl"
        >
          <span className="street-word">Dillon</span>
          <span className="street-word">Does</span>
        </h1>
      </div>
      <SkipIntro />
    </section>
  )
}
