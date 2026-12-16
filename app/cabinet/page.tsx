import type { Metadata } from "next"
import {
  curiosityItems,
  gearByCategory,
  getCabinet,
  type CabinetItem,
} from "../lib/cabinet"
import { MYMIND_PUBLIC_TAG } from "../lib/content-tags"

export const metadata: Metadata = {
  title: "Cabinet",
}

export default function CabinetPage() {
  const cabinet = getCabinet()
  const gear = gearByCategory(cabinet.items)
  const curiosities = curiosityItems(cabinet.items)

  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        Cabinet of Curiosities
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        Art, music, and design saves pulled off the shelf, plus the gear behind
        the guitar covers.
      </p>
      {cabinet.placeholder && (
        <p className="border-ink mt-4 max-w-2xl border-l-[6px] pl-4 text-base leading-relaxed">
          Sample cabinet. These drawn tiles stand in until mymind items tagged{" "}
          <strong>{MYMIND_PUBLIC_TAG}</strong> are saved at build time.
        </p>
      )}

      <section id="gear" className="mt-12 scroll-mt-24">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          My gear
        </h2>
        <p className="mt-2 max-w-2xl text-lg leading-relaxed">
          Guitar covers get made at home. This is the rig.
        </p>
        {gear.length === 0 ? (
          <p className="mt-4 text-base">
            The home rig is on its way into this list.
          </p>
        ) : (
          <div className="mt-6 space-y-10">
            {gear.map((category) => (
              <div key={category.id}>
                <h3 className="font-display text-2xl font-semibold">
                  {category.label}
                </h3>
                {category.id === "pedalboard" ? (
                  <PedalChain items={category.items} />
                ) : (
                  <ItemGrid items={category.items} />
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="curiosities" className="mt-14 scroll-mt-24">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Curiosities
        </h2>
        {curiosities.length === 0 ? (
          <p className="mt-4 text-lg">Nothing else on the shelf yet.</p>
        ) : (
          <ItemGrid items={curiosities} />
        )}
      </section>
    </main>
  )
}

function PedalChain({ items }: { items: CabinetItem[] }) {
  return (
    <ol className="mt-4 flex flex-wrap items-stretch gap-y-4">
      {items.map((item, index) => (
        <li key={item.id} className="flex items-center">
          {index > 0 && (
            <span
              aria-hidden="true"
              className="text-ink px-2 text-2xl font-bold sm:px-3"
            >
              →
            </span>
          )}
          <div className="w-36 sm:w-40">
            <Tile item={item} compact />
          </div>
        </li>
      ))}
    </ol>
  )
}

function ItemGrid({ items }: { items: CabinetItem[] }) {
  return (
    <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.id}>
          <Tile item={item} />
        </li>
      ))}
    </ul>
  )
}

function Tile({
  item,
  compact = false,
}: {
  item: CabinetItem
  compact?: boolean
}) {
  const body = (
    <>
      {item.image ? (
        <img
          src={item.image}
          alt=""
          width={400}
          height={400}
          className="border-ink aspect-square w-full border-b-[3px] object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="border-ink bg-sand flex aspect-square flex-col items-center justify-center gap-3 border-b-[3px] p-4 text-center">
          <p className="font-display text-2xl leading-tight font-semibold">
            {item.title}
          </p>
          <p className="text-sm font-bold tracking-wide uppercase">
            Photo coming soon
          </p>
        </div>
      )}
      <div className={compact ? "p-2" : "p-4"}>
        <p
          className={`font-display font-semibold ${compact ? "text-base leading-tight" : "text-2xl"}`}
        >
          {item.title}
        </p>
        {item.note && !compact && (
          <p className="mt-2 text-base leading-relaxed">{item.note}</p>
        )}
      </div>
    </>
  )

  const className = "badge block h-full overflow-hidden"
  if (!item.url) return <article className={className}>{body}</article>
  return (
    <a
      href={item.url}
      rel="noreferrer noopener"
      target="_blank"
      className={`${className} hover:bg-gold`}
    >
      {body}
    </a>
  )
}
