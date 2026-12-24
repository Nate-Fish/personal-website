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
| `content/shark-bytes/topics.json` | Shark Bytes editions: names, blurbs, what each one watches |
| `content/shark-bytes/<edition>/*.md` | Shark Bytes issues, one Markdown file per edition per week |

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

## Project pages

A page in `content/project-pages.ts` stays off the site while any [bracketed] text is left in it.

## Share images

`public/og/*.png` are what LinkedIn, X and iMessage show. After changing the headline, run
`npm run build`, serve `/out` on port 4173, then `node scripts/og/render.cjs` (needs Playwright).

## Hosting (Cloudflare)

Workers & Pages → Create → Import a repository → this repo, branch `main`.
Build command `npm run build`, deploy command `npx wrangler deploy`
(`wrangler.jsonc` points Cloudflare at `/out`). Then Settings → Domains &
Routes → add the custom domains `nate-fish.com` and `www.nate-fish.com`.

## Shark Bytes (weekly network security digest, one edition per area)

An independent side project, built only from public sources. The editions (DNS,
intrusion prevention, sandboxing, web filtering, IP reputation, DLP, IoT/OT, SaaS,
certificates, post-quantum) are listed in `content/shark-bytes/topics.json`, with the
vendors and search terms each one watches. Add or rename an edition there.

`/shark-bytes` lets readers pick editions (saved in their browser and in the URL as
`?e=dns,web`) and shows each one's brief with a combined copy button.
`/shark-bytes/<edition>` is one edition, `/shark-bytes/<edition>/YYYY-MM-DD` is one issue,
and `feed.xml` under either is RSS. Old `/shark-bytes/YYYY-MM-DD` links forward to the
DNS edition. Each issue is a Markdown file in `content/shark-bytes/<edition>/`
(front matter, then `## ` sections of `- ` bullets with `**bold**` leads and
`[Source](https://…)` links). An `## In brief` section (one short line and one link per
item) becomes the copyable brief; without it, the brief is built from each item's bold
lead and first link.

Every Wednesday morning (live by about 9 AM PT) a Claude scheduled task (set up in Claude, not in this repo) reads
`topics.json`, searches the past week's public news for each edition, writes one issue
per edition, checks that `npm run build` passes, and pushes to `main`. Cloudflare
redeploys, and `.github/workflows/shark-bytes.yml` emails the new issues with
`scripts/shark-bytes/send.mts`. Nothing here needs an API key.

The email needs two repo secrets: `SMTP_USER` (a Gmail address) and `SMTP_PASS`
(a Gmail [app password](https://myaccount.google.com/apppasswords)), plus
optionally `MAIL_TO`. Only the DNS edition is emailed unless you set the repo variable
`MAIL_EDITIONS` (for example `dns,web` or `all`). To resend an issue: Actions → Shark Bytes email → Run workflow.

### Subscribers

Readers sign up on `/shark-bytes` with an email and their editions. `worker/index.ts`
(a Cloudflare Worker in front of the static site) stores them in Workers KV, never in
this repo. It also serves the unsubscribe link and a private list at `/admin`.

- Worker secrets (Cloudflare → Workers → personal-website → Settings → Variables and
  secrets): `ADMIN_PASSWORD` for `/admin`, and `SEND_TOKEN`, a long random string.
- GitHub Actions secret: `SEND_TOKEN`, the same value. When new issues land, the workflow
  runs `scripts/shark-bytes/send-subscribers.mts`, which fetches the list and emails each
  subscriber their editions (full issue for one, a digest of briefs for several) through
  the same Gmail account. `DRY_RUN=1` prints who would get what.
- New signups get a welcome email, and Nate gets an alert, from
  `.github/workflows/shark-bytes-signups.yml` (`scripts/shark-bytes/notify-signups.mts`).
  With the optional Worker secret `GITHUB_TOKEN` (a fine-grained token with Actions: read
  and write on this repo only), the Worker starts that job the moment someone signs up.
  Without it, only the schedule runs it, which GitHub delays to every few hours.
- Local testing: put `ADMIN_PASSWORD` and `SEND_TOKEN` in `.dev.vars`, `npm run build`,
  then `npx wrangler dev`.

`node scripts/shark-bytes/preview-email.mts` writes the latest DNS issue's email to
`/tmp/shark-bytes-email.html` so you can see it without sending.
