import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { getAllPosts } from "../lib/blog"
import getFormattedDateString from "../lib/getFormattedDateString"

export const metadata: Metadata = {
  title: "Blog",
}

export default function Blog() {
  const posts = getAllPosts()

  return (
    <main className="mx-auto max-w-4xl px-4">
      <h1 className="my-2 text-2xl font-bold md:my-4 md:text-4xl">
        Posts, check it:
      </h1>
      <div className="my-2 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mb-8 md:grid-cols-3">
        {posts.map((post) => (
          <Link
            href={`/blog/${post.slug}`}
            key={post.slug}
            className="transition-transform hover:scale-105"
          >
            <article className="mx-auto w-full overflow-hidden rounded-lg bg-white shadow-lg md:max-w-xs">
              <div className="sm:aspect-video">
                {post.cover && (
                  <Image
                    alt={post.title}
                    src={post.cover}
                    width={800}
                    height={800}
                    unoptimized={post.cover.endsWith(".gif")}
                    className="max-h-[173px] md:max-w-lg"
                    style={{
                      objectFit: "cover",
                      objectPosition: "center",
                      width: "100%",
                      height: "100%",
                    }}
                  />
                )}
              </div>
              <div className="p-2">
                <h2 className="mb-2 truncate text-xl font-bold">{post.title}</h2>
                <div className="flex w-full items-start justify-between text-xs font-bold text-dillon-slate md:flex-row md:items-center">
                  <p className="uppercase">
                    {getFormattedDateString(
                      post.date ? new Date(post.date) : null,
                    )}
                  </p>
                  <p className="flex-shrink-0 md:mt-0">{post.readingTime}</p>
                </div>
              </div>
            </article>
          </Link>
        ))}
      </div>
    </main>
  )
}
