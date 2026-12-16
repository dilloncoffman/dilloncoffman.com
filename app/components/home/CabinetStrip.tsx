import Link from "next/link"
import { getCabinet } from "../../lib/cabinet"

export default function CabinetStrip() {
  const cabinet = getCabinet()
  const items = cabinet.items.slice(0, 4)
  if (items.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Cabinet
        </h2>
        <Link
          href="/cabinet"
          className="font-bold underline decoration-2 underline-offset-4"
        >
          Open the cabinet
        </Link>
      </div>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href="/cabinet"
              className="badge badge-link h-full overflow-hidden"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  width={400}
                  height={400}
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="bg-gold font-display flex aspect-square items-end p-3 text-lg font-bold">
                  {item.title}
                </span>
              )}
              <span className="block p-3">
                <span className="font-display block text-lg font-semibold">
                  {item.title}
                </span>
                {item.note && (
                  <span className="mt-1 line-clamp-3 block text-sm leading-snug">
                    {item.note}
                  </span>
                )}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
