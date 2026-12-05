#!/usr/bin/env node
// The seat pictures of a man's rough body beside the film tier's (the lead's rulings B412, 5 and B419, Dec 4, 2026).
//   node pipeline/look/bench/rough_bodies/capture.mjs --man vince|donnie --tier rough|film --label NAME
//        [--states rest,cards,action] [--size 1280x720]
// One page of the whole game is opened in capture on the named tier, at the SAME size for both tiers
// (1280x720, the rough tier's own format), so a pixel of one is a pixel of the other. The take is
// hand.whole with the config's seed; each state is one frame of it, named in STATES below with what the
// man does at that frame (window.vrPoker.state().men.<Man>.action is read back and written to the record).
// For each state and each of two cameras (the seat's own view room.v1; and the same eye turned to the man
// with the field of view narrowed three times) four pictures are drawn:
//   full       the frame as it is
//   nocast     the same with every shape of the man casting no shadow (castShadow off, put back after)
//   man        the man alone, lit white by his own materials: body, head and what he holds, every other
//              shape left out of the drawing by its layer (layers.mask = 0, never hidden)
//   body       his body's skinned meshes alone, the same way (the outline that is compared between tiers)
// and the camera of each picture is written beside it (where it stands, its matrices), with where the
// lamp and his two hands are, so that compare.py can find the felt beside each hand.
// Written to out/work/rough_bodies/<man>/<label>/ (not tracked) with a record that names the full commit the
// page was built from (read when the page is opened; the page is a copy of the tree frozen then), with
// "+changes" after it if the tree was not clean, and the commit read again when the record is written.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const man = a.flag("man", "vince");
const Man = man[0].toUpperCase() + man.slice(1);
const tier = a.flag("tier", "rough");
const label = a.flag("label", tier);
const [width, height] = a.flag("size", "1280x720").split("x").map(Number);
const TAKE = "hand.whole";
/** Frames of hand.whole (seed of the config). What the man does there is read back from the world and recorded. */
const STATES = {
  vince: { rest: 1300, cards: 1224, action: 784 },
  donnie: { rest: 1300, cards: 1212, action: 2940 },
};
const states = (a.flag("states") ?? Object.keys(STATES[man]).join(",")).split(",");
const outDir = join(root, "out", "work", "rough_bodies", man, label);
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

