import type { Metadata } from "next"
import { getCabinet } from "../lib/cabinet"
import { MYMIND_PUBLIC_TAG } from "../lib/content-tags"

export const metadata: Metadata = {
  title: "Cabinet",
}

export default function CabinetPage() {
  const cabinet = getCabinet()

  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        Cabinet of Curiosities
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        Art, music, and design saves pulled off the shelf.
      </p>
      {cabinet.placeholder && (
        <p className="border-ink mt-4 max-w-2xl border-l-[6px] pl-4 text-base leading-relaxed">
          Sample cabinet. These drawn tiles stand in until mymind items tagged{" "}
          <strong>{MYMIND_PUBLIC_TAG}</strong> are saved at build time.
        </p>
      )}
      {cabinet.items.length === 0 ? (
        <p className="mt-8 text-lg">The cabinet is empty.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cabinet.items.map((item) => {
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
                  <div className="border-ink bg-gold font-display flex aspect-square items-end border-b-[3px] p-4 text-3xl font-semibold">
                    {item.title}
                  </div>
                )}
                <div className="p-4">
                  <h2 className="font-display text-2xl font-semibold">
                    {item.title}
                  </h2>
                  {item.note && (
                    <p className="mt-2 text-base leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </div>
              </>
            )

            return (
              <li key={item.id} className="badge overflow-hidden">
                {item.url ? (
                  <a
                    href={item.url}
                    rel="noreferrer noopener"
                    target="_blank"
                    className="hover:bg-gold block"
                  >
                    {body}
                  </a>
                ) : (
                  body
                )}
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
