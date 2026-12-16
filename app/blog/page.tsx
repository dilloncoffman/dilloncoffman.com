import type { Metadata } from "next"
import Link from "next/link"
import { getAllPosts } from "../lib/blog"
import getFormattedDateString from "../lib/getFormattedDateString"

export const metadata: Metadata = {
  title: "Blog",
}

export default function Blog() {
  const posts = getAllPosts()

  return (
    <main id="content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-6xl">
        Posts, check it:
      </h1>
      <div className="my-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) => (
          <Link
            href={`/blog/${post.slug}`}
            key={post.slug}
            className="badge badge-link defer-card overflow-hidden"
          >
            <article>
              {post.cover && (
                <img
                  alt=""
                  src={post.cover}
                  width={800}
                  height={450}
                  loading={index < 3 ? "eager" : "lazy"}
                  decoding="async"
                  className="border-ink aspect-video w-full border-b-[3px] object-cover"
                />
              )}
              <div className="p-4">
                <h2 className="font-display text-2xl leading-tight font-semibold">
                  {post.title}
                </h2>
                <div className="mt-3 flex items-start justify-between gap-3 text-xs font-bold tracking-wide uppercase">
                  <p>
                    {getFormattedDateString(
                      post.date ? new Date(post.date) : null,
                    )}
                  </p>
                  <p className="shrink-0">{post.readingTime}</p>
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </main>
  )
}
