import fs from "node:fs"
import path from "node:path"
import type { ImgHTMLAttributes } from "react"
import ReactMarkdown from "react-markdown"
import rehypeRaw from "rehype-raw"
import rehypeSanitize, { defaultSchema } from "rehype-sanitize"
import remarkGfm from "remark-gfm"
import { imageSize } from "image-size"

const sanitizeSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames ?? []), "video", "source"],
  attributes: {
    ...defaultSchema.attributes,
    a: [...(defaultSchema.attributes?.a ?? []), "target", "rel"],
    img: [
      ...(defaultSchema.attributes?.img ?? []),
      "style",
      "width",
      "height",
      "loading",
      "decoding",
    ],
    video: ["controls", "width", "height", "style", "src", "className"],
    source: ["src", "type"],
  },
}

const publicDir = path.join(process.cwd(), "public")

function localImageSize(src: string): { width?: number; height?: number } {
  if (!src.startsWith("/") || src.startsWith("//")) return {}
  const relative = decodeURIComponent(src.split("?")[0]).replace(/^\/+/, "")
  const filePath = path.resolve(publicDir, relative)
  if (!filePath.startsWith(publicDir + path.sep) || !fs.existsSync(filePath)) {
    return {}
  }
  try {
    const { width, height } = imageSize(fs.readFileSync(filePath))
    return { width, height }
  } catch {
    return {}
  }
}

function MarkdownImage({
  src,
  alt,
  width,
  height,
  node,
  ...props
}: ImgHTMLAttributes<HTMLImageElement> & { node?: unknown }) {
  void node
  const source = typeof src === "string" ? src : ""
  const measured = localImageSize(source)

  return (
    <img
      {...props}
      src={source}
      alt={alt ?? ""}
      width={width ?? measured.width}
      height={height ?? measured.height}
      loading="lazy"
      decoding="async"
    />
  )
}

export default function PostBody({ markdown }: { markdown: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
      components={{ img: MarkdownImage }}
    >
      {markdown}
    </ReactMarkdown>
  )
}
