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
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/places.json"));
const preset = a.flag("preset", "hand.before-draw");
const asked = a.flag("frames", "");
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width: 1280, height: 720, tier: "rough", seed: cfg.seed, query: { preset } });
try {
  const out = await page.evaluate(async ({ seed, preset, asked }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset, seed });
    await v.loadTake(t.text);
    const last = v.info().take.frames;
    const frames = asked ? asked.split(",").map(Number) : [...new Set([...Array.from({ length: 10 }, (_, i) => Math.round((i * (last - 1)) / 9)), 33].filter((f) => f >= 0 && f < last))].sort((x, y) => x - y);
    v.still("room.v1", frames[0]);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    const mul = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
    const result = [];
    for (const f of frames) {
      v.still("room.v1", f);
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
      result.push({ frame: f, things: list, rows, shapes });
    }
    return { frames, lastFrame: last - 1, result };
  }, { seed: cfg.seed, preset, asked });
  const full = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), trialAsked: process.env.VITE_TABLE_ONE_SHAPE === "1", preset, ...out };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(full) + "\n");
  console.log(`${full.commit}, trial ${full.trialAsked ? "on" : "off"}, preset ${preset}: frames ${out.frames.join(",")} of 0..${out.lastFrame}`);
  for (const r of out.result) console.log(`  frame ${r.frame}: ${r.things.length} things in the world, ${Object.keys(r.rows).length} rows drawn; ${r.shapes.filter((s) => !s.instanced).map((s) => `${s.name}: ${s.rows} rows, ${s.triangles} triangles, ${s.corners} corners, sent on ${s.sent?.frames} frames (${s.sent?.corners} corners written) so far`).join("; ")}`);
} finally {
  await close();
}
