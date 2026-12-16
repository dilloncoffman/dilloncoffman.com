"use client"

export default function SkipIntro() {
  return (
    <button
      type="button"
      className="streetlight-skip border-gold bg-night text-gold absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-full border-[3px] px-4 py-2 text-sm font-bold"
      onClick={(event) => {
        const hero = event.currentTarget.closest("#streetlight-hero")
        if (hero instanceof HTMLElement) hero.dataset.streetlight = "done"
        try {
          sessionStorage.setItem("dillon-does-intro", "1")
        } catch {
          // Ignore storage failures. Skipping still shows the lit scene.
        }
      }}
    >
      Skip
    </button>
  )
}
