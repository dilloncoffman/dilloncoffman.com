import type { Metadata } from "next"
import { getBookshelf, highlightsByTheme } from "../lib/bookshelf"
import { READWISE_SITE_TAG } from "../lib/content-tags"

export const metadata: Metadata = {
  title: "Bookshelf",
}

function countLabel(count: number) {
  return count === 1 ? "1 highlight" : `${count} highlights`
}

export default function BookshelfPage() {
  const shelf = getBookshelf()
  const groups = highlightsByTheme(shelf.highlights)

  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        Bookshelf
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        Books on the shelf, and a few lines worth keeping.
      </p>
      {shelf.fallback && (
        <p className="border-ink mt-4 max-w-2xl border-l-[6px] pl-4 text-base leading-relaxed">
          Sample shelf. These are public-domain lines standing in until Readwise
          highlights tagged <strong>{READWISE_SITE_TAG}</strong> are exported at
          build time.
        </p>
      )}
      {shelf.books.length === 0 ? (
        <p className="mt-8 text-lg">No books yet.</p>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shelf.books.map((book) => (
            <li key={book.id} className="badge overflow-hidden">
              {book.cover ? (
                <img
                  src={book.cover}
                  alt=""
                  width={200}
                  height={300}
                  className="border-ink aspect-[2/3] w-full border-b-[3px] object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="border-ink bg-gold font-display flex aspect-[2/3] items-end border-b-[3px] p-3 text-xl font-semibold">
                  {book.title}
                </div>
              )}
              <div className="p-3">
                <h2 className="font-display text-lg leading-tight font-semibold">
                  {book.title}
                </h2>
                <p className="mt-1 text-sm">{book.author}</p>
                <p className="mt-2 text-xs font-bold tracking-wide uppercase">
                  {countLabel(book.highlightCount)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {groups.length > 0 && (
        <div className="mt-14 space-y-12">
          {groups.map((group) => (
            <section key={group.id} className="space-y-4">
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {group.label}
              </h2>
              <ul className="space-y-4">
                {group.highlights.map((highlight) => (
                  <li key={highlight.id} className="badge p-5 sm:p-6">
                    <blockquote>
                      <p className="font-display text-xl leading-snug font-semibold sm:text-2xl">
                        “{highlight.text}”
                      </p>
                      <footer className="mt-3 text-sm font-bold sm:text-base">
                        {highlight.bookTitle}
                        {highlight.author ? ` · ${highlight.author}` : ""}
                      </footer>
                    </blockquote>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}
