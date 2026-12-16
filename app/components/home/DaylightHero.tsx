export default function DaylightHero() {
  return (
    <section className="border-ink bg-sky-light relative isolate min-h-[420px] overflow-hidden border-b-[3px] sm:min-h-[520px]">
      <svg
        viewBox="0 0 1200 640"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="day-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#87E0FF" />
            <stop offset="100%" stopColor="#96C3E5" />
          </linearGradient>
        </defs>
        <rect width="1200" height="640" fill="url(#day-sky)" />
        <g fill="#FFDFA9" stroke="#332E26" strokeWidth="6">
          <ellipse cx="250" cy="150" rx="108" ry="42" />
          <ellipse cx="330" cy="132" rx="64" ry="36" />
          <ellipse cx="180" cy="138" rx="52" ry="30" />
          <ellipse cx="860" cy="190" rx="90" ry="36" />
          <ellipse cx="940" cy="176" rx="48" ry="28" />
        </g>
        <g>
          <circle
            cx="620"
            cy="168"
            r="42"
            fill="#FFDFA9"
            stroke="#332E26"
            strokeWidth="6"
          />
          <circle
            cx="620"
            cy="168"
            r="16"
            fill="#FFA23E"
            stroke="#332E26"
            strokeWidth="5"
          />
        </g>
        <g fill="none" stroke="#332E26" strokeWidth="5" strokeLinecap="round">
          <path d="M0 230 Q 300 268 600 228 T 1200 240" />
          <path d="M0 278 Q 300 250 600 286 T 1200 270" />
        </g>
        <g stroke="#332E26" strokeWidth="7" strokeLinecap="round">
          <path d="M400 214 V 390" />
          <path d="M366 236 H 434" />
          <path d="M376 268 H 424" />
          <path d="M820 188 V 390" />
          <path d="M786 210 H 854" />
          <path d="M796 242 H 844" />
        </g>
      </svg>
      <div className="relative z-10 mx-auto flex min-h-[420px] max-w-6xl items-end px-4 pb-8 sm:min-h-[520px] sm:px-6 sm:pb-12">
        <h1 className="font-display text-ink text-5xl leading-none font-semibold tracking-tight sm:text-7xl">
          Dillon Coffman
        </h1>
      </div>
    </section>
  )
}
