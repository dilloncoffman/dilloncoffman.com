# Deploy dilloncoffman.com

The live site today is the Vercel project `notion-dilloncoffman-com-a9cw`, built from [notion.dilloncoffman.com](https://github.com/dilloncoffman/notion.dilloncoffman.com). Move the domain onto a new Vercel project that builds this repository. Do not keep serving the Notion app.

This GitHub repo is also connected to the older Netlify site `dilloncoffman` (the Gatsby host). `netlify.toml` overrides that site's UI settings, which were `gatsby build`, publish directory `public`, and Node 12, so Netlify deploy previews build this Next.js app on Node 22. Production for the domain is still the Vercel project below. After the domain is on Vercel, disconnect the Netlify site if you do not want a second host.

Runtime environment variables for the new project:

| Name | Required | Purpose |
| --- | --- | --- |
| `SPOTIFY_CLIENT_ID` | For now-playing only | Spotify Web API client id |
| `SPOTIFY_CLIENT_SECRET` | For now-playing only | Spotify Web API client secret |
| `SPOTIFY_REFRESH_TOKEN` | For now-playing only | Refresh token for Dillon's Spotify account |

The home page hides the listening block when those are missing, when Spotify returns 204 (nothing playing), or when the API errors. `NOTION_KEY`, `YOUTUBE_API_KEY`, `YOUTUBE_CHANNEL_PLAYLIST_ID`, and `BASE_URL` are not used by the running site. Do not add them to Vercel.

## 1. Create the project

1. In the Vercel dashboard, **Add New… → Project**.
2. Import the GitHub repository `dilloncoffman/dilloncoffman.com` (the default branch after this change is merged, or the branch you are previewing).
3. Leave the framework preset as **Next.js**. Vercel should detect it from `package.json`.
4. Build settings:
   - Install command: `npm install`
   - Build command: `next build` (the default)
   - Output directory: leave empty. Next.js does not use a static `public` output folder the way the old Gatsby site did.
   - Root directory: `./`
5. Node.js version: **22.x**. The app requires Node `>=20.9.0` (`engines` in `package.json`). 22.x matches current Vercel LTS choices and is what this change was built with. Set it under Project → Settings → Build and Deployment → Node.js Version if the import screen does not ask.

## 2. Environment variables

Project → Settings → Environment Variables. Add the three Spotify variables for **Production**. Add them to Preview as well if preview deployments should show now playing.

Copy the values from `notion-dilloncoffman-com-a9cw` (Settings → Environment Variables). They are already the credentials this site expects. Do not copy `NOTION_KEY`, `NOTION_TOKEN`, `YOUTUBE_API_KEY`, `YOUTUBE_CHANNEL_PLAYLIST_ID`, or `BASE_URL`.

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
3. Revoke the YouTube Data API key in Google Cloud Console (APIs & Services → Credentials → the key → Delete). The music page uses the committed snapshot. Create a new key later only if you run `npm run music:refresh` from your machine.
4. Leave the Spotify app and refresh token in place. The home page still uses them.
