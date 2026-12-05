#!/usr/bin/env node
// The three men as they stand on the join, for Brandon (the lead's B483, 2).
//   node pipeline/look/bench/whole_game_join1/men.mjs --tier film|rough
// One still from the seat (room.v1, take hand.before-draw, frame 33) and each man at 3 times that view's
// size: the free camera of capture at the seat's own eye place, aimed 0.08 m under the man's head mount as
// the page holds it on that frame, with the field of view that makes everything 3 times as large. No text
// is drawn in any picture. Written to out/work/whole_game_join1/ with a .record.json each.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const HAND = "hand.before-draw";
const FRAME = 33;
// room.v1 as src/scenes/room/views.ts gives it: the eye place and the upright field of view.
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const MOUNTS = { sal: "sal_head_mount", vince: "vince_head_mount", donnie: "donnie_head_mount" };
const headFiles = Object.fromEntries(["sal", "vince", "donnie"].map((m) => {
  const f = `public/assets/men/${m}-head.${tier}.glb`;
  let commit = null;
  try { commit = git("log", "-1", "--format=%H", "--", f) || null; } catch { commit = null; }
  return [m, { file: f, lastCommit: commit }];
}));

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset: HAND } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const takeSha256 = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset: HAND, seed: cfg.seed });
  const save = async (name, extra, draw) => {
    const started = now();
    const dataUrl = await draw();
    const drawSeconds = seconds(started);
    const stats = await page.evaluate(() => window.vrPoker.stats());
    const drawn = await page.evaluate(() => window.vrPoker.drawn());
    const out = join(outDir, `${name}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), what: `whole-game join: ${name}`, tier, samples: info.samples, format, seed: cfg.seed, preset: HAND, frame: FRAME, takeSha256, ...extra, drawSeconds, stats, drawn, men: info.men ?? null, headFiles });
    console.log(`${relative(root, out)}  ${drawSeconds.toFixed(1)} s`);
  };
  await save("men_seat", { view: "room.v1" }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
  const heads = await page.evaluate((mounts) => {
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const out = {};
    for (const [man, name] of Object.entries(mounts)) {
      const o = scene.getObjectByName(name);
      if (!o) { out[man] = null; continue; }
      o.updateWorldMatrix(true, false);
      const e = o.matrixWorld.elements;
      // What hangs on the mount: the names of the meshes under it and their materials.
      const meshes = [];
      o.traverse((x) => { if (x.isMesh) meshes.push({ mesh: x.name, material: Array.isArray(x.material) ? x.material.map((m) => m.name) : x.material?.name, triangles: x.geometry?.index ? x.geometry.index.count / 3 : (x.geometry?.attributes?.position?.count ?? 0) / 3 }); });
      out[man] = { at: [e[12], e[13], e[14]], meshes };
    }
    return out;
  }, MOUNTS);
  for (const [man, head] of Object.entries(heads)) {
    if (!head) { console.log(`${man}: no head mount in the scene`); code = 1; continue; }
    const camera = { place: EYE, aim: [head.at[0], head.at[1] - 0.08, head.at[2]], fov: fov3 };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    await save(`men_${man}_3x`, { view: "free camera", camera, times: TIMES, headMount: head }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
    await page.evaluate(() => window.vrPoker.setCamera(null));
    console.log(`  ${man}: head mount at ${head.at.map((v) => v.toFixed(3)).join(", ")}; on it ${JSON.stringify(head.meshes)}`);
  }
  console.log(`head files: ${JSON.stringify(headFiles)}`);
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`men.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
