import NextLink from "next/link"
import { ReactNode } from "react"

export default function Link({
  href,
  children,
  noopener,
  className,
}: {
  href: string
  children: ReactNode
  noopener?: boolean
  className?: string
}) {
  return (
    <NextLink
      href={href}
      className={`${className ?? ""} text-ink hover:bg-gold font-bold underline decoration-2 underline-offset-[3px]`}
      rel={noopener ? "noreferrer noopener" : undefined}
    >
      {children}
    </NextLink>
  )
}
