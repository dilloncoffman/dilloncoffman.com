import fs from "node:fs"
import path from "node:path"
import { Client } from "@notionhq/client"
import { NotionToMarkdown } from "notion-to-md"

/**
 * One-time (or occasional) export of the Notion blog into content/blog.
 * The site does not call Notion when it runs.
 *
 *   NOTION_KEY=secret_... npm run export:notion
 *
 * Share the Blog database with the integration first.
 * Slugs match the live /blog/p/:slug links with the erroneous "p/" prefix
 * removed, so /blog/p/New-Ground keeps redirecting to /blog/New-Ground.
 */

const DEFAULT_DATABASE_ID = "4e0d9a44-bfe6-496a-bdd3-f90028c52026"
const notionKey = process.env.NOTION_KEY
const databaseId = process.env.NOTION_DATABASE_ID || DEFAULT_DATABASE_ID

if (!notionKey) {
  console.error(
    [
      "NOTION_KEY is not set, so this script cannot read Notion.",
      "Create an integration at https://www.notion.so/my-integrations,",
      "share the Blog database with it, then run:",
      "  NOTION_KEY=secret_... npm run export:notion",
    ].join("\n"),
  )
  process.exit(1)
}

type RichText = { plain_text?: string }
type NotionProperty = {
  type?: string
  date?: { start?: string | null } | null
  rich_text?: RichText[]
  title?: RichText[]
  url?: string | null
}
type NotionPage = {
  id: string
  url: string
  object: string
  cover:
    | { type: "external"; external?: { url?: string } }
    | { type: "file"; file?: { url?: string } }
    | null
  properties: Record<string, NotionProperty>
}

const notion = new Client({ auth: notionKey })
const n2m = new NotionToMarkdown({ notionClient: notion })

function plain(property: NotionProperty | undefined): string {
  const chunks = property?.rich_text ?? property?.title ?? []
  return chunks
    .map((chunk) => chunk.plain_text ?? "")
    .join("")
    .trim()
}

function yamlQuote(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`
}

/** Same slug notion-on-next derived from page.url, without the leading "p/". */
export function slugFromNotionUrl(pageUrl: string): string {
  const legacy = pageUrl
    .split("/")
    .slice(3)
    .join("/")
    .split("-")
    .slice(0, -1)
    .join("-")
  const withoutPrefix = legacy.replace(/^p\//, "")
  return withoutPrefix || legacy || "post"
}

function extensionFor(contentType: string, url: string): string {
  const fromType: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
    "video/quicktime": ".mov",
  }
  if (fromType[contentType.split(";")[0].trim()]) {
    return fromType[contentType.split(";")[0].trim()]
  }
  const pathname = new URL(url).pathname
  const ext = path.extname(pathname).toLowerCase()
  if (ext && ext.length <= 5) return ext
  return ".bin"
}

/** Image and file URLs embedded in the page, plus any Notion-hosted file URL. */
function collectAssetUrls(markdown: string): string[] {
  const urls = new Set<string>()
  const patterns = [
    /!\[[^\]]*\]\((https?:\/\/[^)\s]+)/g,
    /\b(?:src|poster)\s*=\s*["'](https?:\/\/[^"']+)["']/g,
  ]
  for (const pattern of patterns) {
    for (const match of markdown.matchAll(pattern)) urls.add(match[1])
  }
  for (const match of markdown.matchAll(/https?:\/\/[^\s)"']+/g)) {
    const url = match[0]
    if (/amazonaws\.com|prod-files|notion-static|notion\.so/i.test(url)) {
      urls.add(url)
    }
  }
  return [...urls]
}

async function downloadAsset(
  url: string,
  destDir: string,
  stem: string,
): Promise<string> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Download failed (${response.status}) for ${url}`)
  }
  const ext = extensionFor(response.headers.get("content-type") ?? "", url)
  const filename = `${stem}${ext}`
  fs.writeFileSync(
    path.join(destDir, filename),
    Buffer.from(await response.arrayBuffer()),
  )
  return filename
}

async function main() {
  const pages: NotionPage[] = []
  let cursor: string | undefined

  do {
    const response = await notion.databases.query({
      database_id: databaseId,
      start_cursor: cursor,
      sorts: [{ property: "Date", direction: "descending" }],
    })
    for (const result of response.results) {
      if (result.object === "page" && "url" in result && "properties" in result) {
        pages.push(result as NotionPage)
      }
    }
    cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined
  } while (cursor)

  const blogDir = path.join(process.cwd(), "content", "blog")
  const publicBlog = path.join(process.cwd(), "public", "blog")
  fs.mkdirSync(blogDir, { recursive: true })

  let written = 0
  for (const page of pages) {
    const title = plain(page.properties.Name) || "Untitled"
    const slug = slugFromNotionUrl(page.url)
    const date = page.properties.Date?.date?.start?.slice(0, 10) ?? ""
    const mdBlocks = await n2m.pageToMarkdown(page.id)
    const rendered = n2m.toMarkdownString(mdBlocks)
    let markdown = typeof rendered === "string" ? rendered : rendered.parent

    const assetDir = path.join(publicBlog, slug)
    fs.mkdirSync(assetDir, { recursive: true })

    const urls = collectAssetUrls(markdown)

    let index = 1
    for (const url of urls) {
      const filename = await downloadAsset(url, assetDir, `image-${index}`)
      markdown = markdown.split(url).join(`/blog/${slug}/${filename}`)
      index += 1
    }

    if (/amazonaws\.com|prod-files-secure|notion-static/i.test(markdown)) {
      throw new Error(
        `content/blog/${slug}.md still points at a remote Notion file. Those URLs expire, so the export stopped instead of leaving a hotlink.`,
      )
    }

    let coverPath = ""
    const coverUrl =
      page.cover?.type === "external"
        ? page.cover.external?.url
        : page.cover?.type === "file"
          ? page.cover.file?.url
          : undefined
    if (coverUrl) {
      const filename = await downloadAsset(coverUrl, assetDir, "cover")
      coverPath = `/blog/${slug}/${filename}`
    }

    const readingFromNotion = plain(page.properties["Estimated Reading Time"])
    const words = markdown.trim().split(/\s+/).filter(Boolean).length
    const minutes = Math.max(1, Math.round(words / 200))
    const readingTime = readingFromNotion || `${minutes} minute read`
    const description = plain(page.properties.Description)
    const coverCreditName = plain(page.properties["Cover Credit"])
    const coverCreditLink = page.properties["Cover Credit Link"]?.url ?? ""

    const frontmatter = [
      "---",
      `title: ${yamlQuote(title)}`,
      `date: ${yamlQuote(date)}`,
      `readingTime: ${yamlQuote(readingTime)}`,
    ]
    if (description) frontmatter.push(`description: ${yamlQuote(description)}`)
    if (coverPath) frontmatter.push(`cover: ${yamlQuote(coverPath)}`)
    if (coverCreditName) {
      frontmatter.push(`coverCreditName: ${yamlQuote(coverCreditName)}`)
    }
    if (coverCreditLink) {
      frontmatter.push(`coverCreditLink: ${yamlQuote(coverCreditLink)}`)
    }
    frontmatter.push("---", "")

    fs.writeFileSync(
      path.join(blogDir, `${slug}.md`),
      frontmatter.join("\n") + markdown.trim() + "\n",
    )
    written += 1
    console.log(`Wrote content/blog/${slug}.md`)
  }

  console.log(`Exported ${written} posts from Notion database ${databaseId}.`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
