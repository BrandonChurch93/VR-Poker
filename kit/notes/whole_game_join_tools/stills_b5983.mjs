#!/usr/bin/env node
// Scratch stills for the lead's B5983 (4)(a). Not a proof. The bytes of stills_b5802.mjs but for: --only rest (no laugh is drawn,
// no --frames file is read), --seat-only (the seat still alone), the free disk read before each draw (a draw that would begin
// under FLOOR_MB + 20 MB is not begun and is said), and the record's words. Run from a clean whole tree:
//   node /tmp/stills_b5983/stills.mjs --mode draw --tier film --only rest --out DIR
//   node /tmp/stills_b5983/stills.mjs --mode draw --tier rough --only rest --seat-only --out DIR
// The words below are those of stills_b5802.mjs:
//   node /tmp/stills_b5802/stills.mjs --mode scan  --out DIR                 (rough, 320x180: each man's laugh line, jawOpen by frame)
//   node /tmp/stills_b5802/stills.mjs --mode draw --tier film|rough --out DIR --frames FILE
// Rest: take hand.before-draw, seed 1987, frame 33, view room.v1 (the join's men.mjs): the seat whole, then each man at
// 3 times the seat view's size, the free camera at the seat's eye place aimed 0.08 m under his head mount.
// Laugh: take night.first, seed 1988, the man's laugh line alone (Sal F1.03, Vince C6.21, Donnie F1.33: the three clips
// tests/faces.laugh-squeeze.test.ts names), captions off, at the frame FILE names, the same 3x camera rule with the
// mount as FILE holds it for that frame. No text is drawn in any picture.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const cwd = process.cwd();
const { args, openPage, pngOf, now, seconds, writeRecord } = await import(pathToFileURL(join(cwd, "tools/lib/page.mjs")).href);
const a = args();
const mode = a.flag("mode", "draw");
const tier = a.flag("tier", "rough");
const outDir = a.flag("out");
if (!outDir) throw new Error("Give --out DIR.");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const MOUNTS = { sal: "sal_head_mount", vince: "vince_head_mount", donnie: "donnie_head_mount" };
const LINES = { sal: "F1.03", vince: "C6.21", donnie: "F1.33" };
const NIGHT = "night.first";
const NIGHT_SEED = 1988;
const REST = "hand.before-draw";
const REST_SEED = 1987;
const REST_FRAME = 33;
const mountOf = (page, name) => page.evaluate((name) => {
  let scene = window.vrPokerWorld.lights.group;
  while (scene.parent) scene = scene.parent;
  const o = scene.getObjectByName(name);
  if (!o) return null;
  o.updateWorldMatrix(true, false);
  const e = o.matrixWorld.elements;
  let jawOpen = null;
  o.traverse((x) => { if (jawOpen === null && x.isMesh && x.morphTargetDictionary && x.morphTargetInfluences && typeof x.morphTargetDictionary.jawOpen === "number") jawOpen = x.morphTargetInfluences[x.morphTargetDictionary.jawOpen]; });
  return { at: [e[12], e[13], e[14]], jawOpen };
}, name);
let code = 0;
if (mode === "scan") {
  const out = {};
  for (const [man, line] of Object.entries(LINES)) {
    const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: NIGHT_SEED, query: { preset: NIGHT, line } });
    try {
      const ticks = await page.evaluate(async ({ preset, seed, line }) => {
        const api = window.vrPoker; await api.ready;
        const t = await api.makeTake({ preset, seed, captions: false, line });
        await api.loadTake(t.text); api.setCaptions(false);
        return { ticks: t.ticks, sha256: t.sha256 };
      }, { preset: NIGHT, seed: NIGHT_SEED, line });
      const frames = Math.floor(ticks.ticks / 2);
      const rows = [];
      for (let f = 0; f <= frames; f++) {
        await page.evaluate((f) => window.vrPoker.frame(f), f);
        const m = await mountOf(page, MOUNTS[man]);
        rows.push({ frame: f, jawOpen: m ? m.jawOpen : null, at: m ? m.at : null });
      }
      let best = rows[0];
      for (const r of rows) if ((r.jawOpen ?? -1) > (best.jawOpen ?? -1)) best = r;
      out[man] = { line, takeSha256: ticks.sha256, takeTicks: ticks.ticks, frames, peakFrame: best.frame, peakJawOpen: best.jawOpen, mountAtPeak: best.at, jawOpenByFrame: rows.map((r) => r.jawOpen === null ? null : Number(r.jawOpen.toFixed(4))) };
      console.log(`${man} ${line}: ${frames + 1} frames, greatest jawOpen ${best.jawOpen} at frame ${best.frame}, mount ${JSON.stringify(best.at)}`);
    } catch (e) { code = 1; console.error(`scan ${man} failed: ${e.message}`); } finally { await close(); }
  }
  writeFileSync(join(outDir, "laugh_frames.json"), JSON.stringify({ commit: fullCommit(), what: "B5802 (3) scratch: each man's laugh line on rough at 320x180, jawOpen of his head by frame; the peak is the first frame of the greatest jawOpen", preset: NIGHT, seed: NIGHT_SEED, men: out }, null, 2) + "\n");
  process.exit(code);
}
const onlyRest = a.flag("only", "") === "rest";
const seatOnly = process.argv.includes("--seat-only");
const FLOOR_MB = 1100;
const freeMb = () => Number(execFileSync("df", ["-m", "/"], { encoding: "utf8" }).trim().split("\n").pop().trim().split(/\s+/)[3]);
const frames = onlyRest ? {} : JSON.parse(readFileSync(a.flag("frames"), "utf8")).men;
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const saveTo = async (page, info, name, extra, draw) => {
  const freeBefore = freeMb();
  if (freeBefore < FLOOR_MB + 20) { console.log(`${name}_${tier}: NOT BEGUN, free ${freeBefore} MB against the floor ${FLOOR_MB} MB + 20`); code = 2; return; }
  const started = now();
  const dataUrl = await draw();
  const drawSeconds = seconds(started);
  const out = join(outDir, `${name}_${tier}.png`);
  writeFileSync(out, pngOf(dataUrl));
  writeRecord(out, { commit: fullCommit(), what: `B5983 (4)(a) scratch still, not a proof: ${name}`, tier, freeDiskMbBeforeDraw: freeBefore, samples: info.samples, format, ...extra, drawSeconds });
  console.log(`${out}  ${drawSeconds.toFixed(1)} s`);
};
// Rest.
{
  const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: REST_SEED, query: { preset: REST } });
  try {
    const info = await page.evaluate(() => window.vrPoker.info());
    const takeSha256 = await page.evaluate(async ({ preset, seed }) => { const t = await window.vrPoker.makeTake({ preset, seed }); await window.vrPoker.loadTake(t.text); return t.sha256; }, { preset: REST, seed: REST_SEED });
    const base = { seed: REST_SEED, preset: REST, frame: REST_FRAME, takeSha256 };
    await saveTo(page, info, "seat_rest", { ...base, view: "room.v1" }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: REST_FRAME }));
    for (const [man, name] of (seatOnly ? [] : Object.entries(MOUNTS))) {
      const head = await mountOf(page, name);
      if (!head) { console.log(`${man}: no head mount`); code = 1; continue; }
      const camera = { place: EYE, aim: [head.at[0], head.at[1] - 0.08, head.at[2]], fov: fov3 };
      await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
      await saveTo(page, info, `${man}_3x_rest`, { ...base, view: "free camera", camera, times: TIMES, headMount: head }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: REST_FRAME }));
      await page.evaluate(() => window.vrPoker.setCamera(null));
    }
  } catch (e) { code = 1; console.error(`rest failed: ${e.message}`); for (const l of consoleLines.slice(-8)) console.error("  page " + l); } finally { await close(); }
}
// Laugh.
for (const [man, line] of (onlyRest ? [] : Object.entries(LINES))) {
  const fr = frames[man];
  const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: NIGHT_SEED, query: { preset: NIGHT, line } });
  try {
    const info = await page.evaluate(() => window.vrPoker.info());
    const takeSha256 = await page.evaluate(async ({ preset, seed, line }) => { const api = window.vrPoker; await api.ready; const t = await api.makeTake({ preset, seed, captions: false, line }); await api.loadTake(t.text); api.setCaptions(false); return t.sha256; }, { preset: NIGHT, seed: NIGHT_SEED, line });
    const camera = { place: EYE, aim: [fr.mountAtPeak[0], fr.mountAtPeak[1] - 0.08, fr.mountAtPeak[2]], fov: fov3 };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    await saveTo(page, info, `${man}_3x_laugh`, { seed: NIGHT_SEED, preset: NIGHT, line, frame: fr.peakFrame, takeSha256, view: "free camera", camera, times: TIMES, peakFrom: "laugh_frames.json of the scan on bfa3d3fa" }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: fr.peakFrame }));
    const after = await mountOf(page, MOUNTS[man]);
    console.log(`  ${man} ${line} frame ${fr.peakFrame}: jawOpen as drawn ${after ? after.jawOpen : null}`);
  } catch (e) { code = 1; console.error(`laugh ${man} failed: ${e.message}`); for (const l of consoleLines.slice(-8)) console.error("  page " + l); } finally { await close(); }
}
process.exit(code);
