// far_samples.mjs: far_frame_man.mjs with --covers (B3742 (2): the rough tier's samples at the dots' px, on the page itself); see the loop below.
// far_frame_man.mjs: far_frame.mjs with --man Vince|Sal|Donnie (B3571 (5): the row for all three men); the rest as below.
// A frame of the engine's own night with a head file of Vince's given to the page in place of the tier's (lead's B2956 (3)).
// far_frame.sh copies this into the scratch worktree's pipeline/mouth and runs it there:
//   node pipeline/mouth/far_frame.mjs --tier film --head <file.glb> --seed 2 --tick 3998 --preset night.open --w 1280 --h 720
//        --from 0,1.25,0.898 --at 625,520 --fovs 13.3,70 --out <dir>
// The page opens the preset's night with the seed and is stepped to the tick by the engine's own step: nothing of the men's
// state is set by hand and the line's sound and face files are the tree's. The eye stands at --from (the seat's) and is aimed
// so that the point the world's state names as Vince's mouth falls on the px --at of the first lens named (chosen so that
// the boxes of lip_crest_lit.json hold the mouth as they do on the laugh's still); the other lenses keep that aim.
// What the page says of Vince at the tick, and the aim, go to <dir>/<tier>.back.json.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { openPage, pngOf } from "../../tools/lib/page.mjs";

const argv = process.argv.slice(2);
const flag = (n, d = null) => { const i = argv.indexOf(`--${n}`); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
const nums = (t) => t.split(",").map(Number);
const MAN = flag("man", "Vince"); const man = MAN.toLowerCase(); const tier = flag("tier", "film"); const HEAD = flag("head"); const seed = Number(flag("seed")); const tick = Number(flag("tick")); const OUT = resolve(flag("out"));
const W = Number(flag("w", "1280")); const H = Number(flag("h", "720")); const from = nums(flag("from")); const at = nums(flag("at")); const fovs = nums(flag("fovs"));
const sub = (a, b) => a.map((v, i) => v - b[i]); const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0); const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Where a point falls in the picture of an eye at `from` aimed at `aim`, upright lens `fov` degrees. */
const px = (p, aim, fov) => { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const d = sub(p, from); const t = Math.tan((fov * Math.PI) / 360); return [W / 2 + (dot(d, r) / dot(d, f) / t) * (H / 2), H / 2 - (dot(d, u) / dot(d, f) / t) * (H / 2)]; };
/** The aim that lays the point on the px wanted. */
const aimFor = (p, want, fov) => { let aim = p.slice(); for (let i = 0; i < 40; i++) { const f = norm(sub(aim, from)); const r = norm(cross(f, [0, 1, 0])); const u = cross(r, f); const got = px(p, aim, fov); const D = Math.hypot(...sub(p, from)); const k = (Math.tan((fov * Math.PI) / 360) * D) / (H / 2); aim = aim.map((v, j) => v + r[j] * (got[0] - want[0]) * k - u[j] * (got[1] - want[1]) * k); } return aim; };
mkdirSync(OUT, { recursive: true });
const { page, close } = await openPage({ width: W, height: H, tier, seed, query: { preset: flag("preset", "night.open") } });
try {
  const body = readFileSync(resolve(HEAD));
  await page.route(`**/${man}-head.${tier === "rough" ? "rough" : "film"}.glb*`, (route) => route.fulfill({ status: 200, contentType: "model/gltf-binary", body }));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => Boolean(window.vrPoker && window.vrPoker.ready), null, { timeout: 600000 });
  await page.evaluate(() => window.vrPoker.ready);
  const back = await page.evaluate(({ tick, MAN }) => {
    const start = window.vrPoker.state().tick; window.vrPoker.step(tick - start);
    const w = window.vrPoker.state(); const m = w.men[MAN];
    return { startedAtTick: start, tick: w.tick, seed: w.seed, lineId: m.lineId, lastLineId: m.lastLineId ?? null, lineSince: m.lineSince, lineUntil: m.lineUntil, action: m.action, actionSince: m.actionSince, actionUntil: m.actionUntil, lookAt: m.lookAt, mouth: m.mouth, head: m.head, speaking: w.talk.speaking.map((l) => ({ lineId: l.lineId, speaker: l.speaker, what: l.what, startTick: l.startTick, endTick: l.endTick })) };
  }, { tick, MAN });
  const aim = aimFor(back.mouth, at, fovs[0]).map((v) => Math.round(v * 1e5) / 1e5);
  Object.assign(back, { eye: from, aim, mouthPointFallsAtPx: Object.fromEntries(fovs.map((f) => [String(f), px(back.mouth, aim, f).map((v) => Math.round(v * 10) / 10)])) });
  writeFileSync(`${OUT}/${tier}.back.json`, JSON.stringify(back, null, 1));
  // --covers all,0.25,0.5,0.75,0.25i,0.5i,0.75i: one still for each, the page's own drawing with GL's SAMPLE_COVERAGE set on the page's own context
  // before the still (value, i = inverted): the scene's draws then write only the samples of the mask in the tier's 4-sample target, the others keep the
  // clear. Nothing else of the page is touched; the state is put back after.
  for (const cv of flag("covers", "all").split(",")) {
    const c = cv === "all" ? null : { v: parseFloat(cv), inv: cv.endsWith("i") };
    const got = await page.evaluate((c) => { const out = []; for (const el of document.querySelectorAll("canvas")) { const gl = el.getContext("webgl2"); if (!gl) continue; if (c === null) gl.disable(gl.SAMPLE_COVERAGE); else { gl.enable(gl.SAMPLE_COVERAGE); gl.sampleCoverage(c.v, c.inv); } out.push({ on: gl.isEnabled(gl.SAMPLE_COVERAGE), value: gl.getParameter(gl.SAMPLE_COVERAGE_VALUE), invert: gl.getParameter(gl.SAMPLE_COVERAGE_INVERT), w: el.width, h: el.height }); } return out; }, c);
    const url = await page.evaluate((c) => { window.vrPoker.setCamera(c.from, c.aim, c.fov); return window.vrPoker.still("eyes"); }, { from, aim, fov: fovs[0] });
    const file = `${OUT}/${man}_${tier}_cam${fovs[0]}_cover${cv}.png`; writeFileSync(file, pngOf(url)); console.log(file, JSON.stringify(got));
  }
  await page.evaluate(() => { for (const el of document.querySelectorAll("canvas")) { const gl = el.getContext("webgl2"); if (gl) gl.disable(gl.SAMPLE_COVERAGE); } });
  console.log(JSON.stringify(back));
} finally {
  await close();
}
