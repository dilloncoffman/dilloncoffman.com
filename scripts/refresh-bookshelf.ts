import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import {
  HIGHLIGHT_THEMES,
  READWISE_SITE_TAG,
  type HighlightThemeId,
} from "../app/lib/content-tags"

type Tag = { name?: string }

type ExportHighlight = {
  id?: number
  text?: string
  is_deleted?: boolean
  tags?: Tag[]
}

type ExportBook = {
  user_book_id?: number
  title?: string
  author?: string | null
  cover_image_url?: string | null
  is_deleted?: boolean
  highlights?: ExportHighlight[]
}

type ExportPage = {
  results?: ExportBook[]
  nextPageCursor?: string | null
}

const MIN_IMAGE_BYTES = 400
const DATA_FILE = ["data", "bookshelf.json"] as const
const COVER_DIR = ["public", "bookshelf", "covers"] as const

function isCli(): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  return pathToFileURL(path.resolve(entry)).href === import.meta.url
}

function themeFor(tags: string[]): HighlightThemeId | null {
  const names = new Set(tags.map((tag) => tag.toLowerCase()))
  for (const theme of HIGHLIGHT_THEMES) {
    if (names.has(theme.tag)) return theme.id
  }
  return null
}

function tagNames(tags: Tag[] | undefined): string[] {
  return (tags ?? [])
    .map((tag) => tag.name?.trim() ?? "")
    .filter((name) => name.length > 0)
}

function extensionFor(bytes: Buffer, contentType: string): string {
  if (bytes.subarray(0, 8).toString("ascii").startsWith("\u0089PNG"))
    return "png"
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "jpg"
  if (bytes.subarray(0, 6).toString("ascii").startsWith("GIF")) return "gif"
  if (
    bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
    bytes.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp"
  }
  const head = bytes.subarray(0, 200).toString("utf8").trimStart().toLowerCase()
  if (head.startsWith("<svg") || head.includes("<svg")) return "svg"
  if (contentType.includes("png")) return "png"
  if (contentType.includes("webp")) return "webp"
  if (contentType.includes("gif")) return "gif"
  if (contentType.includes("svg")) return "svg"
  return "jpg"
}

async function downloadCover(
  fetchImpl: typeof fetch,
  url: string,
  id: string,
  dir: string,
): Promise<string | null> {
  const response = await fetchImpl(url)
  if (!response.ok) return null
  const bytes = Buffer.from(await response.arrayBuffer())
  if (bytes.length < MIN_IMAGE_BYTES) return null
  const ext = extensionFor(bytes, response.headers.get("content-type") ?? "")
  const filename = `${id}.${ext}`
  fs.writeFileSync(path.join(dir, filename), bytes)
  return `/bookshelf/covers/${filename}`
}

