#!/usr/bin/env node
// node kit/notes/third_reader/hands/page_still.mjs TAKE.json OUT_PREFIX [--tier rough|film] [--size 1280x720]
// Stills of the page's own drawing of a take made by page_take.ts: the page loads the take (window.vrPoker.loadTake)
// and draws the frame at which the hand holds the thing at its highest (the look), from the player's eyes and from four places
// that stand in the hand's own frame: over its back, under its palm, from the thumb's side, from before the fingertips. One browser. Prints MADE, never PASS.
import { readFileSync, writeFileSync } from "node:fs";
import { args, openPage, pngOf } from "../../../../tools/lib/page.mjs";
const a = args();
const argv = process.argv.slice(2).filter((x, i, l) => !x.startsWith("--") && !(i > 0 && l[i - 1].startsWith("--")));
const takeFile = argv[0], prefix = argv[1] ?? "/tmp/page_still";
const tier = a.flag("tier", "rough");
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const text = readFileSync(takeFile, "utf8");
const info = JSON.parse(readFileSync(takeFile + ".shots.json", "utf8"));
const whole = info.shots.filter((s) => s.blend >= 1 && s.tick % 2 === 0);
if (!whole.length) throw new Error("the grip is whole on no tick of the take");
const look = whole.reduce((m, s) => (s.wrist.p[1] > m.wrist.p[1] ? s : m));
const t = look.thing, thumb = info.side === "right" ? -1 : 1;
// the views stand in the hand's own frame (-y the palm's side, -z along the fingers), so they see the same of the hand whatever its turn
const rot = (q, v) => {
  const [x, y, z, w] = q;
  const ix = w * v[0] + y * v[2] - z * v[1], iy = w * v[1] + z * v[0] - x * v[2], iz = w * v[2] + x * v[1] - y * v[0], iw = -x * v[0] - y * v[1] - z * v[2];
  return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
};
const from = (local) => { const r = rot(look.wrist.q, local); return [t[0] + r[0], t[1] + r[1], t[2] + r[2]]; };
// --far F stands the eye F times as far (a big thing fills the near view); --fov N narrows or widens it
const far = Number(a.flag("far", "1")), fov = Number(a.flag("fov", "30"));
const views = [
  ["eyes", null],
  ["back", { place: from([0.02 * thumb * far, 0.26 * far, 0.06 * far]), aim: t, fov }],
  ["palm", { place: from([0.02 * thumb * far, -0.26 * far, 0.06 * far]), aim: t, fov }],
  ["thumbside", { place: from([0.26 * thumb * far, -0.02 * far, -0.02 * far]), aim: t, fov }],
  ["front", { place: from([0.03 * thumb * far, -0.03 * far, -0.26 * far]), aim: t, fov }],
];
const { page, close, consoleLines } = await openPage({ width, height, tier, seed: 1987, query: { preset: "night.later" } });
let code = 0;
try {
  await page.evaluate(async (take) => { await window.vrPoker.loadTake(take); }, text);
  for (const [name, cam] of views) {
    await page.evaluate((c) => window.vrPoker.setCamera(c ? c.place : null, c ? c.aim : undefined, c ? c.fov : undefined), cam);
    const url = await page.evaluate((frame) => window.vrPoker.still("eyes", frame), look.tick / 2);
    const file = `${prefix}.${info.kind}.${info.side}.${name}.png`;
    writeFileSync(file, pngOf(url));
    console.log(`MADE ${file}: ${info.kind} in the ${info.side} hand, tick ${look.tick} of the take (frame ${look.tick / 2}), view ${name}, tier ${tier}, ${width}x${height}`);
  }
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-8)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
