export type NowPlaying =
  | { isPlaying: false }
  | {
      isPlaying: true
      title: string
      album: string
      artist: string
      albumImageUrl: string
      songUrl: string
    }

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token"
const NOW_PLAYING_ENDPOINT =
  "https://api.spotify.com/v1/me/player/currently-playing"

type SpotifyFetchInit = {
  revalidate?: number
}

function spotifyInit(options?: SpotifyFetchInit): RequestInit {
  if (options?.revalidate) {
    return { next: { revalidate: options.revalidate } }
  }
  return { cache: "no-store" }
}

type SpotifyTrack = {
  is_playing?: boolean
  currently_playing_type?: string
  item?: {
    name?: string
    external_urls?: { spotify?: string }
    album?: {
      name?: string
      artists?: { name?: string }[]
      images?: { url?: string }[]
    }
  } | null
}

export async function getNowPlaying(
  options?: SpotifyFetchInit,
): Promise<NowPlaying> {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN

  if (!clientId || !clientSecret || !refreshToken) {
    return { isPlaying: false }
  }

  try {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")
    const tokenResponse = await fetch(TOKEN_ENDPOINT, {
      ...spotifyInit(options),
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
    })

    if (!tokenResponse.ok) return { isPlaying: false }

    const token = (await tokenResponse.json()) as { access_token?: string }
    if (!token.access_token) return { isPlaying: false }

    const playingResponse = await fetch(NOW_PLAYING_ENDPOINT, {
      ...spotifyInit(options),
      headers: { Authorization: `Bearer ${token.access_token}` },
    })

    // Spotify returns 204 No Content when nothing is playing.
    if (playingResponse.status === 204 || playingResponse.status === 202) {
      return { isPlaying: false }
    }
    if (!playingResponse.ok) return { isPlaying: false }

    const body = await playingResponse.text()
    if (!body) return { isPlaying: false }

    const track = JSON.parse(body) as SpotifyTrack
    if (track.currently_playing_type !== "track" || !track.item?.name) {
      return { isPlaying: false }
    }

    const albumImageUrl = track.item.album?.images?.[0]?.url
    const songUrl = track.item.external_urls?.spotify
    if (!albumImageUrl || !songUrl) return { isPlaying: false }

    return {
      isPlaying: true,
      title: track.item.name,
      album: track.item.album?.name ?? "",
      artist: (track.item.album?.artists ?? [])
        .map((artist) => artist.name)
        .filter((name): name is string => Boolean(name))
        .join(", "),
      albumImageUrl,
      songUrl,
    }
  } catch (error) {
    console.error("Spotify now-playing request failed", error)
    return { isPlaying: false }
  }
}
