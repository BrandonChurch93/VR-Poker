#!/usr/bin/env node
// Where the two built men's eyeballs point while the engine has them look at the player, in the page, on one tier.
//   node pipeline/look/bench/men_heads/eyes.mjs --tier rough|film [--from 2400 --to 2686 --step 2]
// The take hand.whole is stepped a frame at a time (small pictures: only the pose is read). At each frame where a
// man's slice says lookAt "You", the angle is taken between each eyeball's own +z, in the world, and the line from
// that eyeball to the seat's eye (the camera's place as the renderer has it). What is counted as "held" is a frame
// at which he has looked at "You" for HELD_FRAMES frames or more and does "idle".
// Written to out/work/men_heads/eyes_<tier>.json with a record naming the commit.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const from = Number(a.flag("from", "2400"));
const to = Number(a.flag("to", "2686"));
const step = Number(a.flag("step", "2"));
const HELD_FRAMES = 24;
const TAKE = "hand.whole";
const outDir = join(root, "out", "work", "men_heads");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const commitAtStart = fullCommit();
const { page, close } = await openPage({ width: 320, height: 180, tier, seed: cfg.seed, query: { preset: "hand.before-draw" } });
let code = 0;
try {
  const take = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256 };
  }, { preset: TAKE, seed: cfg.seed });
  const info = await page.evaluate(() => window.vrPoker.info());
  const started = now();
  const rows = await page.evaluate(async ({ from, to, step }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    v.still("room.v1", from);
    const V3 = scene.position.constructor;
    const Q = scene.quaternion.constructor;
    let eye = null;
    const spy = scene.getObjectByName("vince.built");
    let mesh = null;
    spy.traverse((o) => { if (!mesh && o.isSkinnedMesh && o.visible) mesh = o; });
    const before = mesh.onBeforeRender;
    const culled = mesh.frustumCulled;
    mesh.frustumCulled = false;
    mesh.onBeforeRender = (_r, _s, camera) => { eye = camera.getWorldPosition(new V3()); };
    const out = [];
    for (let f = from; f <= to; f += step) {
      eye = null;
      v.still("room.v1", f);
      const s = v.state();
      const row = { frame: f, tick: s.tick, seatEye: eye ? eye.toArray() : null };
      for (const man of ["vince", "donnie"]) {
        const Man = man[0].toUpperCase() + man.slice(1);
        const mount = scene.getObjectByName(`${man}_head_mount`);
        const m = { does: s.men[Man].action, lookAt: s.men[Man].lookAt ?? null };
        for (const side of ["L", "R"]) {
          const o = mount.getObjectByName(`eyeball_${side}`);
          const at = o.getWorldPosition(new V3());
          const looks = new V3(0, 0, 1).applyQuaternion(o.getWorldQuaternion(new Q()));
          m[side] = eye ? (looks.angleTo(eye.clone().sub(at)) * 180) / Math.PI : null;
        }
        row[Man] = m;
      }
      out.push(row);
    }
    mesh.onBeforeRender = before;
    mesh.frustumCulled = culled;
    return out;
  }, { from, to, step });
  const summary = {};
  for (const Man of ["Vince", "Donnie"]) {
    let run = 0;
    const held = [];
    const all = [];
    for (const r of rows) {
      const m = r[Man];
      run = m.lookAt === "You" ? run + step : 0;
      if (m.lookAt !== "You" || m.L === null) continue;
      all.push(Math.max(m.L, m.R));
      if (run >= HELD_FRAMES && m.does === "idle") held.push({ frame: r.frame, worse: Math.max(m.L, m.R) });
    }
    const w = held.map((h) => h.worse).sort((x, y) => x - y);
    summary[Man] = {
      framesLookingAtYou: all.length,
      heldFrames: w.length,
      heldWorseEyeDegrees: w.length ? { least: w[0], middle: w[Math.floor(w.length / 2)], greatest: w[w.length - 1], greatestAtFrame: held.find((h) => h.worse === w[w.length - 1]).frame, framesOverOneDegree: w.filter((x) => x > 1).length } : null,
      anyFrameLookingAtYouGreatestDegrees: all.length ? Math.max(...all) : null,
    };
  }
  const out = join(outDir, `eyes_${tier}.json`);
  const numbers = { tier, take: TAKE, takeSha256: take.sha256, seed: cfg.seed, from, to, step, heldFrames: HELD_FRAMES, measure: "angle between each eyeball's own +z in the world and the line from that eyeball to the seat's eye (the camera's place); the worse of the two eyes is kept", summary, rows, seconds: seconds(started) };
  writeFileSync(out, JSON.stringify(numbers, null, 1) + "\n");
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `men's heads: eyeballs against the line to the seat's eye, ${tier} tier`, tier, samples: info.samples, format: { width: 320, height: 180 }, seed: cfg.seed, take: TAKE });
  console.log(`${rows.length} frames in ${numbers.seconds.toFixed(1)} s; ${relative(root, out)}  commit ${commitAtStart}`);
  console.log(JSON.stringify(summary));
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
