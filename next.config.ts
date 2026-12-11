import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Serve image files as-is. Nothing on the site should hit /_next/image.
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: "/blog/p/:slug",
        destination: "/blog/:slug",
        permanent: true,
      },
    ]
  },
}

export default nextConfig
