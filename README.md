# nate-fish.com

Nate Fish's personal site. Next.js (App Router), no CSS framework, deployed on Vercel.

## Editing content

Every word on the site lives in `content/`. Change a file, push, and Vercel redeploys.

| File | What it holds |
| --- | --- |
| `content/site.ts` | Name, domain, LinkedIn link, hero intro, nav |
| `content/about.ts` | The About lead and the Build / Sell / Both story, education |
| `content/work.ts` | Work rows, links, the Palo Alto Networks video and product |
| `content/projects.ts` | The lab notebook. Add a new entry at the top |
| `content/writing.ts` | Field Notes intro and current topics |
| `content/beyond.ts` | Snow days (from Keel) and "Currently" |
| `content/contact.ts` | Contact headline and note |

Notes:

- A Work row's `learned` field is hidden until you fill it in.
- A "Currently" item is hidden while its `value` is empty.
- Snow days take an optional `track` (an array of `[longitude, latitude]`). With one, the map draws the real GPS line; without, it draws an illustrative shape and says so.
- The hero headline and its parse tree are in `components/ParseTree.tsx`. The words, tree lines and labels change together.

## Running it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
STATIC_EXPORT=1 npm run build   # plain static copy in /out
```

## Design

"Annotated": main text with monospace margin notes. Geist for structure, Newsreader for voice, Geist Mono for notes. Paper `#F3F0E8`, ink `#141412`, one accent, Proofmark `#E0452B`. All motion respects `prefers-reduced-motion`.

## Ride maps (GPS)

`lib/tracks.ts` loads a GPX track for each snow day at build time:

1. `content/tracks/YYYY-MM-DD.gpx`, if present.
2. Otherwise Keel: `GET {KEEL_TRACKS_URL}/snow-days/YYYY-MM-DD/track`, sending
   `Authorization: Bearer {KEEL_TRACKS_TOKEN}` when that variable is set.
   Expected: `200` with the GPX as the body (`application/gpx+xml`), or `404`
   when the day has no track. Any error falls back to the illustrative map.

Tracks are simplified and split into runs and lifts by elevation, so only a
light outline ships to the browser. Nothing calls Keel from a visitor's browser.
