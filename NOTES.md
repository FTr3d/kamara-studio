# Design review — session notes

Branch: `feedback/friend-round-1`
Merged by: Kamara, manually, via GitHub. **Nothing on this branch merges itself.**

## Locks

These are not up for debate in this session. A note that breaks one gets pushed back, not built.

1. **Static files only.** No framework, no bundler, no build step. A push is a deploy.
2. **No trackers.** No analytics, no cookie banner, no third-party scripts beyond the font CDN.
3. **No invented content.** No placeholder projects, fake case studies, or claims the site can't back.
4. **Accessibility floor.** Keyboard reachable, visible focus, `prefers-reduced-motion` honoured,
   functional text ≥11px, body ≥12px.
5. **The scene degrades.** `fallback.jpg` carries the hero when WebGL is missing; the page still
   reads with JavaScript off.

Everything else is open: palette, type, copy, IA, and whether the hero is a landscape at all.

## Record

Every note lands here with his wording, what actually changed, and the commit. Anything not built
gets a reason instead of silence.

| # | Note (verbatim) | Change | Commit | Status |
|---|---|---|---|---|
| | | | | |

## Parking lot

Notes that are real but not buildable yet — waiting on content, a decision, or another note.
Revisit here rather than re-litigating them.
