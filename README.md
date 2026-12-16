# dilloncoffman.com

Personal site for Dillon Coffman. Next.js App Router, Tailwind CSS, and markdown in the repo.

The same build serves two front doors. The hostname picks the look:

- `dilloncoffman.com` and `www.dilloncoffman.com`: daylight sky, “Dillon Coffman” wordmark.
- `dillondoes.com` and `www.dillondoes.com`: the same pages, with a “Dillon Does” wordmark and a streetlight intro on the home page.

Local dev and Vercel preview URLs use the Dillon Coffman look. Add `?site=does` to preview the Dillon Does look (or `?site=coffman` to switch back). The choice is remembered for the browser session. Set `SITE_PREVIEW=does` to force it without the query. Production ignores both and uses the hostname only.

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

`npm run build` runs a prebuild step first. When `READWISE_TOKEN` is set, that step calls the [Readwise export API](https://readwise.io/api_deets) (`GET https://readwise.io/api/v2/export/`), downloads covers into `public/bookshelf/covers/`, and rewrites `data/bookshelf.json`. Create the token at [readwise.io/access_token](https://readwise.io/access_token). If the token is missing, or Readwise fails, the build logs a warning and keeps the committed file. The committed file is a **sample fallback** (public-domain lines, original cover drawings). It is marked `fallback: true`.

A highlight is published only when it has the tag **`site`** (`READWISE_SITE_TAG` in `app/lib/content-tags.ts`). Give it one more tag to place it in a group. Highlights with only `site` stay out of the groups. If nothing is tagged `site`, the page shows books only. Theme sections with no highlights are hidden.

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

Create a **read-only** key on the mymind Extensions page. The secret is shown once. Each request is a short-lived HS256 JWT (`alg`, `kid`, and claims `path`, `method`, `iat`, `exp`) sent as `Authorization: Bearer`. The build requests `GET https://api.mymind.com/objects?q=tag:"public-site"` and then downloads each item’s thumbnail (or screenshot) into `public/cabinet/images/`.

Only items tagged **`public-site`** (`MYMIND_PUBLIC_TAG` in `app/lib/content-tags.ts`) are written. The tag is checked again after the response, so untagged items are dropped even if the query is ignored. If either variable is missing, or mymind fails, the build keeps `data/cabinet.json`. The committed file is a **placeholder** of original drawings, marked `placeholder: true`.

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
