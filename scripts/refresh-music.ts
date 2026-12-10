import fs from "node:fs"
import path from "node:path"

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

const playlistId = process.env.YOUTUBE_CHANNEL_PLAYLIST_ID
const apiKey = process.env.YOUTUBE_API_KEY

if (!playlistId || !apiKey) {
  console.error(
    "Set YOUTUBE_API_KEY and YOUTUBE_CHANNEL_PLAYLIST_ID, then re-run npm run music:refresh.",
  )
  process.exit(1)
}

const dataDir = path.join(process.cwd(), "data")
const musicDir = path.join(process.cwd(), "public", "music")

async function fetchPlaylist(): Promise<
  { id: string; title: string; publishedAt: string }[]
> {
  const videos: { id: string; title: string; publishedAt: string }[] = []
  let pageToken = ""

  do {
    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems")
    url.searchParams.set("part", "snippet")
    url.searchParams.set("maxResults", "50")
    url.searchParams.set("playlistId", playlistId as string)
    url.searchParams.set("key", apiKey as string)
    if (pageToken) url.searchParams.set("pageToken", pageToken)

    const response = await fetch(url)
    const body = (await response.json()) as PlaylistResponse
    if (!response.ok) {
      throw new Error(body.error?.message || `YouTube API ${response.status}`)
    }

    for (const item of body.items ?? []) {
      const id = item.snippet?.resourceId?.videoId
      const title = item.snippet?.title
      const publishedAt = item.snippet?.publishedAt
      if (!id || !title || title === "Deleted video" || title === "Private video") {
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

async function downloadThumbnail(id: string) {
  for (const quality of ["sddefault", "hqdefault", "mqdefault"]) {
    const response = await fetch(`https://i.ytimg.com/vi/${id}/${quality}.jpg`)
    if (!response.ok) continue
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length < 2000) continue
    fs.writeFileSync(path.join(musicDir, `${id}.jpg`), bytes)
    return
  }
  throw new Error(`No thumbnail for ${id}`)
}

async function main() {
  const videos = await fetchPlaylist()
  fs.mkdirSync(dataDir, { recursive: true })
  fs.mkdirSync(musicDir, { recursive: true })

  const keep = new Set(videos.map((video) => `${video.id}.jpg`))
  for (const file of fs.readdirSync(musicDir)) {
    if (file.endsWith(".jpg") && !keep.has(file)) {
      fs.unlinkSync(path.join(musicDir, file))
    }
  }

  for (const video of videos) {
    await downloadThumbnail(video.id)
  }

  const catalog = {
    source: "Refreshed from the YouTube playlist API.",
    updatedAt: new Date().toISOString(),
    total: videos.length,
    videos,
  }
  fs.writeFileSync(
    path.join(dataDir, "music.json"),
    JSON.stringify(catalog, null, 2) + "\n",
  )
  console.log(`Wrote ${videos.length} videos to data/music.json and public/music.`)
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error)
  process.exit(1)
})
