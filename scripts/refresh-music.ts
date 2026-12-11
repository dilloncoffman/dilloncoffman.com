import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"

type PlaylistItem = {
  snippet?: {
    title?: string
    publishedAt?: string
    resourceId?: { videoId?: string }
  }
}

type PlaylistResponse = {
  items?: PlaylistItem[]
  nextPageToken?: string
  error?: { message?: string }
}

export type MusicVideo = {
  id: string
  title: string
  publishedAt: string
}

const MIN_THUMBNAIL_BYTES = 2000

function isCli(): boolean {
  const entry = process.argv[1]
  if (!entry) return false
  return pathToFileURL(path.resolve(entry)).href === import.meta.url
}

export async function refreshMusic(options: {
  build: boolean
  fetchImpl?: typeof fetch
  cwd?: string
}): Promise<"updated" | "skipped"> {
  const build = options.build
  const fetchImpl = options.fetchImpl ?? fetch
  const root = options.cwd ?? process.cwd()
  const dataFile = path.join(root, "data", "music.json")
  const musicDir = path.join(root, "public", "music")
  const playlistId = process.env.YOUTUBE_CHANNEL_PLAYLIST_ID
  const apiKey = process.env.YOUTUBE_API_KEY

  const finish = (message: string): "skipped" => {
    if (build) {
      console.warn(`YouTube refresh skipped: ${message}`)
      console.warn(
        "Using the committed data/music.json and public/music thumbnails.",
      )
      return "skipped"
    }
    throw new Error(message)
  }

  if (!playlistId || !apiKey) {
    return finish(
      "YOUTUBE_API_KEY and YOUTUBE_CHANNEL_PLAYLIST_ID are required.",
    )
  }

  try {
    const videos = await fetchPlaylist(fetchImpl, playlistId, apiKey)
    if (videos.length === 0) {
      return finish("YouTube returned no videos.")
    }

    fs.mkdirSync(path.dirname(dataFile), { recursive: true })
    fs.mkdirSync(musicDir, { recursive: true })

    let downloaded = 0
    let reused = 0
    for (const video of videos) {
      const dest = path.join(musicDir, `${video.id}.jpg`)
      if (fs.existsSync(dest) && fs.statSync(dest).size >= MIN_THUMBNAIL_BYTES) {
        reused += 1
        continue
      }
      await downloadThumbnail(fetchImpl, video.id, dest)
      downloaded += 1
    }

    const catalog = {
      source: "Refreshed from the YouTube playlist API.",
      updatedAt: new Date().toISOString(),
      total: videos.length,
      videos,
    }
    fs.writeFileSync(dataFile, JSON.stringify(catalog, null, 2) + "\n")

    const keep = new Set(videos.map((video) => `${video.id}.jpg`))
    for (const file of fs.readdirSync(musicDir)) {
      if (file.endsWith(".jpg") && !keep.has(file)) {
        fs.unlinkSync(path.join(musicDir, file))
      }
    }

    console.log(
      `Wrote ${videos.length} videos to data/music.json (${downloaded} new thumbnails, ${reused} already on disk).`,
    )
    return "updated"
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    return finish(message)
  }
}

async function fetchPlaylist(
  fetchImpl: typeof fetch,
  playlistId: string,
  apiKey: string,
): Promise<MusicVideo[]> {
  const videos: MusicVideo[] = []
  let pageToken = ""

  do {
    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems")
    url.searchParams.set("part", "snippet")
    url.searchParams.set("maxResults", "50")
    url.searchParams.set("playlistId", playlistId)
    url.searchParams.set("key", apiKey)
    if (pageToken) url.searchParams.set("pageToken", pageToken)

    const response = await fetchImpl(url)
    const body = (await response.json()) as PlaylistResponse
    if (!response.ok) {
      throw new Error(body.error?.message || `YouTube API ${response.status}`)
    }

    for (const item of body.items ?? []) {
      const id = item.snippet?.resourceId?.videoId
      const title = item.snippet?.title
      const publishedAt = item.snippet?.publishedAt
      if (
        !id ||
        !title ||
        title === "Deleted video" ||
        title === "Private video"
      ) {
        continue
      }
      videos.push({
        id,
        title,
        publishedAt: (publishedAt ?? "").slice(0, 10),
      })
    }

    pageToken = body.nextPageToken ?? ""
  } while (pageToken)

  return videos
}

async function downloadThumbnail(
  fetchImpl: typeof fetch,
  id: string,
  dest: string,
) {
  for (const quality of ["sddefault", "hqdefault", "mqdefault"]) {
    const response = await fetchImpl(
      `https://i.ytimg.com/vi/${id}/${quality}.jpg`,
    )
    if (!response.ok) continue
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length < MIN_THUMBNAIL_BYTES) continue
    fs.writeFileSync(dest, bytes)
    return
  }
  throw new Error(`No thumbnail for ${id}`)
}

if (isCli()) {
  const build = process.argv.includes("--build")
  refreshMusic({ build }).catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exit(1)
  })
}
