export default function DaylightHero() {
  return (
    <section className="daylight-hero border-ink bg-sky-light relative overflow-hidden border-b-[3px]">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M0 34 C 28 40, 62 30, 100 36"
          fill="none"
          stroke="#332E26"
          strokeWidth="4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 44 C 28 50, 62 40, 100 46"
          fill="none"
          stroke="#332E26"
          strokeWidth="4"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <Cloud className="top-[5%] left-[3%] w-[38%] max-w-56" />
      <Cloud className="top-[4%] right-[4%] w-[30%] max-w-48" />
      <svg
        viewBox="0 0 64 64"
        preserveAspectRatio="xMidYMid meet"
        className="absolute top-[6%] left-[46%] h-auto w-12 sm:w-16 lg:w-20"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="22"
          fill="#FFDFA9"
          stroke="#332E26"
          strokeWidth="4"
        />
        <circle
          cx="32"
          cy="32"
          r="9"
          fill="#FFA23E"
          stroke="#332E26"
          strokeWidth="3"
        />
      </svg>
      <Pole className="top-[22%] left-[20%] h-[32%]" />
      <Pole className="top-[22%] left-[72%] h-[32%]" />
      <div className="relative flex h-[26rem] items-end px-4 pb-8 sm:h-[30rem] sm:px-6 md:h-[32rem] lg:h-[34rem] xl:h-[36rem]">
        <h1 className="font-display text-ink max-w-full text-5xl leading-none font-semibold tracking-tight sm:text-7xl">
          Dillon Coffman
        </h1>
      </div>
    </section>
  )
}

function Cloud({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 220 90"
      preserveAspectRatio="xMidYMid meet"
      className={`pointer-events-none absolute h-auto ${className}`}
      aria-hidden="true"
    >
      <g fill="#FFDFA9" stroke="#332E26" strokeWidth="6">
        <ellipse cx="110" cy="52" rx="78" ry="28" />
        <ellipse cx="68" cy="46" rx="40" ry="24" />
        <ellipse cx="154" cy="42" rx="46" ry="26" />
      </g>
    </svg>
  )
}

function Pole({ className }: { className: string }) {
  return (
    <div className={`bg-ink absolute w-[5px] ${className}`} aria-hidden="true">
      <span className="bg-ink absolute top-[36%] -left-[15px] h-[5px] w-9" />
      <span className="bg-ink absolute top-[68%] -left-[11px] h-[5px] w-7" />
    </div>
  )
}
