import type { Metadata } from "next"
import { Fraunces, Karla } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import Footer from "./components/layout/Footer"
import Header from "./components/layout/Header"
import { getRequestSite } from "./lib/request-site"
import { canonicalUrl } from "./lib/site"
import "./globals.css"

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
})

const karla = Karla({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-karla",
})

const description =
  "Dillon Coffman is a developer who loves to push the limit and work with cutting-edge technology. A few years out of university, Dillon is excited to work alongside others to build apps that make a difference. In his free time he enjoys playing guitar and reading about everything from how to bootstrap a startup business to ancient philosophy. ~ Totally Real 3rd Person"

export async function generateMetadata(): Promise<Metadata> {
  const { pathname } = await getRequestSite()

  return {
    metadataBase: new URL("https://www.dilloncoffman.com"),
    title: {
      default: "Dillon Coffman",
      template: "%s | Dillon Coffman",
    },
    description,
    alternates: {
      canonical: canonicalUrl(pathname),
    },
    openGraph: {
      images: ["/images/dillon-memeoji.png"],
      description,
    },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { site, preview } = await getRequestSite()

  return (
    <html
      lang="en"
      data-site={site}
      className={`${fraunces.variable} ${karla.variable}`}
    >
      <body className="bg-sky text-ink font-sans antialiased">
        <a
          href="#content"
          className="focus:bg-sand sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <Header site={site} preview={preview} />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  )
}
