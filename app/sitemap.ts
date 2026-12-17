import type { MetadataRoute } from "next"
import { getAllPosts } from "./lib/blog"
import { CANONICAL_ORIGIN } from "./lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/about",
    "/blog",
    "/music",
    "/bookshelf",
    "/cabinet",
    ...getAllPosts().map((post) => `/blog/${post.slug}`),
  ]

  return paths.map((path) => ({
    url: path === "/" ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}${path}`,
  }))
}
