export const CANONICAL_ORIGIN = "https://www.dilloncoffman.com"

export type SiteId = "coffman" | "does"

export const SITE_PREVIEW_COOKIE = "site-preview"

const DOES_HOSTS = new Set(["dillondoes.com", "www.dillondoes.com"])

export function hostnameFromHost(host: string | null): string {
  if (!host) return ""
  const value = host.trim().toLowerCase()
  if (value.startsWith("[")) {
    const end = value.indexOf("]")
    return end === -1 ? value : value.slice(1, end)
  }
  return value.split(":")[0] ?? ""
}

export function siteFromHostname(hostname: string): SiteId {
  return DOES_HOSTS.has(hostname) ? "does" : "coffman"
}

/** Query and env overrides apply on local dev and Vercel preview, not production. */
export function previewOverrideAllowed(): boolean {
  return process.env.VERCEL_ENV !== "production"
}

export function siteFromPreviewValue(
  value: string | null | undefined,
): SiteId | null {
  if (value === "does" || value === "coffman") return value
  return null
}

export function canonicalUrl(pathname: string): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`
  if (path === "/") return `${CANONICAL_ORIGIN}/`
  return `${CANONICAL_ORIGIN}${path}`
}

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Blog" },
  { href: "/music", label: "Music" },
  { href: "/bookshelf", label: "Bookshelf" },
  { href: "/cabinet", label: "Cabinet" },
] as const

export function isNavActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}
