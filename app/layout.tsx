import type { Metadata } from "next"
import { Quattrocento_Sans } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import Footer from "./components/layout/Footer"
import Header from "./components/layout/Header"
import "./globals.css"

const quattrocento = Quattrocento_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
})

const description =
  "Dillon Coffman is a developer who loves to push the limit and work with cutting-edge technology. A few years out of university, Dillon is excited to work alongside others to build apps that make a difference. In his free time he enjoys playing guitar and reading about everything from how to bootstrap a startup business to ancient philosophy. ~ Totally Real 3rd Person"

export const metadata: Metadata = {
  metadataBase: new URL("https://www.dilloncoffman.com"),
  title: {
    default: "Dillon Coffman",
    template: "%s | Dillon Coffman",
  },
  description,
  openGraph: {
    images: ["/images/dillon-memeoji.png"],
    description,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={quattrocento.className}>
        <Header />
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  )
}
