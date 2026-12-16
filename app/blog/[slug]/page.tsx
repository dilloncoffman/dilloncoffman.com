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
    <main id="content" className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <article className="badge overflow-hidden">
        {post.cover && (
          <img
            src={post.cover}
            alt=""
            width={800}
            height={450}
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="border-ink max-h-72 w-full border-b-[3px] object-cover"
          />
        )}
        <div className="px-4 pt-5 sm:px-8">
          <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
            {post.title}
          </h1>
          <div className="mt-3 flex items-start justify-between gap-3 text-sm font-bold tracking-wide uppercase">
            <p>
              {getFormattedDateString(post.date ? new Date(post.date) : null)}
            </p>
            <p className="shrink-0">{post.readingTime}</p>
          </div>
        </div>
        <hr className="border-ink mx-4 my-4 sm:mx-8" />
        <div className="prose px-4 pb-8 sm:px-8">
          <PostBody markdown={post.content} />
        </div>
      </article>
    </main>
  )
}
