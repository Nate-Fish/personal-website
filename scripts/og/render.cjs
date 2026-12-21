// Draws the share images in public/og from the built site, so they use its real fonts and headline.
const { chromium } = require("playwright");
const SITE = process.env.SITE || "http://localhost:4173";
const frame = "position:relative;width:1200px;height:630px;padding:56px 64px;display:flex;flex-direction:column;justify-content:space-between;background:var(--paper);overflow:hidden";
const row = (a, b) => `<div style="display:flex;justify-content:space-between;align-items:baseline;font-size:26px;letter-spacing:-.01em"><span style="font-weight:500">${a}</span><span style="color:var(--graphite)">${b}</span></div>`;

(async () => {
  const browser = await chromium.launch();
  const draw = async (path, build, out) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
    await page.goto(SITE + path);
    const html = await page.evaluate(build);
    await page.evaluate((h) => { document.body.innerHTML = h; }, html.replace("FRAME", frame).replace("TOP", row("Nate Fish", "nate-fish.com")));
    await page.addStyleTag({ content: ".tree-labels{font-size:18px}.tree path{stroke-width:2}" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: out });
    await page.close();
  };
  await draw("/", () => `<div style="FRAME">TOP${document.querySelector(".tree-wide").outerHTML}<div style="font-size:26px;color:var(--graphite)">Product manager at Palo Alto Networks</div></div>`, "public/og/site.png");
  await draw("/shark-bytes", () => {
    const fin = document.querySelector(".sb-title-fin").outerHTML.replace("<svg", '<svg style="width:220px;margin:0"');
    return `<div style="FRAME">TOP<div style="display:flex;align-items:flex-end;gap:36px;font-size:148px;line-height:1;letter-spacing:-.05em;white-space:nowrap">Shark Bytes${fin}</div><div style="font-family:var(--serif);font-size:38px;line-height:1.2">A weekly read on the DNS security market.</div></div>`;
  }, "public/og/shark-bytes.png");
  await browser.close();
})();
