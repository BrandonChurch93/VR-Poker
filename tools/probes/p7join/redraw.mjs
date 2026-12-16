// A probe, not a gate (B8620): one page, the named frames drawn in the named order by vrPoker.still("eyes", frame);
// after each, the PNG's sha256 and what the shop's card says of itself (window.vrPokerShop.canvas(): its canvas as
// drawn last, the same drawing made once more on a new canvas, and the dollars it was drawn with).
// A frame drawn twice in one page should give one sha256. Exit 1 when any frame gave two.
//   node tools/probes/p7join/redraw.mjs <siteDir> <take.json> <outDir> <tier> <frame,frame,...> [keep]
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { browserArgs } from "../../../tools/lib/browser.mjs";
import { findBrowser } from "../../../tools/lib/paths.mjs";
import { serveDirs } from "../../../tools/lib/frozen.mjs";
const [site, takeFile, outDir, tier, frames, keep] = process.argv.slice(2);
const sha = (b) => createHash("sha256").update(b).digest("hex");
const out = resolve(outDir);
mkdirSync(out, { recursive: true });
const handed = join(out, `handed.${tier}`);
rmSync(handed, { recursive: true, force: true });
mkdirSync(handed, { recursive: true });
writeFileSync(join(handed, "clip-take.json"), readFileSync(takeFile));
const served = await serveDirs([resolve(site), handed]);
const browser = await chromium.launch({ executablePath: findBrowser(), headless: true, args: browserArgs });
const rec = { what: "redraw probe", tier, site, take: sha(readFileSync(takeFile)), order: frames, draws: [] };
// CARD=end (the default) reads the card once, after the last frame; CARD=each after every frame; CARD=none never.
// Reading the card's canvas changes how the browser draws it afterwards (MEASURED on C: 1,460 pixels of the card
// moved by up to 14 of 255 after a read), so "each" is not a fair redraw test.
const CARD = process.env.CARD || "end";
const list = frames.split(",").map(Number);
const seen = new Map();
let two = 0;
try {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })).newPage();
  page.on("pageerror", (e) => console.log(`page error: ${String(e.message).split("\n")[0]}`));
  await page.goto(`${served.address}?mode=capture&tier=${tier}&w=1280&h=720`, { waitUntil: "load" });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 1200000 });
  await page.evaluate(() => window.vrPoker.ready);
  await page.evaluate(async () => { const text = await (await fetch("/clip-take.json", { cache: "no-store" })).text(); await window.vrPoker.loadTake(text); window.vrPoker.setCaptions(true); });
  let n = 0;
  for (const f of list) {
    const r = await page.evaluate((arg) => {
      const url = window.vrPoker.still("eyes", arg.i);
      const shop = window.vrPokerShop;
      const c = arg.card && shop && typeof shop.canvas === "function" ? shop.canvas() : null;
      return { url, card: c ? { width: c.width, height: c.height, rgba: c.rgba, again: c.again, drew: c.drew } : null };
    }, { i: f, card: CARD === "each" || (CARD === "end" && n === list.length - 1) });
    const png = Buffer.from(r.url.split(",")[1], "base64");
    const d = { n, frame: f, png: sha(png) };
    if (r.card) Object.assign(d, { card: sha(Buffer.from(r.card.rgba, "base64")), cardAgain: sha(Buffer.from(r.card.again, "base64")), cardSize: [r.card.width, r.card.height], drew: r.card.drew });
    if (keep) { writeFileSync(join(out, `n${n}.f${String(f).padStart(4, "0")}.png`), png); if (r.card) { writeFileSync(join(out, `n${n}.f${String(f).padStart(4, "0")}.card.rgba`), Buffer.from(r.card.rgba, "base64")); writeFileSync(join(out, `n${n}.f${String(f).padStart(4, "0")}.card.again.rgba`), Buffer.from(r.card.again, "base64")); } }
    const first = seen.get(f);
    const same = first === undefined ? "first" : first === d.png ? "same as its first" : "DIFFERS from its first";
    if (first === undefined) seen.set(f, d.png); else if (first !== d.png) two += 1;
    d.same = same;
    rec.draws.push(d);
    console.log(`draw ${n}: frame ${f}, png ${d.png.slice(0, 12)} (${same})` + (r.card ? `, card ${d.card.slice(0, 12)}${d.card === d.cardAgain ? " = drawn anew" : " NOT as drawn anew " + d.cardAgain.slice(0, 12)}, dollars ${r.card.drew.dollars}, view ${r.card.drew.view}` : ", no card read"));
    n += 1;
  }
} finally {
  await browser.close().catch(() => {});
  await served.close();
  rmSync(handed, { recursive: true, force: true });
  rec.framesThatGaveTwoPictures = two;
  writeFileSync(join(out, "redraw.record.json"), JSON.stringify(rec, null, 1));
}
console.log(two ? `FAIL: ${two} redraw(s) differ from the frame's first drawing` : "PASS: every frame drawn again gave its first picture");
process.exit(two ? 1 : 0);