// The page is a copy of the tree frozen when it is opened: the commit is read then, and again when the record is written.
const commitAtStart = fullCommit();
const opened = now();
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset: "hand.before-draw" } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const take = await page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return { sha256: t.sha256, frames: window.vrPoker.info().take.frames };
  }, { preset: TAKE, seed: cfg.seed });
  const info = await page.evaluate(() => window.vrPoker.info());
  const numbers = { man: Man, tier, label, size: { width, height }, take: TAKE, takeSha256: take.sha256, seed: cfg.seed, samples: info.samples, states: {} };
  for (const state of states) {
    const frame = STATES[man][state];
    const started = now();
    const got = await page.evaluate(async ({ frame, Man, man }) => {
      const v = window.vrPoker;
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      v.still("room.v1", frame);
      const built = scene.getObjectByName(`${man}.built`);
      if (!built) throw new Error(`${man}.built is not in the scene`);
      const V3 = built.position.constructor;
      const at = (o) => o.getWorldPosition(new V3()).toArray();
      const inMan = (o) => { for (let x = o; x; x = x.parent) if (x === built) return true; return false; };
      const shapes = [];
      scene.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) shapes.push({ o, mask: o.layers.mask, man: inMan(o), body: inMan(o) && !!o.isSkinnedMesh && !/head/i.test(o.name) }); });
      // The camera, read as the renderer has it while it draws.
      let cam = null;
      const spy = shapes.find((s) => s.man && s.o.visible).o;
      const before = spy.onBeforeRender;
      spy.onBeforeRender = (_r, _s, camera) => { cam = { place: camera.getWorldPosition(new V3()).toArray(), fov: camera.fov, aspect: camera.aspect, worldInverse: camera.matrixWorldInverse.toArray(), projection: camera.projectionMatrix.toArray(), ahead: camera.getWorldDirection(new V3()).toArray() }; };
      const draw = () => { cam = null; const png = v.still("room.v1", frame); return { png, camera: cam }; };
      const lamp = scene.getObjectByName("world.light.lamp");
      const first = draw();
      const hands = {};
      for (const side of ["L", "R"]) { const o = scene.getObjectByName(`${man}_hold_${side}`); hands[side] = o ? at(o) : null; }
      const box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
      built.traverse((o) => { if (o.isBone) { const p = at(o); for (let i = 0; i < 3; i++) { box.min[i] = Math.min(box.min[i], p[i]); box.max[i] = Math.max(box.max[i], p[i]); } } });
      const world = v.state();
      const facts = { frame, tick: world.tick, seatAt: at(built), does: world.men[Man].action, variant: world.men[Man].variant, lamp: at(lamp), hands, bones: box, casts: shapes.filter((s) => s.man && s.o.castShadow).map((s) => s.o.name), stats: v.stats() };
      // The second camera: the same eye, turned to the middle of the man's bones above the table, three times closer.
      const eye = first.camera.place;
      const seatAt = at(built);
      const mid = hands.L && hands.R ? [(hands.L[0] + hands.R[0]) / 2, 0, (hands.L[2] + hands.R[2]) / 2] : seatAt;
      const aim = [seatAt[0] * 0.6 + mid[0] * 0.4, 0.74 * 0.5 + box.max[1] * 0.5 - 0.04, seatAt[2] * 0.6 + mid[2] * 0.4];
      const fov3 = (2 * Math.atan(Math.tan((first.camera.fov * Math.PI) / 360) / 3) * 180) / Math.PI;
      const pictures = {};
      const white = new Map();
      const lit = (o) => {
        const list = Array.isArray(o.material) ? o.material : [o.material];
        const made = list.map((m) => { const c = m.clone(); if (c.emissive) { c.emissive.setRGB(1, 1, 1); c.emissiveIntensity = 40; c.emissiveMap = null; } if (c.color) c.color.setRGB(1, 1, 1); c.transparent = false; c.opacity = 1; c.depthWrite = true; return c; });
        white.set(o, { was: o.material, made });
        o.material = Array.isArray(o.material) ? made : made[0];
      };
      for (const camName of ["seat", "x3"]) {
        if (camName === "x3") v.setCamera(eye, aim, fov3);
        pictures[`${camName}_full`] = draw();
        const cast = shapes.filter((s) => s.man).map((s) => [s.o, s.o.castShadow]);
        for (const [o] of cast) o.castShadow = false;
        pictures[`${camName}_nocast`] = draw();
        for (const [o, was] of cast) o.castShadow = was;
        for (const which of ["man", "body"]) {
          for (const s of shapes) { const keep = which === "man" ? s.man : s.body; s.o.layers.mask = keep ? s.mask : 0; if (keep) lit(s.o); }
          pictures[`${camName}_${which}`] = draw();
          for (const s of shapes) s.o.layers.mask = s.mask;
          for (const [o, w] of white) { o.material = w.was; for (const m of w.made) m.dispose(); }
          white.clear();
        }
        if (camName === "x3") v.setCamera(null);
      }
      spy.onBeforeRender = before;
      v.still("room.v1", frame);
      return { facts, pictures };
    }, { frame, Man, man });
    const drawSeconds = seconds(started);
    numbers.states[state] = { ...got.facts, drawSeconds, cameras: {} };
    for (const [name, p] of Object.entries(got.pictures)) {
      const out = join(outDir, `${state}_${name}.png`);
      writeFileSync(out, pngOf(p.png));
      numbers.states[state].cameras[name] = p.camera;
    }
    console.log(`${state}: frame ${frame}, ${Man} does "${got.facts.does}", ${Object.keys(got.pictures).length} pictures in ${drawSeconds.toFixed(1)} s; casting: ${got.facts.casts.join(", ")}`);
  }
  const out = join(outDir, "capture.json");
  writeFileSync(out, JSON.stringify(numbers, null, 1) + "\n");
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `rough bodies: ${Man}, ${tier} tier, the seat pictures (${label})`, tier, samples: info.samples, format: { width, height }, seed: cfg.seed, take: TAKE, takeSha256: take.sha256, states: Object.fromEntries(states.map((s) => [s, STATES[man][s]])), loadSeconds, men: info.men ?? null });
  console.log(`${relative(root, out)}  commit ${commitAtStart}`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
