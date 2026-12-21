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
| `content/shark-bytes.ts` | Shark Bytes page copy |
| `content/shark-bytes/*.md` | Shark Bytes issues, one Markdown file per week |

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

## Shark Bytes (weekly DNS security digest)

`/shark-bytes` lists every issue; `/shark-bytes/YYYY-MM-DD` is one issue;
`/shark-bytes/feed.xml` is the RSS feed. Each issue is a Markdown file in
`content/shark-bytes/` (front matter, then `## ` sections of `- ` bullets with
`**bold**` leads and `[Source](https://…)` links). Edit or add one by hand any time.

`.github/workflows/shark-bytes.yml` runs every Monday at 6 AM Pacific:

1. `scripts/shark-bytes/generate.mts` asks Claude (`claude-opus-5-5`, web search and
   fetch) for the past week's DNS security news and writes the issue. Links that
   didn't come from a page Claude actually opened are sent back for fixing, then rejected.
2. The site is built to check nothing broke, and the issue is pushed to `main`.
3. `scripts/shark-bytes/send.mts` emails the issue over SMTP.

Run it by hand from GitHub → Actions → Shark Bytes → Run workflow. Secrets it needs:
`ANTHROPIC_API_KEY`, `SMTP_USER` (a Gmail address), `SMTP_PASS` (a Gmail
[app password](https://myaccount.google.com/apppasswords)) and optionally `MAIL_TO`.
The vendor and topic lists are at the top of `generate.mts`.

`node scripts/shark-bytes/preview-email.mts` writes the latest issue's email to
`/tmp/shark-bytes-email.html` so you can see it without sending.
