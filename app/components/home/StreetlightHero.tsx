import SkipIntro from "./SkipIntro"
import StreetlightIntroBoot from "./StreetlightIntroBoot"

const bootScript = `(function(){var el=document.getElementById("streetlight-hero");if(!el)return;try{var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;var seen=sessionStorage.getItem("dillon-does-intro")==="1";el.dataset.streetlight=reduce||seen?"done":"play";}catch(e){el.dataset.streetlight="done";}})();`

export default function StreetlightHero() {
  return (
    <section
      id="streetlight-hero"
      data-streetlight="done"
      suppressHydrationWarning
      className="streetlight-hero border-ink relative overflow-hidden border-b-[3px]"
      aria-labelledby="streetlight-title"
    >
      <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      <StreetlightIntroBoot />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <span className="bg-gold absolute top-[8%] left-[8%] h-1 w-1 rounded-full" />
        <span className="bg-gold absolute top-[14%] left-[22%] h-1 w-1 rounded-full" />
        <span className="bg-gold absolute top-[6%] left-[46%] h-1.5 w-1.5 rounded-full" />
        <span className="bg-gold absolute top-[18%] left-[63%] h-1 w-1 rounded-full" />
        <span className="bg-gold absolute top-[9%] right-[12%] h-1 w-1 rounded-full" />
      </div>
      <div className="relative grid h-[28rem] grid-cols-2 sm:h-[32rem] md:h-[34rem] lg:h-[36rem] xl:h-[38rem]">
        <Lamp side="left" />
        <Lamp side="right" />
      </div>
      <h1
        id="streetlight-title"
        className="pointer-events-none absolute inset-x-0 bottom-[7%] grid grid-cols-2"
      >
        <span className="street-word">Dillon</span>
        <span className="street-word">Does</span>
      </h1>
      <SkipIntro />
    </section>
  )
}

function Lamp({ side }: { side: "left" | "right" }) {
  const glow =
    side === "left" ? "lamp-glow lamp-glow-left" : "lamp-glow lamp-glow-right"
  const sideClass = side === "left" ? "street-lamp-left" : "street-lamp-right"

  return (
    <div
      className={`street-lamp ${sideClass} relative h-full`}
      aria-hidden="true"
    >
      <div className={`${glow} street-cone`} />
      <div className="street-pole" />
      <div className="street-arm" />
      <div className="street-hood" />
      <div className={`${glow} street-bulb`} />
    </div>
  )
}
