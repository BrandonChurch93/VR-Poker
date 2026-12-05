#!/usr/bin/env node
// The lamp's shadow bias judged on the men's faces and the player's hands (the lead's B522 1, B507 3).
//   node pipeline/look/bench/whole_game_join1/bias.mjs --tier film|rough --tag before|after [--seat] [--no-hands]
// Run once on the commit before the bias and once on the commit with it, each from a clean tree. Draws, on
// take hand.before-draw, frame 33 (every man at rest), from the seat's own eye place (room.v1):
//   bias_<tag>_<man>_3x_<tier>.png   each man at 3 times the seat view's size, aimed 0.08 m under his head mount
//   bias_<tag>_hands_<tier>.png      the player's own hands from the seat's eye, aimed at them (left out with --no-hands)
//   bias_<tag>_seat_<tier>.png       the seat view whole, with --seat
// No text is drawn in any picture. The record of each names the commit, the lamp's shadowBias as
// config/look.json has it on that commit, and what hangs on each head mount (a built head or a stand-in).
// The counting is biascount.py.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const tag = a.flag("tag");
if (!tag) throw new Error("Give --tag before or --tag after.");
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const shadowBias = JSON.parse(readFileSync(join(root, "config", "look.json"), "utf8")).lightGroups.lamp.shadowBias;
const HAND = "hand.before-draw";
const FRAME = 33;
const EYE = [0, 1.2, 0.9];
const FOV = 70;
const TIMES = 3;
const fov3 = (2 * Math.atan(Math.tan((FOV * Math.PI) / 360) / TIMES) * 180) / Math.PI;
const HANDS_CAM = { place: EYE, aim: [0, 0.76, 0.4], fov: 42 };
const MOUNTS = { sal: "sal_head_mount", vince: "vince_head_mount", donnie: "donnie_head_mount" };

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: cfg.seed, query: { preset: HAND } });
let code = 0;
try {
  const info = await page.evaluate(() => window.vrPoker.info());
  const takeSha256 = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset: HAND, seed: cfg.seed });
  const save = async (name, extra) => {
    const started = now();
    const dataUrl = await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME });
    const drawSeconds = seconds(started);
    const out = join(outDir, `bias_${tag}_${name}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), what: `whole-game join: the lamp's shadow bias, ${tag}: ${name}`, tier, samples: info.samples, format, seed: cfg.seed, preset: HAND, frame: FRAME, takeSha256, lampShadowBias: shadowBias, men: info.men, ...extra, drawSeconds });
    console.log(`${relative(root, out)}  ${drawSeconds.toFixed(1)} s  shadowBias ${shadowBias}`);
  };
  if (a.has("seat")) await save("seat", { view: "room.v1" });
  const heads = await page.evaluate((mounts) => {
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const out = {};
    for (const [man, name] of Object.entries(mounts)) {
      const o = scene.getObjectByName(name);
      if (!o) { out[man] = null; continue; }
      o.updateWorldMatrix(true, false);
      const e = o.matrixWorld.elements;
      const meshes = [];
      o.traverse((x) => { if (x.isMesh) meshes.push(x.name); });
      out[man] = { at: [e[12], e[13], e[14]], meshes };
    }
    return out;
  }, MOUNTS);
  for (const [man, head] of Object.entries(heads)) {
    if (!head) { console.log(`${man}: no head mount in the scene`); code = 1; continue; }
    const camera = { place: EYE, aim: [head.at[0], head.at[1] - 0.08, head.at[2]], fov: fov3 };
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
    await save(`${man}_3x`, { view: "free camera", camera, times: TIMES, headMount: head });
    await page.evaluate(() => window.vrPoker.setCamera(null));
  }
  if (!a.has("no-hands")) {
    await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), HANDS_CAM);
    await save("hands", { view: "free camera", camera: HANDS_CAM });
    await page.evaluate(() => window.vrPoker.setCamera(null));
  }
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`bias.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
