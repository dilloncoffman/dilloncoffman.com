import typography from "@tailwindcss/typography"

/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "dillon-gray": "#E2E8F0",
        "dillon-blue": "#305479",
        "dillon-link-blue": "#0D96FF",
        "dillon-slate": "#729BC7",
      },
    },
  },
  plugins: [typography],
}

export default config
