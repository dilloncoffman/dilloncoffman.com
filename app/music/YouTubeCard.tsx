import Link from "next/link"
import getFormattedDateString from "../lib/getFormattedDateString"

export function YouTubeCard({
  video,
  loading = "lazy",
}: {
  video: { id: string; title: string; publishedAt: string }
  loading?: "eager" | "lazy"
}) {
  const date = video.publishedAt ? new Date(video.publishedAt) : null

  return (
    <Link
      href={`https://www.youtube.com/watch?v=${video.id}`}
      rel="noopener noreferrer"
      target="_blank"
      className="badge badge-link defer-card h-full overflow-hidden"
    >
      <article>
        <img
          alt=""
          src={`/music/${video.id}.jpg`}
          width={640}
          height={480}
          loading={loading}
          decoding="async"
          className="border-ink aspect-video w-full border-b-[3px] object-cover"
        />
        <div className="p-4">
          <h2 className="font-display text-xl leading-tight font-semibold">
            {video.title}
          </h2>
          <p className="mt-3 text-xs font-bold tracking-wide uppercase">
            {getFormattedDateString(date)}
          </p>
        </div>
      </article>
    </Link>
  )
}
