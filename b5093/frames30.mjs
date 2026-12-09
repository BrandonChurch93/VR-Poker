// B5093 (3): 30 frames in a row by the recorder's one call, each frame's sha256. Outside the repo; changes no file.
// node frames30.mjs <tree> <dist> <tier> <W>x<H> <from> <count> <out.json>
// The page is opened as tools/clip.mjs opens it (openSite of the tree's tools/lib/frozen.mjs, mode=capture), the take
// made and loaded as it does. The call: stillOf of the tree's tools/clip.mjs where it has one (after the change);
// else the line clip.mjs holds today, page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i }).
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
const [tree, dist, tier, size, from, count, out] = process.argv.slice(2);
const [width, height] = size.split("x").map(Number);
const { openSite } = await import(`${tree}/tools/lib/frozen.mjs`);
const clip = await import(`${tree}/tools/clip.mjs`);
const view = "room.v1", preset = "hand.before-draw", seed = 1987;
const t0 = Date.now();
const opened = await openSite(dist, { width, height, tier, seed, query: { preset } });
const { page } = opened;
const rows = []; let failed = null; let by = "";
try {
  const made = await page.evaluate(async ({ preset, seed }) => {
    const text = (await window.vrPoker.makeTake({ preset, seed })).text;
    return { frames: (await window.vrPoker.loadTake(text)).frames };
  }, { preset, seed });
  const info = await page.evaluate(() => window.vrPoker.info());
  by = typeof clip.stillOf === "function" ? "tools/clip.mjs stillOf" : "the line of tools/clip.mjs, by hand here";
  const draw = typeof clip.stillOf === "function" ? (i) => clip.stillOf(page, view, i) : (i) => page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i });
  console.log(`ready in ${((Date.now() - t0) / 1000).toFixed(1)} s; the take has ${made.frames} frames; drawer: ${info.renderer ?? info.gpu ?? "not said by info()"}; call: ${by}`);
  for (let i = Number(from); i < Number(from) + Number(count); i++) {
    const f0 = Date.now();
    const png = Buffer.from((await draw(i)).split(",")[1], "base64");
    const calls = await page.evaluate(() => window.vrPoker.stats?.()?.calls ?? null).catch(() => null);
    rows.push({ frame: i, sha256: createHash("sha256").update(png).digest("hex"), bytes: png.length, seconds: (Date.now() - f0) / 1000, calls });
  }
} catch (e) { failed = String(e?.message ?? e).split("\n")[0]; }
await opened.close();
writeFileSync(out, JSON.stringify({ tree, dist, tier, width, height, view, preset, seed, by, failed, rows }, null, 1));
const secs = rows.map((r) => r.seconds);
console.log(`${rows.length} frames (${from} to ${Number(from) + rows.length - 1}), ${new Set(rows.map((r) => r.sha256)).size} different pictures, draw calls ${Math.min(...rows.map((r) => r.calls))} to ${Math.max(...rows.map((r) => r.calls))}, seconds a frame ${Math.min(...secs).toFixed(2)} to ${Math.max(...secs).toFixed(2)}, sum ${secs.reduce((a, b) => a + b, 0).toFixed(1)}${failed ? `; FAILED: ${failed}` : ""}`);
