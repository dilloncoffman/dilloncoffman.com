import { cache } from "react"
import { headers } from "next/headers"
import { previewOverrideAllowed, type SiteId } from "./site"

export const getRequestSite = cache(async () => {
  const headerList = await headers()
  const site: SiteId = headerList.get("x-site") === "does" ? "does" : "coffman"
  const pathname = headerList.get("x-pathname") || "/"
  return {
    site,
    pathname,
    preview: previewOverrideAllowed(),
  }
})
