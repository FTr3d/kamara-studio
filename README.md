# kamara.studio

Personal portfolio. Hand-written HTML, CSS and one WebGL scene. No framework, no build step,
no dependencies — Vercel serves the files as they are.

## Deploy (Vercel)

1. **vercel.com → Add New → Project → Import Git Repository** → `FTr3d/kamara-studio`.
2. Framework Preset: **Other**. Build Command: leave empty. Output Directory: leave empty
   (or `.`). Root Directory: `.`
3. **Deploy.** You get `kamara-studio.vercel.app`.
4. **Settings → Domains → Add** `kamara.studio`, then `www.kamara.studio`.
   `kamara.studio` is on Cloudflare DNS — Vercel will print the records to add. For a proxied
   Cloudflare zone, use a proxied `A`/`CNAME` with SSL mode **Full (strict)**, or set the record
   to **DNS only** and let Vercel issue the certificate.

There is nothing to build. `vercel.json` is not needed; every file is served statically.

## What's here

| Path | |
|---|---|
| `/` | Hero (WebGL landscape) + scroll: work, out in the world, contact |
| `/work/` | Public non-fork repos, pulled live from the GitHub API |
| `/about/` | Short about |
| `/404.html` | Off the map |
| `style.css` | v1 tokens and hero styles, content layer appended at the bottom |
| `world.js` | The raymarched scene, unchanged from v1 |
| `work.js` | GitHub fetch, 1-hour cache, baked fallback, per-repo overrides |
| `app.js` | Index panel, night/dawn, pause motion, reveals, copy |
| `fallback.jpg` | Still shown when WebGL is unavailable |
| `og.jpg` | 1200×630 share card |
| `docs/design.md` | The design and the decisions behind it |

`_headers` is for Cloudflare Pages only; Vercel ignores it.

## Adding work

Push a public, non-fork repo to `github.com/FTr3d` — it appears on the next page load.
Forks and archived repos are filtered out. To control how a repo reads, edit `OVERRIDES` in
`work.js` (blurb, stack, status, live URL). Repos with an override sort first.

## Local preview

```sh
python3 -m http.server 8087
```

Paths are root-relative (`/style.css`), so it must be served from the folder root, not opened
as a `file://` document.
