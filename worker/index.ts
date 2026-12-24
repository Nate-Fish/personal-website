// Cloudflare Worker in front of the static site. It only handles Shark Bytes subscriptions:
//
//   POST /api/subscribe        a reader signs up (email + editions). Stored in Workers KV.
//   GET|POST /unsubscribe      one-click unsubscribe from the link in every email
//   GET /api/subscribers       the list, for the GitHub Action that sends issues (needs SEND_TOKEN)
//   GET|DELETE /api/new-signups  signups not yet reported to Nate, for the notify Action (needs SEND_TOKEN)
//   /admin                     Nate's private subscriber list (needs ADMIN_PASSWORD)
//
// Everything else is the static site in /out. Subscriber emails never touch the public repo.
//
// Secrets (Cloudflare dashboard → Workers → personal-website → Settings → Variables and secrets):
//   ADMIN_PASSWORD  the password for /admin
//   SEND_TOKEN      a long random string; the same value is a GitHub Actions secret

import topics from "../content/shark-bytes/topics.json";

interface KV {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
  list(opts: { prefix: string; cursor?: string; limit?: number }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>;
}
interface Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  SUBSCRIBERS: KV;
  ADMIN_PASSWORD?: string;
  SEND_TOKEN?: string;
  // Optional. A GitHub fine-grained token with Actions: read and write on this repo. When set,
  // each new signup starts the signup email job right away instead of waiting for its schedule.
  GITHUB_TOKEN?: string;
}
interface Ctx {
  waitUntil(p: Promise<unknown>): void;
}

const REPO = "Nate-Fish/personal-website";
const SIGNUP_WORKFLOW = "shark-bytes-signups.yml";

