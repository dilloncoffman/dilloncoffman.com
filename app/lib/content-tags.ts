/**
 * Tags that decide what is published from Readwise and mymind.
 * Change the strings here, then tag highlights and saves to match.
 * Documented in the README.
 */

/** A Readwise highlight is published only when it carries this tag. */
export const READWISE_SITE_TAG = "site"

/**
 * Optional second tag on a published highlight. It chooses the bookshelf group.
 * A highlight with only the site tag is kept on the book, and omitted from groups.
 */
export const HIGHLIGHT_THEMES = [
  {
    id: "focus-and-time",
    label: "Focus and time",
    tag: "focus-and-time",
  },
  {
    id: "agency-and-character",
    label: "Agency and character",
    tag: "agency-and-character",
  },
  {
    id: "mind-and-body",
    label: "Mind and body",
    tag: "mind-and-body",
  },
  {
    id: "audience-and-content",
    label: "Audience and content business",
    tag: "audience-and-content",
  },
  {
    id: "product-ux-software",
    label: "Product, UX and software",
    tag: "product-ux-software",
  },
  {
    id: "creativity",
    label: "Creativity and showing your work",
    tag: "creativity",
  },
] as const

export type HighlightThemeId = (typeof HIGHLIGHT_THEMES)[number]["id"]

/** A mymind item is published only when it carries this tag. */
export const MYMIND_PUBLIC_TAG = "public-site"
