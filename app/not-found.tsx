import Link from "./components/Link"

export default function NotFound() {
  return (
    <main
      id="content"
      className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-4 py-16"
    >
      <h1 className="font-display text-5xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="mt-4 text-xl">
        That page isn&apos;t here. Head back <Link href="/">home</Link> or read
        the <Link href="/blog">blog</Link>.
      </p>
    </main>
  )
}
