import Link from "next/link"
import { getBookshelf, homepageHighlight } from "../../lib/bookshelf"

export default function ShelfStrip() {
  const shelf = getBookshelf()
  const books = shelf.books.slice(0, 6)
  const highlight = homepageHighlight(shelf.highlights)
  if (books.length === 0 && !highlight) return null

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          On the shelf
        </h2>
        <Link
          href="/bookshelf"
          className="font-bold underline decoration-2 underline-offset-4"
        >
          All books
        </Link>
      </div>
      {books.length > 0 && (
        <ul className="flex gap-4 overflow-x-auto pb-3">
          {books.map((book) => (
            <li key={book.id} className="w-28 shrink-0 sm:w-36">
              <Link
                href="/bookshelf"
                className="badge block overflow-hidden p-0"
              >
                {book.cover ? (
                  <img
                    src={book.cover}
                    alt={`Cover of ${book.title} by ${book.author}`}
                    width={200}
                    height={300}
                    className="aspect-[2/3] w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <span className="bg-gold font-display flex aspect-[2/3] items-end p-2 text-sm font-bold">
                    {book.title}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {highlight && (
        <blockquote className="badge p-4 sm:p-6">
          <p className="font-display text-xl leading-snug font-semibold sm:text-2xl">
            “{highlight.text}”
          </p>
          <footer className="mt-3 text-sm font-bold sm:text-base">
            {highlight.bookTitle}
            {highlight.author ? ` · ${highlight.author}` : ""}
          </footer>
        </blockquote>
      )}
    </section>
  )
}
