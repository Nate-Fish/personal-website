# nate-fish.com

Nate Fish's personal site. Next.js (App Router), no CSS framework, built as a static site for Cloudflare.

## Editing content

Every word on the site lives in `content/`. Change a file, push, and Cloudflare rebuilds.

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
npm run build                   # static site in /out
```

## Design

"Annotated": main text with monospace margin notes. Geist for structure, Newsreader for voice, Geist Mono for notes. Paper `#F3F0E8`, ink `#141412`, one accent, Proofmark `#E0452B`. All motion respects `prefers-reduced-motion`.

## Ride maps (GPS)

`lib/tracks.ts` reads `content/tracks/YYYY-MM-DD.gpx` for each snow day at build
time, splits it into runs and lifts by elevation, simplifies it and draws it in
the map's illustrative style. Days without a file keep the drawn map.

## Hosting (Cloudflare)

Workers & Pages → Create → Import a repository → this repo, branch `main`.
Build command `npm run build`, deploy command `npx wrangler deploy`
(`wrangler.jsonc` points Cloudflare at `/out`). Then Settings → Domains &
Routes → add the custom domains `nate-fish.com` and `www.nate-fish.com`.
