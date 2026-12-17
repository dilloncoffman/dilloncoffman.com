import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import {
  SITE_PREVIEW_COOKIE,
  hostnameFromHost,
  previewOverrideAllowed,
  siteFromHostname,
  siteFromPreviewValue,
} from "./app/lib/site"

export function proxy(request: NextRequest) {
  const hostname = hostnameFromHost(request.headers.get("host"))
  let site = siteFromHostname(hostname)

  if (previewOverrideAllowed()) {
    const fromQuery = siteFromPreviewValue(
      request.nextUrl.searchParams.get("site"),
    )
    const fromCookie = siteFromPreviewValue(
      request.cookies.get(SITE_PREVIEW_COOKIE)?.value,
    )
    const fromEnv = siteFromPreviewValue(process.env.SITE_PREVIEW)
    site = fromQuery ?? fromCookie ?? fromEnv ?? site
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-site", site)
  requestHeaders.set("x-pathname", request.nextUrl.pathname)

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  })

  if (previewOverrideAllowed()) {
    const fromQuery = siteFromPreviewValue(
      request.nextUrl.searchParams.get("site"),
    )
    if (fromQuery) {
      response.cookies.set(SITE_PREVIEW_COOKIE, fromQuery, {
        path: "/",
        sameSite: "lax",
      })
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
}
