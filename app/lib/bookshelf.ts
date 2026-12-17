import catalog from "@/data/bookshelf.json"
import {
  HIGHLIGHT_THEMES,
  READWISE_SITE_TAG,
  type HighlightThemeId,
} from "./content-tags"

export type ShelfBook = {
  id: string
  title: string
  author: string
  cover: string
  highlightCount: number
}

export type ShelfHighlight = {
  id: string
  text: string
  bookId: string
  bookTitle: string
  author: string
  theme: HighlightThemeId
}

export type BookshelfCatalog = {
  fallback: boolean
  source: string
  updatedAt: string
  tag: string
  books: ShelfBook[]
  highlights: ShelfHighlight[]
}

const themeIds = new Set<string>(HIGHLIGHT_THEMES.map((theme) => theme.id))

export function getBookshelf(): BookshelfCatalog {
  const books = Array.isArray(catalog.books) ? catalog.books : []
  const highlights = Array.isArray(catalog.highlights) ? catalog.highlights : []
  const bookIds = new Set(books.map((book) => book.id))

  return {
    fallback: Boolean(catalog.fallback),
    source: catalog.source,
    updatedAt: catalog.updatedAt,
    tag: catalog.tag || READWISE_SITE_TAG,
    books: books.map((book) => ({
      id: book.id,
      title: book.title,
      author: book.author,
      cover: book.cover,
      highlightCount: book.highlightCount,
    })),
    highlights: highlights.flatMap((highlight) => {
      if (!bookIds.has(highlight.bookId) || !themeIds.has(highlight.theme)) return []
      return [
        {
          id: highlight.id,
          text: highlight.text,
          bookId: highlight.bookId,
          bookTitle: highlight.bookTitle,
          author: highlight.author,
          theme: highlight.theme as HighlightThemeId,
        },
      ]
    }),
  }
}

/** Readwise highlight shown on the homepage. Matched by id, then by quote and book. */
export const HOMEPAGE_HIGHLIGHT_ID = "1040291662"

const HOMEPAGE_HIGHLIGHT_TEXT =
  "Step 1: Wonder at something. Step 2: Invite others to wonder with you."

const HOMEPAGE_HIGHLIGHT_BOOK = "Steal Like an Artist"

export function homepageHighlight(highlights: ShelfHighlight[]) {
  const byId = highlights.find((item) => item.id === HOMEPAGE_HIGHLIGHT_ID)
  if (byId) return byId
  return highlights.find(
    (item) =>
      item.text.trim() === HOMEPAGE_HIGHLIGHT_TEXT &&
      item.bookTitle === HOMEPAGE_HIGHLIGHT_BOOK,
  )
}

export function highlightsByTheme(highlights: ShelfHighlight[]) {
  return HIGHLIGHT_THEMES.map((theme) => ({
    ...theme,
    highlights: highlights.filter((item) => item.theme === theme.id),
  })).filter((group) => group.highlights.length > 0)
}
