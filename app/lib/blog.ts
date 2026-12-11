import fs from "node:fs"
import path from "node:path"
import matter from "gray-matter"

export type Post = {
  slug: string
  title: string
  date: string
  readingTime: string
  cover?: string
  coverCreditName?: string
  coverCreditLink?: string
  content: string
}

const BLOG_DIR = path.join(process.cwd(), "content/blog")

function asString(value: unknown): string | undefined {
  if (value == null) return undefined
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  const text = String(value).trim()
  return text.length > 0 ? text : undefined
}

function readPost(slug: string): Post {
  const raw = fs.readFileSync(path.join(BLOG_DIR, `${slug}.md`), "utf8")
  const { data, content } = matter(raw)
  const title = asString(data.title) ?? slug
  const date = asString(data.date) ?? ""

  return {
    slug,
    title,
    date: date.slice(0, 10),
    readingTime: asString(data.readingTime) ?? "",
    cover: asString(data.cover),
    coverCreditName: asString(data.coverCreditName),
    coverCreditLink: asString(data.coverCreditLink),
    content,
  }
}

let postsCache: Post[] | null = null

export function getAllPosts(): Post[] {
  if (postsCache) return postsCache

  postsCache = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => readPost(file.replace(/\.md$/, "")))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

  return postsCache
}

export function getPost(slug: string): Post | undefined {
  const filePath = path.join(BLOG_DIR, `${slug}.md`)
  if (!fs.existsSync(filePath)) return undefined
  return readPost(slug)
}