async function startSignupJob(env: Env) {
  if (!env.GITHUB_TOKEN) return;
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/actions/workflows/${SIGNUP_WORKFLOW}/dispatches`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "shark-bytes-worker",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref: "main" }),
    });
    if (!res.ok) console.error(`Starting the signup job failed: ${res.status}`);
  } catch (err) {
    console.error(`Starting the signup job failed: ${err instanceof Error ? err.message : err}`);
  }
}
type Subscriber = { email: string; editions: string[]; token: string; created: string; updated: string };

const EDITIONS: { id: string; name: string }[] = topics.editions.map((e) => ({ id: e.id, name: e.name }));
const EDITION_IDS = new Set(EDITIONS.map((e) => e.id));
const EMAIL = /^[^\s@<>"',;]{1,64}@[^\s@<>"',;]{1,190}\.[a-z]{2,24}$/i;
const COOKIE = "sb_admin";

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function hmac(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}
// Compare via HMAC digests so timing doesn't leak the secret.
async function same(a: string, b: string) {
  const k = crypto.getRandomValues(new Uint8Array(16)).join(",");
  return (await hmac(k, a)) === (await hmac(k, b));
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function page(title: string, body: string, status = 200, extra: Record<string, string> = {}) {
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)}</title>
<style>body{margin:0;background:#F3F0E8;color:#141412;font:16px/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif}main{max-width:960px;margin:0 auto;padding:48px 24px}
.k{font:11px/1.4 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57}h1{font:400 40px/1.1 Georgia,serif;margin:12px 0 24px}
table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:10px 8px;border-bottom:1px solid #D6D1C6;vertical-align:top}th{font:11px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:#5F5D57}
input{font:inherit;padding:10px 12px;border:1px solid #141412;background:#fff;min-width:260px}button{font:11px ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;background:#141412;color:#F3F0E8;border:0;padding:13px 16px;cursor:pointer}
a{color:#141412}.row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin:16px 0 32px}</style></head><body><main><p class="k">Shark Bytes</p>${body}</main></body></html>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex", ...extra } },
  );
}

async function readSubscribers(env: Env): Promise<Subscriber[]> {
  const out: Subscriber[] = [];
  let cursor: string | undefined;
  do {
    const res = await env.SUBSCRIBERS.list({ prefix: "sub:", cursor, limit: 1000 });
    for (const k of res.keys) {
      const v = await env.SUBSCRIBERS.get(k.name);
      if (v) out.push(JSON.parse(v));
    }
    cursor = res.list_complete ? undefined : res.cursor;
  } while (cursor);
  return out.sort((a, b) => b.created.localeCompare(a.created));
}

async function subscribe(req: Request, env: Env, ctx: Ctx) {
  let data: { email?: unknown; editions?: unknown; website?: unknown };
  try {
    data = await req.json();
  } catch {
    return json({ ok: false, error: "Send JSON." }, 400);
  }
  if (typeof data.website === "string" && data.website) return json({ ok: true }); // bots fill the hidden field
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  if (!EMAIL.test(email)) return json({ ok: false, error: "That doesn't look like an email address." }, 400);
  const editions = Array.isArray(data.editions) ? [...new Set(data.editions.filter((e): e is string => typeof e === "string" && EDITION_IDS.has(e)))] : [];
  if (!editions.length) return json({ ok: false, error: "Pick at least one edition." }, 400);

  // Light abuse guard: at most 10 signups per IP per hour.
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const rateKey = `rate:${ip}:${new Date().toISOString().slice(0, 13)}`;
  const count = Number((await env.SUBSCRIBERS.get(rateKey)) || 0);
  if (count >= 10) return json({ ok: false, error: "Too many signups from here. Try again later." }, 429);
  await env.SUBSCRIBERS.put(rateKey, String(count + 1));

  const now = new Date().toISOString();
  const prev = await env.SUBSCRIBERS.get(`sub:${email}`);
  const old: Subscriber | null = prev ? JSON.parse(prev) : null;
  const sub: Subscriber = {
    email,
    editions: EDITIONS.map((e) => e.id).filter((id) => editions.includes(id)),
    token: old?.token ?? hex(crypto.getRandomValues(new Uint8Array(16)).buffer),
    created: old?.created ?? now,
    updated: now,
  };
  await env.SUBSCRIBERS.put(`sub:${email}`, JSON.stringify(sub));
  if (!old) {
    await env.SUBSCRIBERS.put(`new:${now}:${email}`, JSON.stringify({ email, editions: sub.editions, created: now }));
    ctx.waitUntil(startSignupJob(env)); // welcome email + alert go out in a minute or two
  }
  return json({ ok: true, updated: !!old, editions: sub.editions });
}

async function unsubscribe(req: Request, env: Env, url: URL) {
  const email = (url.searchParams.get("e") || "").toLowerCase();
  const token = url.searchParams.get("t") || "";
  const prev = email ? await env.SUBSCRIBERS.get(`sub:${email}`) : null;
  const sub: Subscriber | null = prev ? JSON.parse(prev) : null;
  if (!sub || !(await same(sub.token, token))) {
    return page("Unsubscribe", `<h1>You're not on the list.</h1><p>This address isn't subscribed, or the link is out of date.</p><p><a href="/shark-bytes">Back to Shark Bytes</a></p>`);
  }
  if (req.method === "POST") {
    await env.SUBSCRIBERS.delete(`sub:${email}`);
    return page("Unsubscribed", `<h1>You're unsubscribed.</h1><p>${esc(email)} won't get Shark Bytes anymore.</p><p><a href="/shark-bytes">Back to Shark Bytes</a></p>`);
  }
  return page(
    "Unsubscribe",
    `<h1>Unsubscribe ${esc(email)}?</h1><form method="post"><button type="submit">Unsubscribe</button></form><p><a href="/shark-bytes">Never mind</a></p>`,
  );
}

async function adminCookie(env: Env) {
  const exp = Date.now() + 7 * 24 * 3600 * 1000;
  return `${exp}.${await hmac(env.ADMIN_PASSWORD!, `admin:${exp}`)}`;
}
async function isAdmin(req: Request, env: Env) {
  const raw = (req.headers.get("Cookie") || "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return false;
  const [exp, sig] = raw.slice(COOKIE.length + 1).split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return same(sig, await hmac(env.ADMIN_PASSWORD!, `admin:${exp}`));
}

async function admin(req: Request, env: Env, url: URL) {
  if (!env.ADMIN_PASSWORD) return page("Admin", `<h1>Not set up yet.</h1><p>Add an ADMIN_PASSWORD secret to the Worker to turn this page on.</p>`, 503);
  const secure = "Path=/admin; HttpOnly; Secure; SameSite=Strict";
  if (url.pathname === "/admin/logout") return page("Signed out", `<h1>Signed out.</h1><p><a href="/admin">Sign in again</a></p>`, 200, { "Set-Cookie": `${COOKIE}=; Max-Age=0; ${secure}` });
  if (req.method === "POST" && url.pathname === "/admin/login") {
    const form = await req.formData();
    const pw = String(form.get("password") || "");
    if (await same(pw, env.ADMIN_PASSWORD)) {
      return new Response(null, { status: 303, headers: { Location: "/admin", "Set-Cookie": `${COOKIE}=${await adminCookie(env)}; Max-Age=604800; ${secure}`, "Cache-Control": "no-store" } });
    }
    await new Promise((r) => setTimeout(r, 1000));
    return page("Admin", loginForm("Wrong password."), 401);
  }
  if (!(await isAdmin(req, env))) return page("Admin", loginForm(), 401);

  const subs = await readSubscribers(env);
  if (url.pathname === "/admin/subscribers.csv") {
    const csv = ["email,editions,signed_up", ...subs.map((s) => `${s.email},"${s.editions.join(" ")}",${s.created}`)].join("\n");
    return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=shark-bytes-subscribers.csv", "Cache-Control": "no-store" } });
  }
  const names = new Map(EDITIONS.map((e) => [e.id, e.name]));
  const counts = EDITIONS.map((e) => `${esc(e.name)}: ${subs.filter((s) => s.editions.includes(e.id)).length}`).join(" · ");
  const rows = subs
    .map((s) => `<tr><td>${esc(s.email)}</td><td>${s.editions.length === EDITIONS.length ? "All" : s.editions.map((e) => esc(names.get(e) ?? e)).join(", ")}</td><td>${esc(s.created.slice(0, 10))}</td></tr>`)
    .join("");
  return page(
    "Subscribers",
    `<h1>${subs.length} ${subs.length === 1 ? "subscriber" : "subscribers"}</h1><p class="k">${counts}</p>
<div class="row"><a href="/admin/subscribers.csv">Download CSV</a><a href="/admin/logout">Sign out</a></div>
<table><thead><tr><th>Email</th><th>Editions</th><th>Signed up</th></tr></thead><tbody>${rows || `<tr><td colspan="3">No one yet.</td></tr>`}</tbody></table>`,
  );
}
const loginForm = (err = "") =>
  `<h1>Subscribers</h1>${err ? `<p>${esc(err)}</p>` : ""}<form method="post" action="/admin/login" class="row"><input type="password" name="password" placeholder="Password" autocomplete="current-password" required autofocus><button type="submit">Sign in</button></form>`;

export default {
  async fetch(req: Request, env: Env, ctx: Ctx): Promise<Response> {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p === "/api/subscribe") return req.method === "POST" ? subscribe(req, env, ctx) : json({ ok: false }, 405);
      if (p === "/unsubscribe") return unsubscribe(req, env, url);
      if (p === "/api/subscribers") {
        const auth = req.headers.get("Authorization") || "";
        if (!env.SEND_TOKEN || !(await same(auth, `Bearer ${env.SEND_TOKEN}`))) return json({ ok: false }, 401);
        return json({ ok: true, subscribers: (await readSubscribers(env)).map(({ email, editions, token }) => ({ email, editions, token })) });
      }
      if (p === "/api/new-signups") {
        const auth = req.headers.get("Authorization") || "";
        if (!env.SEND_TOKEN || !(await same(auth, `Bearer ${env.SEND_TOKEN}`))) return json({ ok: false }, 401);
        if (req.method === "DELETE") {
          const { keys } = (await req.json()) as { keys?: string[] };
          for (const k of keys ?? []) if (k.startsWith("new:")) await env.SUBSCRIBERS.delete(k);
          return json({ ok: true });
        }
        const list = await env.SUBSCRIBERS.list({ prefix: "new:", limit: 1000 });
        const signups = [];
        for (const k of list.keys) {
          const v = await env.SUBSCRIBERS.get(k.name);
          if (!v) continue;
          const signup = JSON.parse(v) as { email: string };
          const current = await env.SUBSCRIBERS.get(`sub:${signup.email}`);
          // token is for the welcome email's unsubscribe link; null if they already left
          signups.push({ key: k.name, ...signup, token: current ? (JSON.parse(current) as Subscriber).token : null });
        }
        return json({ ok: true, signups });
      }
      if (p === "/admin" || p.startsWith("/admin/")) return admin(req, env, url);
    } catch (err) {
      console.error(err);
      return json({ ok: false, error: "Something went wrong. Try again." }, 500);
    }
    return env.ASSETS.fetch(req);
  },
};
