export default function LoadingScreen() {
  return (
    <div className="flex h-screen items-center justify-center" role="status">
      <div className="relative h-16 w-16">
        <div className="border-ink absolute inset-0 animate-spin rounded-full border-4 border-t-transparent" />
        <div className="flex h-full items-center justify-center text-2xl">
          🧑‍🚀
        </div>
      </div>
      <span className="sr-only">Loading</span>
    </div>
  )
}
