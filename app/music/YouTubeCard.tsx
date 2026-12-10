import Link from "next/link"
import getFormattedDateString from "../lib/getFormattedDateString"

export function YouTubeCard({
  video,
}: {
  video: { id: string; title: string; publishedAt: string }
}) {
  const date = video.publishedAt ? new Date(video.publishedAt) : null

  return (
    <Link
      href={`https://www.youtube.com/watch?v=${video.id}`}
      rel="noopener noreferrer"
      target="_blank"
      className="transition-transform hover:scale-105"
    >
      <article className="mx-auto h-full max-h-[328px] w-full overflow-hidden rounded-lg bg-white shadow-lg [contain-intrinsic-size:320px] [content-visibility:auto] md:max-w-xs">
        <div className="bg-[#5c9ce0]">
          {/* Committed snapshot, served as a static file with no image optimizer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={video.title}
            src={`/music/${video.id}.jpg`}
            width={640}
            height={480}
            className="max-h-[173px] w-full object-cover opacity-40 md:max-w-lg"
          />
        </div>
        <div className="p-2">
          <h2 className="mb-2 text-lg font-bold md:line-clamp-2">
            {video.title}
          </h2>
          <div className="flex w-full items-start justify-between text-xs font-bold text-dillon-slate md:flex-row md:items-center">
            <p className="uppercase">{getFormattedDateString(date)}</p>
          </div>
        </div>
      </article>
    </Link>
  )
}
