#!/usr/bin/env node
// Where each of the table's things is drawn, frame by frame, against where the world says it is (the lead's ruling
// B727, item 2a: "show that each still moves as before"). Run from the repository's root, with the trial off and
// with it on (VITE_TABLE_ONE_SHAPE=1 in the environment when this starts: the page is built by this process):
//   node pipeline/look/bench/table_pack/oneshape_places.mjs --out out/work/table_pack/places.off.json [--preset <name>] [--frames 0,33,...]
// Method. The rough tier's page loads a take of the preset and draws the frames asked for (when none is asked: ten
// frames spread over the take, and frame 33). At each frame, for every shape under the game's "table" whose name
// starts with "every " (the instanced shape of a kind, and the trial's one shape of a sheet), each row's id and its
// place (`userData.rows`, `userData.place`: 16 numbers) are written. The world's own list of things at that frame
// (`vrPoker.state().things.list`: the list the hands' pads and the shop's landing read) is written beside it.
// Each row's corners in the table's own space are written too (rounded to 1e-7 m): for an instanced shape the
// kind's corners carried by the row's place (64-bit sums here), for the trial's one shape the corners as they stand
// in its geometry (`userData.span`: where the row's corners start and how many). Cards' corners are not written.
// Two outputs are compared with oneshape_places.py.
// --carry <kind,kind,...> (B759, item 2: things moving, and a thing in a hand). The take is made a second time
// with a script for the player's right hand: for each kind asked, in turn (or `kind:id` for one thing by its id),
// the hand is said to hold the first thing of that kind lying on the table (`holds`, the way a scripted hand says
// it; the hands' own reach still rules, src/hands/system.ts), is put with its palm's point on the thing, then
// 0.08 m over it, then behind and over it (three tries at the reach, 4 ticks apart), then 0.20 m over it, then
// 0.06 m and 0.04 m to the side, then lower, and then lets it go (it falls and lands by the world's own rules); 96
// ticks a kind. The rows of a script are not eased: the hand jumps. Sixty frames spread over the ticks the script
// uses are drawn unless --frames says others. Whether each thing was in fact held is in the output
// (`things[].heldBy`), and oneshape_places.py counts it.
// --pictures <folder> (B863, item 3: only the changed rows are sent to the card). The places above are read from
// the page's own arrays and say nothing of what the card holds; the picture does. With this flag each frame's
// picture from the seat (1280x720), drawn in the order the frames are given, is written to the folder as
// <number in the order>.f<frame>.png and its sha256 is put in the record (`pictures`). Two runs of one order with
// two versions of oneshape.ts (the whole geometry sent, only the rows sent) are then compared picture by picture.
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, pngOf } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/places.json"));
const preset = a.flag("preset", "hand.before-draw");
const asked = a.flag("frames", "");
const carry = a.flag("carry", "");
const pictures = a.flag("pictures", "");
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: cfg.seed, query: { preset } });
try {
  const out = await page.evaluate(async ({ seed, preset, asked, carry, pictures }) => {
    const v = window.vrPoker;
    let t = await v.makeTake({ preset, seed });
    await v.loadTake(t.text);
    let carried = null, carryFrames = null;
    if (carry) {
      v.still("room.v1", 0);
      const lying = v.state().things.list.filter((x) => x && typeof x === "object" && x.where === "table" && !x.heldBy).sort((x, y) => (x.id < y.id ? -1 : 1));
      const perFrame = t.ticks / v.info().take.frames;
      const script = []; carried = [];
      const hand = (p, holds) => ({ tracked: true, wrist: { p, q: [0, 0, 0, 1] }, pinch: holds ? 1 : 0, curl: holds ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0], holds });
      carry.split(",").forEach((asked, j) => {
        const [kind, id] = asked.split(":");
        const x = lying.find((th) => th.kind === kind && (!id || th.id === id));
        if (!x) { carried.push({ kind, id: null }); return; }
        const t0 = 24 + j * 96, [px, py, pz] = x.p;
        script.push({ tick: t0, right: hand([px + 0.003, py + 0.028, pz + 0.056], x.id) }, { tick: t0 + 4, right: hand([px, py + 0.08, pz], x.id) }, { tick: t0 + 8, right: hand([px, py + 0.03, pz + 0.09], x.id) }, { tick: t0 + 16, right: hand([px, py + 0.2, pz], x.id) }, { tick: t0 + 32, right: hand([px + 0.06, py + 0.2, pz + 0.04], x.id) }, { tick: t0 + 48, right: hand([px + 0.06, py + 0.12, pz + 0.04], x.id) }, { tick: t0 + 64, right: hand([px + 0.06, py + 0.12, pz + 0.04], null) });
        carried.push({ kind, id: x.id, from: [...x.p], ticks: [t0, t0 + 64] });
      });
      t = await v.makeTake({ preset, seed, script });
      await v.loadTake(t.text);
      const end = Math.min(v.info().take.frames - 1, Math.ceil((24 + carried.length * 96 + 48) / perFrame));
      carryFrames = [...new Set(Array.from({ length: 60 }, (_, i) => Math.round((i * end) / 59)))];
    }
    const last = v.info().take.frames;
    const frames = asked ? asked.split(",").map(Number) : carryFrames ? carryFrames : [...new Set([...Array.from({ length: 10 }, (_, i) => Math.round((i * (last - 1)) / 9)), 33].filter((f) => f >= 0 && f < last))].sort((x, y) => x - y);
    v.still("room.v1", frames[0]);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    const mul = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
    const result = [];
    window.__pictures = [];
    for (const f of frames) {
      const png = v.still("room.v1", f);
      if (pictures) window.__pictures.push(png);
      const list = v.state().things.list.filter((x) => x && typeof x === "object").map((x) => ({ id: x.id, kind: x.kind, where: x.where, heldBy: x.heldBy ?? null, p: [...x.p], q: [...x.q] }));
      const kindOf = new Map(list.map((x) => [x.id, x.kind]));
      const every = table.children.filter((c) => c.isMesh && c.name.startsWith("every "));
      const rows = {};
      const shapes = [];
      for (const m of every) {
        const ids = m.userData.rows ?? [];
        const n = m.isInstancedMesh ? m.count : m.visible ? ids.length : 0;
        const one = !m.isInstancedMesh && m.name.startsWith("every thing on ");
        let corners = 0;
        const sp = m.geometry.getAttribute("position");
        const r7 = (x) => Math.round(x * 1e7) / 1e7;
        for (let r = 0; r < n; r++) {
          const place = m.userData.place(r);
          const at = [];
          if (one) {
            const [first, count] = m.userData.span(r);
            for (let i = first; i < first + count; i++) at.push(r7(sp.getX(i)), r7(sp.getY(i)), r7(sp.getZ(i)));
          } else if (m.name !== "every card") {
            for (let i = 0; i < sp.count; i++) at.push(...mul(place, [sp.getX(i), sp.getY(i), sp.getZ(i)]).map(r7));
          }
          corners += at.length / 3;
          rows[ids[r]] = { shape: m.name, place, corners: at };
        }
        if (n > 0 || one) shapes.push({ name: m.name, instanced: !!m.isInstancedMesh, visible: m.visible, rows: n, corners, ...(one ? { triangles: m.geometry.drawRange.count / 3, sent: m.userData.sent ? { ...m.userData.sent } : null } : {}) });
      }
      // A kind drawn as a group (the ashtray, the beer case): each of its shapes on a sheet that is itself drawn is a
      // row "<thing>/<shape>", its place the group's, its corners carried by its own place in the group and the
      // group's (with the trial on such a shape is not drawn itself: it is a row of the one shape, by the same id).
      for (const g of table.children) {
        if (g.isMesh || !g.visible || g.name.startsWith("every ")) continue;
        g.updateMatrix();
        g.traverse((c) => {
          if (!c.isMesh || !c.visible || Array.isArray(c.material) || !String(c.material.name).startsWith("table.sheet.")) return;
          let m = c.matrix.clone();
          for (let p = c.parent; p && p !== table; p = p.parent) { p.updateMatrix(); m = p.matrix.clone().multiply(m); }
          const cp = c.geometry.getAttribute("position"), at = [];
          const r7 = (x) => Math.round(x * 1e7) / 1e7;
          for (let i = 0; i < cp.count; i++) at.push(...mul(m.elements, [cp.getX(i), cp.getY(i), cp.getZ(i)]).map(r7));
          rows[`${g.name}/${c.name}`] = { shape: `${g.name}/${c.name}`, place: [...g.matrix.elements], corners: at };
        });
      }
      result.push({ frame: f, things: list, rows, shapes });
    }
    return { frames, lastFrame: last - 1, carried, ticks: t.ticks, result };
  }, { seed: cfg.seed, preset, asked, carry, pictures });
  if (pictures) {
    mkdirSync(resolve(pictures), { recursive: true });
    out.pictures = [];
    for (let i = 0; i < out.frames.length; i++) {
      const png = pngOf(await page.evaluate((k) => window.__pictures[k], i));
      const name = `${String(i).padStart(3, "0")}.f${out.frames[i]}.png`;
      writeFileSync(resolve(pictures, name), png);
      out.pictures.push({ name, sha256: createHash("sha256").update(png).digest("hex") });
    }
  }
  const full = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), trialAsked: process.env.VITE_TABLE_ONE_SHAPE === "1", preset, ...out };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(full) + "\n");
  if (out.carried) console.log(`carried: ${out.carried.map((c) => `${c.kind} ${c.id}`).join(", ")}`);
  console.log(`${full.commit}, trial ${full.trialAsked ? "on" : "off"}, preset ${preset}: frames ${out.frames.join(",")} of 0..${out.lastFrame}`);
  for (const r of out.result) console.log(`  frame ${r.frame}: ${r.things.length} things in the world, ${Object.keys(r.rows).length} rows drawn; ${r.shapes.filter((s) => !s.instanced).map((s) => `${s.name}: ${s.rows} rows, ${s.triangles} triangles, ${s.corners} corners, sent on ${s.sent?.frames} frames (${s.sent?.corners} corners written) so far`).join("; ")}`);
} finally {
  await close();
}
