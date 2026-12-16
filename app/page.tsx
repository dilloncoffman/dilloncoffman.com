import { Suspense } from "react"
import { SiSpotify } from "react-icons/si"
import Link from "./components/Link"
import CabinetStrip from "./components/home/CabinetStrip"
import DaylightHero from "./components/home/DaylightHero"
import ShelfStrip from "./components/home/ShelfStrip"
import StreetlightHero from "./components/home/StreetlightHero"
import { getRequestSite } from "./lib/request-site"
import { getNowPlaying, type NowPlaying } from "./lib/spotify"

export default async function Home() {
  const { site } = await getRequestSite()

  return (
    <main id="content">
      {site === "does" ? <StreetlightHero /> : <DaylightHero />}
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:space-y-10 sm:px-6 sm:py-12">
        <section className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <img
            src="/images/dillon-memeoji.png"
            width={200}
            height={200}
            alt="Dillon unsuccessfully trying to pet a Philly bookstore cat"
            className="border-ink bg-sand h-24 w-24 rounded-full border-[3px] shadow-[4px_4px_0_#332E26]"
            fetchPriority="high"
            loading="eager"
            decoding="async"
          />
          <p className="font-display text-2xl leading-tight font-semibold sm:text-3xl">
            <Link href="https://github.com/dilloncoffman" noopener>
              Developer
            </Link>
            , <Link href="/music">Musician</Link> &{" "}
            <Link href="https://www.instagram.com/dillonsleatherco/" noopener>
              Leatherworker
            </Link>
          </p>
        </section>
        <section className="badge p-5 sm:p-7">
          <h2 className="font-display text-3xl font-semibold italic sm:text-5xl">
            Now
          </h2>
          <p className="mt-3 italic">
            Shout out to{" "}
            <Link href="https://sive.rs/now" noopener>
              Derek Sivers
            </Link>{" "}
            for inspiring this section 🙌
          </p>
          <p className="mt-3 text-lg leading-relaxed sm:text-xl">
            Newly married 💍, building side apps with AI agents, and reading
            more than I scroll. More posts and videos coming soon. In the
            meantime, you can read more <Link href="/about">about me</Link> 🙂
          </p>
        </section>
        <Suspense fallback={null}>
          <Listening />
        </Suspense>
        <ShelfStrip />
        <CabinetStrip />
      </div>
    </main>
  )
}

async function Listening() {
  const nowPlaying = await getNowPlaying({ revalidate: 600 })
  if (!nowPlaying.isPlaying) return null
  return <NowPlayingCard track={nowPlaying} />
}

function NowPlayingCard({
  track,
}: {
  track: Extract<NowPlaying, { isPlaying: true }>
}) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-3xl font-semibold sm:text-4xl">
        Listening to..
      </h2>
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={track.songUrl}
        className="badge badge-link relative flex items-center gap-3 p-3 sm:gap-5 sm:p-5"
      >
        <img
          className="border-ink h-20 w-20 border-[3px] object-cover sm:h-32 sm:w-32"
          src={track.albumImageUrl}
          alt={track.album}
          width={300}
          height={300}
          loading="lazy"
          decoding="async"
        />
        <span className="min-w-0 flex-1 pr-8">
          <span className="font-display block text-xl font-semibold sm:text-3xl">
            {track.title}
          </span>
          <span className="mt-1 block text-sm sm:text-lg">{track.artist}</span>
        </span>
        <SiSpotify
          color="#1ED760"
          aria-hidden="true"
          className="absolute right-3 bottom-3 h-5 w-5 sm:h-8 sm:w-8"
        />
      </a>
    </section>
  )
}
