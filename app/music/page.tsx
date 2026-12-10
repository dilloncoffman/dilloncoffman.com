import type { Metadata } from "next"
import catalog from "@/data/music.json"
import { YouTubeCard } from "./YouTubeCard"

export const metadata: Metadata = {
  title: "Music",
}

export default function Music() {
  const videos = catalog.videos

  return (
    <main className="mx-auto max-w-4xl px-4">
      <h1 className="my-2 text-2xl font-bold md:my-4 md:text-4xl">
        Music 🎧🎸
      </h1>
      {videos.length > 0 && (
        <>
          <p className="mb-2 text-xl">{videos.length} videos</p>
          <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mb-8 md:grid-cols-3">
            {videos.map((video, index) => (
              <YouTubeCard
                key={video.id}
                video={video}
                loading={index < 3 ? "eager" : "lazy"}
              />
            ))}
          </div>
        </>
      )}
    </main>
  )
}
