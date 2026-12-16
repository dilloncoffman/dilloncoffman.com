"use client"

import { useLayoutEffect } from "react"

const STORAGE_KEY = "dillon-does-intro"
let startedThisLoad = false

export default function StreetlightIntroBoot() {
  useLayoutEffect(() => {
    const hero = document.getElementById("streetlight-hero")
    if (!(hero instanceof HTMLElement)) return
    if (startedThisLoad) return

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let seen = false
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === "1"
    } catch {
      seen = true
    }

    if (reduce || seen) {
      hero.dataset.streetlight = "done"
      return
    }

    startedThisLoad = true
    try {
      sessionStorage.setItem(STORAGE_KEY, "1")
    } catch {
      // Storage can be blocked. The intro still plays this once.
    }
    hero.dataset.streetlight = "play"
  }, [])

  return null
}
