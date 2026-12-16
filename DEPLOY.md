# Deploy dilloncoffman.com

The live site today is the Vercel project `notion-dilloncoffman-com-a9cw`, built from [notion.dilloncoffman.com](https://github.com/dilloncoffman/notion.dilloncoffman.com). Move the domain onto a new Vercel project that builds this repository. Do not keep serving the Notion app.

Runtime environment variables for the new project:

| Name                    | Required             | Purpose                                    |
| ----------------------- | -------------------- | ------------------------------------------ |
| `SPOTIFY_CLIENT_ID`     | For now-playing only | Spotify Web API client id                  |
| `SPOTIFY_CLIENT_SECRET` | For now-playing only | Spotify Web API client secret              |
| `SPOTIFY_REFRESH_TOKEN` | For now-playing only | Refresh token for Dillon's Spotify account |

The home page hides the listening block when those are missing, when Spotify returns 204 (nothing playing), or when the API errors. `NOTION_KEY` and `BASE_URL` are not used. Do not add them to Vercel.

Also add these on the Vercel project `dilloncoffman-com`, for **Production** and **Preview**. They are read only while the site is building, to refresh the music list:

| Name                          | Required               | Purpose                                                        |
| ----------------------------- | ---------------------- | -------------------------------------------------------------- |
| `YOUTUBE_API_KEY`             | For a fresh music list | YouTube Data API key                                           |
| `YOUTUBE_CHANNEL_PLAYLIST_ID` | For a fresh music list | Playlist id of the uploads (or covers) playlist                |
| `READWISE_TOKEN`              | For a fresh bookshelf  | Readwise access token. Highlights tagged `site` are published. |
| `MYMIND_KEY_ID`               | For a fresh cabinet    | mymind access key id (`kid`)                                   |
| `MYMIND_KEY_SECRET`           | For a fresh cabinet    | mymind access key secret. Items tagged `public-site` only.     |

`npm run build` runs that refresh before `next build`, and the same prebuild also refreshes the bookshelf and cabinet. Thumbnails that are already in `public/music` are skipped. New videos appear after the next deployment. If either YouTube variable is missing, or YouTube fails, the build keeps the committed `data/music.json` and `public/music` files and still succeeds. The same is true for `READWISE_TOKEN` and the mymind key: a missing token keeps the committed JSON and the build still succeeds.

To serve the Dillon Does look, add `dillondoes.com` and `www.dillondoes.com` to this project. The hostname selects the look. `SITE_PREVIEW` is optional and is ignored when `VERCEL_ENV` is `production`.

To publish a new video without a git commit, create a Deploy Hook on the Vercel project (Settings → Git → Deploy Hooks) and POST that URL. The hook starts a build, and the prebuild step pulls the current playlist.

## 1. Create the project

1. In the Vercel dashboard, **Add New… → Project**.
2. Import the GitHub repository `dilloncoffman/dilloncoffman.com` (the default branch after this change is merged, or the branch you are previewing).
3. Leave the framework preset as **Next.js**. Vercel should detect it from `package.json`.
4. Build settings:
   - Install command: `npm install`
   - Build command: `next build` (the default)
   - Output directory: leave empty. Next.js does not publish a static output folder.
   - Root directory: `./`
5. Node.js version: **26.x**. That matches `engines` in `package.json` and `.node-version`. 26.x is the current LTS and Vercel's default. Set it under Project → Settings → Build and Deployment → Node.js Version if the import screen does not ask.

## 2. Environment variables

Project → Settings → Environment Variables on `dilloncoffman-com`. Add the three Spotify variables, `YOUTUBE_API_KEY`, `YOUTUBE_CHANNEL_PLAYLIST_ID`, `READWISE_TOKEN`, `MYMIND_KEY_ID`, and `MYMIND_KEY_SECRET` for **Production** and **Preview**. The bookshelf and cabinet still build from the committed JSON when the Readwise and mymind values are absent.

Copy the Spotify values from `notion-dilloncoffman-com-a9cw` (Settings → Environment Variables). Do not copy `NOTION_KEY`, `NOTION_TOKEN`, or `BASE_URL`. Use the YouTube key and playlist id that should refresh the music list on each build.

Redeploy after saving the variables so the production build can see them. Now playing is fetched with a 10 minute revalidation, so a missing variable at build time just leaves the block off until the next deploy that has the variables.

## 3. Check the deployment before touching the domain

Open the new project's `*.vercel.app` URL and confirm:

1. `/` shows the home page (memoji, Now section, and Listening to when Spotify is active).
2. `/blog` lists the posts with covers.
3. `/blog/New-Ground` renders the post.
4. `/blog/p/New-Ground` redirects to `/blog/New-Ground` (308).
5. `/music` lists the videos and the thumbnails load from `/music/{id}.jpg`, not from `i.ytimg.com` or `/_next/image`.
6. `/about` renders.

## 4. Move the domain

Do this only after the checks above pass. The canonical host in metadata is `https://www.dilloncoffman.com`.

1. On project `notion-dilloncoffman-com-a9cw`, open Settings → Domains. Remove `dilloncoffman.com` and `www.dilloncoffman.com`. Vercel releases them immediately.
2. On the new project, Settings → Domains → add `www.dilloncoffman.com` and `dilloncoffman.com`.
3. If the names already use Vercel's nameservers, they attach without a DNS edit. If a record needs to change, Vercel shows the exact A/CNAME values on that screen. Set `www` as the primary domain and redirect the apex host to it, which matches the current site.
4. Wait until both domains show valid TLS on the new project.

## 5. Verify production

After DNS is attached:

1. `https://www.dilloncoffman.com/` loads the new home page (view source or the response headers should be the new deployment, not the old Notion app).
2. `https://www.dilloncoffman.com/blog/New-Ground` returns 200.
3. `https://www.dilloncoffman.com/blog/p/New-Ground` returns 308 to `/blog/New-Ground`.
4. `https://www.dilloncoffman.com/music` loads, and image requests go to `/music/...jpg` on this host.
5. `https://dilloncoffman.com` redirects to `https://www.dilloncoffman.com`.

## 6. Retire the old project and keys

1. Confirm the new domain is serving this repo for a bit, then delete project `notion-dilloncoffman-com-a9cw` (Settings → Advanced → Delete Project), or pause it first if you want a short rollback window. Deleting the project removes its deployments. The GitHub repo `notion.dilloncoffman.com` can stay archived; this site no longer deploys from it.
2. Revoke the Notion integration used by that project: [notion.so/my-integrations](https://www.notion.so/my-integrations) → the integration → Delete. The new site does not use it. Keep a new integration only if you still want to run `npm run export:notion` later, and do not put that token on Vercel.
3. Keep a YouTube Data API key for builds. Put it in `YOUTUBE_API_KEY` on Vercel with `YOUTUBE_CHANNEL_PLAYLIST_ID`. Revoke any key that is not the one stored there.
4. Leave the Spotify app and refresh token in place. The home page still uses them.
