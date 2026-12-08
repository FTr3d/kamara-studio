# kamara.studio — design

Approved direction: **A (worlds, not a lobby) combined with B (long scroll under the hero).**

## Intent

A personal portfolio that a visitor can actually walk through. The current site is one
770px screen: a strong procedural-landscape hero whose three destinations all resolve to
`href="#"`. The visual identity is worth keeping; the content layer does not exist yet.

Success: a stranger lands, understands what Kamara makes within one viewport, can open any
project and see what it was, and can reach out — without a dead link anywhere.

## Goals

- Keep the hero exactly as it is: raymarched shader scene, DM Sans + IBM Plex Mono, dark
  teal palette, `dawn` toggle, pause-motion.
- One scroll under the hero carrying real content.
- Real pages for projects (case studies), about, contact.
- Share previews and search results that aren't blank.
- Loads fast on a phone, works without the 3D scene, respects reduced motion.

## Non-goals

- No blog, no CMS, no comments, no analytics beyond a privacy-friendly counter.
- No framework, no build step, no npm.
- No redesign of the hero artwork.

## Anti-goals

- Shipping more atmosphere with no content behind it.
- Placeholder projects that aren't real.
- A second copy of the same project data in two files.

## Constraints

- `kamara.studio` is on Cloudflare DNS (proxied, currently serving nothing).
- Existing files: `index.html`, `style.css`, `world.js` (7.7 KB shader), `app.js`
  (overlays, theme, pause), `landscape.svg` (fallback still), `mark.svg`.
- World.js exposes `window.kamaraWorld.setPaused()` / `.setDawn()` — reuse, don't rewrite.
- Hero canvas paints its own background; body background must stay transparent behind it.

## Approaches considered

| | How | Trade-off |
|---|---|---|
| A. Worlds, not a lobby | Hero + separate project pages with case studies | Best identity + depth; most writing |
| B. Long scroll | Hero + everything on one scrolling page | Cheapest; flattens "explore a universe" |
| C. Content-first rebuild | Drop the 3D scene, typographic index | Fastest, fastest to load; throws away the best asset |

Chosen: **A + B** — hero stays as the first viewport, the scroll below it carries the
portfolio, and the three destinations become real pages rather than a one-page site with
anchors. The scroll answers B's conversion problem; the sub-pages answer A's depth problem.

## Structure

```
/                    hero (100vh)  →  scroll:
                      01 Selected work   (live from GitHub, forks filtered)
                      02 Out in the world (GitHub profile + socials)
                      03 Cross paths (contact)
/work/               every public, non-fork repo — one card today, grows on its own
/about/              short about + now
/work/<slug>/        case study: role · problem · what I built · stack · outcome · links
```

Case-study routes are designed but **not shipped** until a repo has something worth
writing up. No empty pages.

Contact is a section on `/` plus a `mailto:` in the footer. **Smaller option:** no
`/about/` page either; put it in the home scroll. Say the word and I drop both.

## Data

`/work/` fetches `https://api.github.com/users/FTr3d/repos?per_page=100&sort=pushed`
in the browser, drops `fork: true`, and renders name · description · language · stars ·
last push · homepage. Verified working from a page of another origin: HTTP 200, CORS
allowed, one qualifying repo (`agent-os`, TypeScript, homepage
`agent-os-three-lake.vercel.app`).

- Cache the response in `sessionStorage` for 1 hour — unauthenticated GitHub allows 60
  requests/hour per visitor IP, and repeat visits shouldn't spend them.
- Bake the last-known list into `work.js` as the fallback, so rate-limiting or an offline
  GitHub never produces an empty page.
- Curated overrides live in the same file: a repo can get a hand-written blurb and a
  featured ordering without touching HTML. Hardcoded defaults, not a CMS.

Hero nav destinations map to `/work/`, `/#out-in-the-world`, `/about/`.


## Reuse vs rewrite

- `world.js` — **kept verbatim**, loaded only on `/`. Sub-pages get `landscape.svg` as a
  static band at the top. A raymarcher running through navigation is battery for nothing.
- `style.css` — kept as the token source (colors, type scale, mono labels), extended with
  layout for the scroll sections and a case-study template.
- `app.js` — kept for the index overlay, theme toggle, pause. Add the reveal observer.
- `mark.svg` — kept as favicon.

## Fixes that come free with the build

- `<title>` is `Kamara — Projects, ideas, and wherever they lead`. **Correction:** the 🐴 seen in
  the first audit was the browser harness prefixing tab titles, not the site. The original title
  was already clean.
- Add `og:title`, `og:description`, `og:image` (1200×630 composed from the hero render),
  `og:url`, `twitter:card`. Today a shared link is a blank card.
- Every `href="#"` resolves to a real route.
- Focus-visible rings, `prefers-reduced-motion` on reveals and the shader, skip link.

## Deployment

Cloudflare Pages, direct upload, custom domain `kamara.studio` (already on Cloudflare DNS).
No build command; upload the folder. Preview deploy on the `.pages.dev` URL first, then
attach the apex + `www`.

## Shipped

Built and verified in `site/` — 12 files, 144 KB, no dependencies.

- `/` hero unchanged (world.js byte-for-byte) + three scroll bands.
- `/work/` pulls live from `api.github.com/users/FTr3d/repos`, filters forks and archived,
  1-hour `sessionStorage` cache, baked `FALLBACK` list so a rate limit can't empty the page.
- `/about/`, `/404.html`, index panel wired to real routes, zero `href="#"`.
- `og.jpg` (1200×630), `fallback.jpg` (text-free scene still for no-WebGL), `favicon.svg`.
- Verified at 1440×900 and 390×844; dawn toggle persists; pause motion works; copy button has an
  `execCommand` fallback.

## Left to the builder

- Case-study copy — comes from Kamara, drafted from repo READMEs and a short interview.
- The 1200×630 OG image composite.
- Whether `out in the world` becomes a tag on projects or its own list.

## To fill before build

- [x] GitHub username — `FTr3d` (verified, 2 public repos, 1 non-fork: `agent-os`)
- [x] Contact email — `forningama.kamara@icloud.com`
- [ ] Nothing. Build can start.

## Loose end, not mine to fix

`github.com/FTr3d` has no display name and no bio. The site links there, so the profile is
part of the portfolio — a name and one line ("building a personal agent OS") would close it.

