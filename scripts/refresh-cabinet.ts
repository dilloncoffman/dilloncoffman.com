import { createHmac } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { MYMIND_PUBLIC_TAG } from "../app/lib/content-tags"

type MymindContent = { body?: string; type?: string } | string

type MymindObject = {
  id?: string
  title?: string
  summary?: string
  url?: string
  source?: { url?: string }
  tags?: { name?: string }[]
  notes?: { content?: MymindContent }[]
}

const API = "https://api.mymind.com"
const MIN_IMAGE_BYTES = 400
const DATA_FILE = ["data", "cabinet.json"] as const
const IMAGE_DIR = ["public", "cabinet", "images"] as const

function isCli(): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  return pathToFileURL(path.resolve(entry)).href === import.meta.url
}

function base64url(input: Buffer | string): string {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(input)
  return buffer.toString("base64url")
}

/**
 * mymind signs a short-lived JWT with the access key.
 * Header: alg HS256, kid.
 * Claims: path, method, iat, exp.
 * https://access.mymind.com/api/authentication
 */
function signRequest(
  kid: string,
  secret: string,
  requestPath: string,
  method: string,
) {
  const header = base64url(JSON.stringify({ alg: "HS256", kid }))
  const issued = Math.floor(Date.now() / 1000)
  const payload = base64url(
    JSON.stringify({
      path: requestPath,
      method,
      iat: issued,
      exp: issued + 300,
    }),
  )
  const data = `${header}.${payload}`
  const key = Buffer.from(secret, "base64")
  const signature = createHmac("sha256", key).update(data).digest("base64url")
  return `${data}.${signature}`
}

