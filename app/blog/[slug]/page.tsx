import type { Metadata } from "next"
import { notFound } from "next/navigation"
import PostBody from "../../components/PostBody"
import { getAllPosts, getPost } from "../../lib/blog"
import getFormattedDateString from "../../lib/getFormattedDateString"

type PageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return { title: "Post" }

  return {
    title: post.title,
    openGraph: post.cover ? { images: [post.cover] } : undefined,
  }
}

export default async function BlogPost({ params }: PageProps) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  return (
    <main className="mx-auto max-w-4xl space-y-12 px-2 py-4 sm:px-6 sm:py-6">
      <article className="prose mx-auto space-y-2 overflow-hidden rounded-xl bg-white drop-shadow-xl lg:prose-lg">
        <div className="not-prose sm:hidden">
          {post.cover && (
            <img
              src={post.cover}
              alt={post.title}
              width={800}
              height={176}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="mb-0 max-h-44 w-full object-cover"
            />
          )}
        </div>
        <div className="not-prose px-4">
          <h1 className="my-4 text-2xl font-bold leading-6 sm:text-4xl md:tracking-tight">
            {post.title}
          </h1>
          <div className="flex w-full items-start justify-between text-sm font-bold text-dillon-slate sm:text-base md:flex-row md:items-center">
            <p className="uppercase">
              {getFormattedDateString(post.date ? new Date(post.date) : null)}
            </p>
            <p className="flex-shrink-0 md:mt-0">{post.readingTime}</p>
          </div>
        </div>
        <hr />
        <div className="px-4 pb-6">
          <PostBody markdown={post.content} />
        </div>
      </article>
    </main>
  )
}