export async function refreshBookshelf(options: {
  build: boolean
  fetchImpl?: typeof fetch
  cwd?: string
}): Promise<"updated" | "skipped"> {
  const build = options.build
  const fetchImpl = options.fetchImpl ?? fetch
  const root = options.cwd ?? process.cwd()
  const token = process.env.READWISE_TOKEN?.trim()

  const finish = (message: string): "skipped" => {
    if (build) {
      console.warn(`Readwise refresh skipped: ${message}`)
      console.warn("Using the committed data/bookshelf.json fallback.")
      return "skipped"
    }
    throw new Error(message)
  }

  if (!token) {
    console.warn("Readwise refresh skipped: READWISE_TOKEN is not set.")
    console.warn(
      "Leaving the committed data/bookshelf.json and covers untouched.",
    )
    return "skipped"
  }

  try {
    const featured = loadFeaturedIds(root)
    if (featured.length === 0) {
      return finish("data/bookshelf-featured.json has no book ids.")
    }
    const featuredSet = new Set(featured)
    const committed = loadCommittedBookshelf(root)
    const books = await fetchExport(fetchImpl, token)
    const byId = new Map<string, ExportBook>()
    for (const book of books) {
      if (book.is_deleted || book.user_book_id == null) continue
      byId.set(String(book.user_book_id), book)
    }

    const coverDir = path.join(root, ...COVER_DIR)
    fs.mkdirSync(coverDir, { recursive: true })

    const shelfBooks = []
    const highlights = []

    for (const id of featured) {
      const book = byId.get(id)
      const existing = committed.books.find((item) => item.id === id)
      if (!book) {
        if (existing) {
          shelfBooks.push(existing)
          highlights.push(
            ...committed.highlights.filter((item) => item.bookId === id),
          )
        }
        continue
      }

      const title = book.title?.trim() || existing?.title || "Untitled"
      const author = book.author?.trim() || existing?.author || "Unknown"
      const liveHighlights = (book.highlights ?? []).filter(
        (highlight) => !highlight.is_deleted && highlight.text?.trim(),
      )
      let cover = existingCover(coverDir, id) ?? existing?.cover ?? ""
      if (!cover && book.cover_image_url) {
        try {
          cover =
            (await downloadCover(
              fetchImpl,
              book.cover_image_url,
              id,
              coverDir,
            )) ?? ""
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error)
          console.warn(`Cover download failed for ${id}: ${message}`)
        }
      }

      shelfBooks.push({
        id,
        title,
        author,
        cover,
        highlightCount: liveHighlights.length,
      })

      for (const highlight of liveHighlights) {
        const names = tagNames(highlight.tags)
        const tagged = names.some(
          (name) => name.toLowerCase() === READWISE_SITE_TAG,
        )
        if (!tagged || highlight.id == null || !featuredSet.has(id)) continue
        const theme = themeFor(names)
        if (!theme) continue
        highlights.push({
          id: String(highlight.id),
          text: highlight.text!.trim(),
          bookId: id,
          bookTitle: title,
          author,
          theme,
        })
      }
    }

    const catalog = {
      fallback: false,
      source:
        'Fetched from the Readwise export API. Only highlights tagged "site", and only the books in data/bookshelf-featured.json.',
      updatedAt: new Date().toISOString(),
      tag: READWISE_SITE_TAG,
      books: shelfBooks,
      highlights,
    }
    const dataFile = path.join(root, ...DATA_FILE)
    fs.mkdirSync(path.dirname(dataFile), { recursive: true })
    fs.writeFileSync(dataFile, JSON.stringify(catalog, null, 2) + "\n")
    console.log(
      `Wrote ${shelfBooks.length} books and ${highlights.length} tagged highlights to data/bookshelf.json.`,
    )
    return "updated"
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return finish(message)
  }
}

function loadFeaturedIds(root: string): string[] {
  const file = path.join(root, "data", "bookshelf-featured.json")
  if (!fs.existsSync(file)) return []
  const body = JSON.parse(fs.readFileSync(file, "utf8")) as { ids?: unknown[] }
  return (body.ids ?? []).map((id) => String(id)).filter((id) => id.length > 0)
}

function loadCommittedBookshelf(root: string): {
  books: {
    id: string
    title: string
    author: string
    cover: string
    highlightCount: number
  }[]
  highlights: {
    id: string
    text: string
    bookId: string
    bookTitle: string
    author: string
    theme: HighlightThemeId
  }[]
} {
  const file = path.join(root, "data", "bookshelf.json")
  if (!fs.existsSync(file)) return { books: [], highlights: [] }
  const body = JSON.parse(fs.readFileSync(file, "utf8")) as {
    books?: {
      id: string
      title: string
      author: string
      cover: string
      highlightCount: number
    }[]
    highlights?: {
      id: string
      text: string
      bookId: string
      bookTitle: string
      author: string
      theme: HighlightThemeId
    }[]
  }
  return {
    books: body.books ?? [],
    highlights: body.highlights ?? [],
  }
}

function existingCover(dir: string, id: string): string | null {
  for (const ext of ["webp", "jpg", "jpeg", "png", "gif", "svg"]) {
    const filename = `${id}.${ext}`
    if (fs.existsSync(path.join(dir, filename))) {
      return `/bookshelf/covers/${filename}`
    }
  }
  return null
}

async function fetchExport(
  fetchImpl: typeof fetch,
  token: string,
): Promise<ExportBook[]> {
  const books: ExportBook[] = []
  let cursor: string | null = null

  for (let page = 0; page < 40; page++) {
    const url = new URL("https://readwise.io/api/v2/export/")
    if (cursor) url.searchParams.set("pageCursor", cursor)
    const response = await fetchImpl(url, {
      headers: { Authorization: `Token ${token}` },
    })
    if (!response.ok) {
      throw new Error(`Readwise export returned ${response.status}.`)
    }
    const body = (await response.json()) as ExportPage
    books.push(...(body.results ?? []))
    cursor = body.nextPageCursor ?? null
    if (!cursor) break
  }

  return books
}

if (isCli()) {
  const build = process.argv.includes("--build")
  refreshBookshelf({ build }).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