function plainText(value: string): string {
  return value
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/[#>*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function noteFrom(content: MymindContent | undefined): string {
  if (!content) return ""
  if (typeof content === "string") return plainText(content)
  if (typeof content.body === "string") return plainText(content.body)
  return ""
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

async function mymindGet(
  fetchImpl: typeof fetch,
  kid: string,
  secret: string,
  requestPath: string,
  search = "",
): Promise<Response> {
  const token = signRequest(kid, secret, requestPath, "GET")
  return fetchImpl(`${API}${requestPath}${search}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "User-Agent": "dilloncoffman.com/1.0",
    },
    redirect: "follow",
  })
}

export async function refreshCabinet(options: {
  build: boolean
  fetchImpl?: typeof fetch
  cwd?: string
}): Promise<"updated" | "skipped"> {
  const build = options.build
  const fetchImpl = options.fetchImpl ?? fetch
  const root = options.cwd ?? process.cwd()
  const kid = process.env.MYMIND_KEY_ID?.trim()
  const secret = process.env.MYMIND_KEY_SECRET?.trim()

  const finish = (message: string): "skipped" => {
    if (build) {
      console.warn(`mymind refresh skipped: ${message}`)
      console.warn("Using the committed data/cabinet.json fallback.")
      return "skipped"
    }
    throw new Error(message)
  }

  if (!kid || !secret) {
    console.warn(
      "mymind refresh skipped: MYMIND_KEY_ID and MYMIND_KEY_SECRET are required.",
    )
    console.warn(
      "Leaving the committed data/cabinet.json and images untouched.",
    )
    return "skipped"
  }

  try {
    const query = new URLSearchParams({
      q: `tag:"${MYMIND_PUBLIC_TAG}"`,
      limit: "48",
    })
    const response = await mymindGet(
      fetchImpl,
      kid,
      secret,
      "/objects",
      `?${query.toString()}`,
    )
    if (!response.ok) {
      throw new Error(`mymind objects returned ${response.status}.`)
    }
    const body = (await response.json()) as
      MymindObject[] | { objects?: MymindObject[] }
    const objects = Array.isArray(body) ? body : (body.objects ?? [])

    const imageDir = path.join(root, ...IMAGE_DIR)
    fs.mkdirSync(imageDir, { recursive: true })
    const overrides = loadOverrides(root)
    const tagged = new Map<string, MymindObject>()

    for (const object of objects) {
      if (!object.id) continue
      const tags = (object.tags ?? [])
        .map((tag) => tag.name?.trim().toLowerCase() ?? "")
        .filter(Boolean)
      if (!tags.includes(MYMIND_PUBLIC_TAG)) continue
      tagged.set(object.id, object)
    }

    const seen = new Set<string>()
    const orderedIds = [
      ...Object.keys(overrides).filter((id) => tagged.has(id)),
      ...[...tagged.keys()].filter((id) => !(id in overrides)),
    ]

    const items = []
    for (const id of orderedIds) {
      if (seen.has(id)) continue
      seen.add(id)
      const object = tagged.get(id)
      if (!object) continue
      const override = overrides[id]
      const ownNote =
        noteFrom(object.notes?.[0]?.content) || plainText(object.summary ?? "")
      const note = (override ? (override.note ?? "") : ownNote).slice(0, 280)
      const rawUrl = override
        ? (override.url ?? "")
        : object.source?.url || object.url || ""
      const image =
        existingImage(imageDir, id) ??
        (await downloadImage(fetchImpl, kid, secret, id, imageDir)) ??
        ""

      items.push({
        id,
        title: object.title?.trim() || "Untitled",
        note,
        image,
        url: sourceLink(rawUrl),
        ...(override?.group === "gear" || override?.group === "curiosities"
          ? { group: override.group }
          : {}),
        ...(override?.category ? { category: override.category } : {}),
        ...(typeof override?.order === "number"
          ? { order: override.order }
          : {}),
      })
    }

    const catalog = {
      placeholder: false,
      source: `Fetched from the mymind API. Items tagged "${MYMIND_PUBLIC_TAG}" only. Captions and links come from data/cabinet-overrides.json when present.`,
      updatedAt: new Date().toISOString(),
      tag: MYMIND_PUBLIC_TAG,
      items,
    }
    const dataFile = path.join(root, ...DATA_FILE)
    fs.mkdirSync(path.dirname(dataFile), { recursive: true })
    fs.writeFileSync(dataFile, JSON.stringify(catalog, null, 2) + "\n")
    console.log(`Wrote ${items.length} cabinet items to data/cabinet.json.`)
    return "updated"
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return finish(message)
  }
}

type CabinetOverride = {
  note?: string
  url?: string
  group?: "gear" | "curiosities"
  category?: string
  order?: number
}

function loadOverrides(root: string): Record<string, CabinetOverride> {
  const file = path.join(root, "data", "cabinet-overrides.json")
  if (!fs.existsSync(file)) return {}
  const body = JSON.parse(fs.readFileSync(file, "utf8")) as Record<
    string,
    CabinetOverride
  >
  return body && typeof body === "object" ? body : {}
}

function existingImage(dir: string, id: string): string | null {
  for (const ext of ["webp", "jpg", "jpeg", "png", "gif", "svg"]) {
    const filename = `${id}.${ext}`
    if (fs.existsSync(path.join(dir, filename))) {
      return `/cabinet/images/${filename}`
    }
  }
  return null
}

function sourceLink(url: string): string {
  const trimmed = url.trim()
  if (!trimmed) return ""
  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    return ""
  }
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "")
  const googleHost =
    host === "google.com" ||
    host.endsWith(".google.com") ||
    host.startsWith("images.google.")
  const imageSearch =
    parsed.searchParams.get("tbm") === "isch" ||
    parsed.pathname.includes("/imgres") ||
    host.startsWith("images.google.")
  if (googleHost && imageSearch) return ""
  return trimmed
}

async function downloadImage(
  fetchImpl: typeof fetch,
  kid: string,
  secret: string,
  id: string,
  dir: string,
): Promise<string | null> {
  for (const kind of ["thumbnail", "screenshot"] as const) {
    const requestPath = `/objects/${id}/${kind}`
    try {
      const response = await mymindGet(fetchImpl, kid, secret, requestPath)
      if (!response.ok) continue
      const bytes = Buffer.from(await response.arrayBuffer())
      if (bytes.length < MIN_IMAGE_BYTES) continue
      const contentType = response.headers.get("content-type") ?? ""
      if (contentType.includes("json") || contentType.includes("problem"))
        continue
      const ext = extensionFor(bytes, contentType)
      const filename = `${id}.${ext}`
      fs.writeFileSync(path.join(dir, filename), bytes)
      return `/cabinet/images/${filename}`
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      console.warn(`mymind ${kind} failed for ${id}: ${message}`)
    }
  }
  return null
}

if (isCli()) {
  const build = process.argv.includes("--build")
  refreshCabinet({ build }).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
