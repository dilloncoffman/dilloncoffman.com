import FutureSceneBand from "./FutureSceneBand"
import Link from "../Link"

export default function Footer() {
  return (
    <footer className="border-ink bg-sand text-ink mt-8 border-t-[3px]">
      <FutureSceneBand />
      <div className="mx-auto max-w-6xl space-y-1 px-4 py-6 text-center text-base sm:text-lg">
        <p className="font-display text-xl font-semibold">
          Dillon Coffman &copy; 2016 - {new Date().getFullYear()}
        </p>
        <p>
          Proudly published with{" "}
          <Link href="https://vercel.com/" noopener>
            Vercel
          </Link>
        </p>
        <p>
          Built with{" "}
          <Link href="https://nextjs.org/" noopener>
            Next
          </Link>{" "}
          &{" "}
          <Link href="https://tailwindcss.com/" noopener>
            Tailwind CSS
          </Link>
        </p>
      </div>
    </footer>
  )
}
