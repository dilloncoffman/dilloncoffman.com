# dilloncoffman.com

Personal site for Dillon Coffman. Next.js App Router, Tailwind CSS, and markdown in the repo.

The same build serves two front doors. The hostname picks the look:

- `dilloncoffman.com` and `www.dilloncoffman.com`: daylight sky, “Dillon Coffman” wordmark.
- `dillondoes.com` and `www.dillondoes.com`: the same pages, with a “Dillon Does” wordmark and a streetlight intro on the home page.

The two looks do not link to each other. Local dev and Vercel preview URLs use the Dillon Coffman look. Add `?site=does` in the address bar to preview the Dillon Does look (or `?site=coffman` to switch back). The choice is remembered for the browser session. Set `SITE_PREVIEW=does` to force it without the query. Production ignores both and uses the hostname only.

Every page’s canonical URL is on `https://www.dilloncoffman.com`. The sitemap lists only those URLs.

Pages: home (Now section, Spotify now playing, bookshelf and cabinet previews), about, blog, music, bookshelf, and cabinet.

## Develop

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` if you want the home-page now-playing block. The site builds and runs without those variables. See [DEPLOY.md](./DEPLOY.md) for production.

```bash
npm run build
npm run lint
npm run typecheck
```

## Bookshelf

`/bookshelf` lists books with covers and highlight counts, then groups published highlights by theme.

The committed `data/bookshelf.json` and `public/bookshelf/covers/` are the curated shelf. `fallback` is false. `data/bookshelf-featured.json` lists the book ids that may appear.

`npm run build` runs a prebuild step first. With no `READWISE_TOKEN`, that step does nothing and leaves the committed JSON and covers untouched. When the token is set, the step calls the [Readwise export API](https://readwise.io/api_deets) (`GET https://readwise.io/api/v2/export/`) and rewrites `data/bookshelf.json` from the featured list only. Create the token at [readwise.io/access_token](https://readwise.io/access_token). A highlight is included only when it has the tag **`site`** (`READWISE_SITE_TAG` in `app/lib/content-tags.ts`) and a theme tag. Books that are not in `data/bookshelf-featured.json` are left out. Covers that are already in `public/bookshelf/covers/` are kept; the script never deletes a cover file. If the token is set and Readwise fails, the build logs a warning and still keeps the committed files.

Give a published highlight one more tag to place it in a group. Highlights with only `site` stay out of the groups. If nothing is tagged `site`, the page shows books only. Theme sections with no highlights are hidden.

| Group                            | Readwise tag           |
| -------------------------------- | ---------------------- |
| Focus and time                   | `focus-and-time`       |
| Agency and character             | `agency-and-character` |
| Mind and body                    | `mind-and-body`        |
| Audience and content business    | `audience-and-content` |
| Product, UX and software         | `product-ux-software`  |
| Creativity and showing your work | `creativity`           |

To refresh the snapshot locally and commit it:

```bash
READWISE_TOKEN=... npm run bookshelf:refresh
```

Add `READWISE_TOKEN` on the Vercel project `dilloncoffman-com` for Production and Preview. It is read only while the site is building.

## Cabinet

`/cabinet` is the Cabinet of Curiosities: a tile grid of mymind saves (image and a short note).

The prebuild step calls the [mymind API](https://access.mymind.com/api) when both of these are set:

| Name                | Purpose                                                   |
| ------------------- | --------------------------------------------------------- |
| `MYMIND_KEY_ID`     | Access key id (`kid` in the JWT header)                   |
| `MYMIND_KEY_SECRET` | Base64-encoded access key secret used to sign the request |

Create a **read-only** key on the mymind Extensions page. The secret is shown once. Each request is a short-lived HS256 JWT (`alg`, `kid`, and claims `path`, `method`, `iat`, `exp`) sent as `Authorization: Bearer`. When both variables are set, an item that does not already have an image on disk gets its thumbnail (or screenshot) saved into `public/cabinet/images/`.

The committed `data/cabinet.json` and `public/cabinet/images/` are the curated cabinet. `placeholder` is false. `data/cabinet-overrides.json` holds the caption (`note`), source link (`url`), and any `group`, `category`, and `order` for each mymind id. A gear item uses `group: "gear"` plus a category (`guitars`, `amps`, `pedalboard`, `off-board pedals`, `power and board`, `recording`, `beat machines`) and an `order`. Pedalboard order is the signal chain. Items with no group are curiosities. `/music` links to `/cabinet#gear`.

With either mymind variable missing, the prebuild does nothing and leaves that JSON and those images untouched. When both are set, the build requests `GET https://api.mymind.com/objects?q=tag:"public-site"` and keeps only items that still carry **`public-site`** (`MYMIND_PUBLIC_TAG` in `app/lib/content-tags.ts`). A saved override supplies the caption and link. A new item with no override uses its own note. A Google Images search URL is stored as an empty link. Images already in `public/cabinet/images/` are kept; the script never deletes one. If mymind fails, the build logs a warning and still keeps the committed files.

```bash
MYMIND_KEY_ID=... MYMIND_KEY_SECRET=... npm run cabinet:refresh
```

Add both variables on Vercel for Production and Preview. They are read only at build time. Do not commit them.

## Blog

Posts are `content/blog/{slug}.md` with YAML frontmatter (`title`, `date`, `readingTime`, `cover`). Images and video for a post live in `public/blog/{slug}/`. Nothing calls the Notion API when the site runs.

The 21 posts in git were seeded from the markdown that was already in this repository. Those files are the same 21 titles as the live Notion blog. Covers and reading times were taken from the live site, and cover files were copied from `public/notion-media` in [notion.dilloncoffman.com](https://github.com/dilloncoffman/notion.dilloncoffman.com).

There is no `NOTION_KEY` in this environment, so Notion itself was not read. If a page in Notion has edits that are not in these files, run the export locally. It overwrites `content/blog/*.md` and downloads images into `public/blog/{slug}/`:

```bash
NOTION_KEY=secret_... npm run export:notion
```

Create the integration at [notion.so/my-integrations](https://www.notion.so/my-integrations) and share the Blog database with it. Optional: `NOTION_DATABASE_ID` (defaults to the database the previous site used).

Links use `/blog/{slug}` (for example `/blog/New-Ground`). Requests to the old shape `/blog/p/{slug}` redirect there.

## Music

The music page is static. It reads `data/music.json` and serves `public/music/{videoId}.jpg` as plain files, with no `/_next/image` optimization and no YouTube request while the site is running.

`npm run build` runs a prebuild step first. When `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_PLAYLIST_ID` are set, that step rewrites `data/music.json` from the playlist and downloads only thumbnails that are not already in `public/music`. A new video shows up on the next deploy. If either variable is missing, or YouTube or a thumbnail download fails, the build logs a warning and keeps the committed snapshot.

To refresh the snapshot locally and commit it:

```bash
YOUTUBE_API_KEY=... YOUTUBE_CHANNEL_PLAYLIST_ID=... npm run music:refresh
```

## Stack

Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.5, and Node.js 26 (`engines` is `26.x`). TypeScript is 6.0.3, the newest release inside the range `eslint-config-next@16.5.1` accepts. App Router, server components for pages and layouts. The header is a client component because the mobile menu is interactive. Fraunces and Karla load through `next/font/google`. Images are static files and are not passed through `/_next/image`. Blog markdown is rendered on the server with `gray-matter`, `react-markdown`, and `remark-gfm`. `proxy.ts` sets the front door from the hostname. Deploys are Vercel only.
