# dilloncoffman.com

Personal site for Dillon Coffman. Next.js App Router, Tailwind CSS, and markdown in the repo.

Pages: home (including Spotify now playing), about, blog, and music.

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

`data/music.json` is a snapshot of the YouTube playlist, and `public/music/{videoId}.jpg` are the thumbnails. The page does not call YouTube and does not run those images through `/_next/image`.

Refresh the snapshot later (this is not required for the first deploy; the files are already committed):

```bash
YOUTUBE_API_KEY=... YOUTUBE_CHANNEL_PLAYLIST_ID=... npm run music:refresh
```

## Stack

Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.5, and Node.js 26 (`engines` is `26.x`). TypeScript is 6.0.3, the newest release inside the range `eslint-config-next@16.5.1` accepts. App Router, server components for pages and layouts. The header is a client component because the mobile menu is interactive. Images are static files and are not passed through `/_next/image`. Blog markdown is rendered on the server with `gray-matter`, `react-markdown`, and `remark-gfm`. Deploys are Vercel only.
