"use client"

import NextLink from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import SunMark from "../SunMark"
import {
  NAV_LINKS,
  isNavActive,
  otherSiteHref,
  type SiteId,
} from "../../lib/site"

export default function Header({
  site,
  preview,
}: {
  site: SiteId
  preview: boolean
}) {
  const pathname = usePathname()
  const [openPath, setOpenPath] = useState<string | null>(null)
  const mobileMenuOpen = openPath === pathname
  const otherHref = otherSiteHref(site, pathname, preview)
  const otherLabel =
    site === "coffman" ? "Visit Dillon Does" : "Visit Dillon Coffman"
  const external = otherHref.startsWith("http")

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPath(null)
    }
    document.addEventListener("keydown", onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = previous
    }
  }, [mobileMenuOpen])

  return (
    <header className="site-header">
      <nav
        className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3"
        aria-label="Global"
      >
        <div className="min-w-0">
          <NextLink href="/" className="inline-flex items-center gap-2">
            {site === "does" ? (
              <span className="font-display text-2xl font-black tracking-tight sm:text-3xl">
                Dillon Does
              </span>
            ) : (
              <span className="font-display inline-flex items-center gap-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                <SunMark className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" />
                Dillon Coffman
              </span>
            )}
          </NextLink>
          <div className="mt-1 lg:hidden">
            <VisitLink
              href={otherHref}
              external={external}
              label={otherLabel}
            />
          </div>
        </div>
        <div className="ml-auto hidden items-center gap-x-4 lg:flex xl:gap-x-6">
          {NAV_LINKS.map((link) => (
            <NextLink
              key={link.href}
              href={link.href}
              aria-current={
                isNavActive(pathname, link.href) ? "page" : undefined
              }
              className={`text-sm font-bold xl:text-base ${
                isNavActive(pathname, link.href)
                  ? "underline decoration-[3px] underline-offset-4"
                  : ""
              }`}
            >
              {link.label}
            </NextLink>
          ))}
          <VisitLink href={otherHref} external={external} label={otherLabel} />
        </div>
        <button
          type="button"
          onClick={() => setOpenPath(mobileMenuOpen ? null : pathname)}
          className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border-[3px] border-current lg:hidden"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
        >
          <span className="sr-only">
            {mobileMenuOpen ? "Close menu" : "Open menu"}
          </span>
          {mobileMenuOpen ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <path
                d="M6 6 L18 18 M18 6 L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
              <path
                d="M4 7 H20 M4 12 H20 M4 17 H20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </nav>
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="bg-sand text-ink fixed inset-0 z-40 flex flex-col px-6 pt-6 pb-10 lg:hidden"
        >
          <div className="flex items-center justify-between">
            <NextLink
              href="/"
              className="font-display text-2xl font-semibold"
              onClick={() => setOpenPath(null)}
            >
              {site === "does" ? "Dillon Does" : "Dillon Coffman"}
            </NextLink>
            <button
              type="button"
              className="border-ink inline-flex h-11 w-11 items-center justify-center rounded-xl border-[3px]"
              onClick={() => setOpenPath(null)}
            >
              <span className="sr-only">Close menu</span>
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
                <path
                  d="M6 6 L18 18 M18 6 L6 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
          <div className="mt-8 flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <NextLink
                key={link.href}
                href={link.href}
                aria-current={
                  isNavActive(pathname, link.href) ? "page" : undefined
                }
                className="border-ink font-display rounded-2xl border-[3px] px-4 py-3 text-3xl font-semibold"
                onClick={() => setOpenPath(null)}
              >
                {link.label}
              </NextLink>
            ))}
          </div>
          <div className="mt-6">
            <VisitLink
              href={otherHref}
              external={external}
              label={otherLabel}
            />
          </div>
        </div>
      )}
    </header>
  )
}

function VisitLink({
  href,
  external,
  label,
}: {
  href: string
  external: boolean
  label: string
}) {
  return (
    <a
      href={href}
      className="visit-link text-sm"
      {...(external ? { rel: "noreferrer noopener" } : {})}
    >
      {label} <span aria-hidden="true">→</span>
    </a>
  )
}
