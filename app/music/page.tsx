import type { Metadata } from "next"
import Link from "next/link"
import catalog from "@/data/music.json"
import { YouTubeCard } from "./YouTubeCard"

export const metadata: Metadata = {
  title: "Music",
}

export default function Music() {
  const videos = catalog.videos

  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        Music
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed">
        <Link
          href="/cabinet#gear"
          className="font-bold underline decoration-2 underline-offset-4"
        >
          My gear
        </Link>{" "}
        is the rig behind these covers.
      </p>
      {videos.length > 0 && (
        <>
          <p className="mt-3 text-lg font-bold sm:text-xl">
            {videos.length} videos
          </p>
          <div className="my-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
