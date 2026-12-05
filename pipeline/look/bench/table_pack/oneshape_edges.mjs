#!/usr/bin/env node
// How near a pixel's centre lies to an edge of the stacks' triangles, with the one-shape trial off and on (the
// lead's ruling B759, item 2: "the 3x 5 / 5 on three stacks traced, the cause named"). Run from the repository's
// root, once with the trial off and once with VITE_TABLE_ONE_SHAPE=1 in the environment (the page is built here):
//   node pipeline/look/bench/table_pack/oneshape_edges.mjs --out out/work/table_pack/edges.off.json [--size 3840x2160] [--pixels "2442,1558;2455,1577;..."]
// Method. The rough tier's page draws the take's frame from the seat (view room.v1, preset hand.before-draw, frame
// 33) at the size asked. On each sample's draw of the shape that holds the stacks (the instanced "every stack",
// or the trial's one shape) the camera's two matrices and the shape's own are read (the shape's onBeforeRender,
// the one already there still called). Each stack's corners are then carried to the screen the way the shader does
// (corner, then the row's place if instanced, then model-view, then projection), from the 32-bit numbers the card
// is given, summed here in 64 bits, and again with every product and sum rounded to 32 bits. For each pixel asked,
// in each sample: the nearest edge of any stack triangle to the pixel's centre, in pixels, the row it belongs to,
// and whether the centre is inside that triangle. The card's own word on its grid is written too (`SUBPIXEL_BITS`:
// a corner is snapped to 1 / 2^bits of a pixel before the triangle is filled). Two outputs are set side by side
// with oneshape_edges.py.
// What this does not say: which way the card itself rounds (its sums are not read, and its corners are snapped to
// a grid of parts of a pixel that is not read here either).
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, pngOf } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const outFile = resolve(a.flag("out", "out/work/table_pack/edges.json"));
const [width, height] = a.flag("size", "3840x2160").split("x").map(Number);
const pixels = a.flag("pixels", "2442,1558;2455,1577;1291,1655;1269,1658;1247,1661").split(";").map((s) => s.split(",").map(Number));
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const { page, close } = await openPage({ width, height, tier: "rough", seed: cfg.seed, query: { preset: "hand.before-draw" } });
try {
  const out = await page.evaluate(async ({ seed, pixels }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: "hand.before-draw", seed });
    await v.loadTake(t.text);
    v.still("room.v1", 33);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const table = scene.getObjectByName("the game").children.find((c) => c.name === "table");
    const kindOf = new Map(v.state().things.list.filter((x) => x && typeof x === "object").map((x) => [x.id, x.kind]));
    const holds = table.children.filter((c) => c.isMesh && c.name.startsWith("every ") && (c.userData.rows ?? []).some((id) => kindOf.get(id) === "stack"));
    const caps = [];
    let card = null;
    for (const m of holds) {
      const was = m.onBeforeRender;
      m.onBeforeRender = function (renderer, sc, camera, ...rest) {
        was.call(this, renderer, sc, camera, ...rest);
        const size = renderer.getDrawingBufferSize({ x: 0, y: 0, set(x, y) { this.x = x; this.y = y; return this; }, floor() { return this; } });
        const rt = renderer.getRenderTarget();
        if (!card) { const gl = renderer.getContext(); const dbg = gl.getExtension("WEBGL_debug_renderer_info"); card = { subpixelBits: gl.getParameter(gl.SUBPIXEL_BITS), renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER) }; }
        caps.push({ shape: m.name, P: [...camera.projectionMatrix.elements], V: [...camera.matrixWorldInverse.elements], M: [...m.matrixWorld.elements], target: rt ? [rt.width, rt.height] : [size.x, size.y] });
      };
    }
    const png = v.still("room.v1", 33);
    const f = Math.fround;
    const mul4 = (A, B, r) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s = r(s + r(A[k * 4 + i] * B[c * 4 + k])); o[c * 4 + i] = s; } return o; };
    const mulV = (A, p, r) => { const o = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) { let s = 0; for (let k = 0; k < 4; k++) s = r(s + r(A[k * 4 + i] * p[k])); o[i] = s; } return o; };
    const id64 = (x) => x;
    const stacks = [];
    for (const m of holds) {
      const ids = m.userData.rows ?? [];
      const pos = m.geometry.getAttribute("position"), index = m.geometry.getIndex();
      for (let r = 0; r < ids.length; r++) {
        if (kindOf.get(ids[r]) !== "stack") continue;
        if (m.isInstancedMesh) {
          if (r >= m.count) continue;
          const tris = []; const n = index ? index.count : pos.count;
          for (let i = 0; i < n; i++) tris.push(index ? index.getX(i) : i);
          stacks.push({ shape: m.name, id: ids[r], row: r, place: Array.from(m.instanceMatrix.array.slice(r * 16, r * 16 + 16)), corner: (i) => [pos.getX(i), pos.getY(i), pos.getZ(i), 1], tris });
        } else {
          const [first, count] = m.userData.span(r);
          // The one shape's triangles of this row: the index entries that point into the row's corners.
          const tris = []; const dr = m.geometry.drawRange; const end = Math.min(index.count, dr.start + dr.count);
          for (let i = dr.start; i < end; i += 3) { const x = index.getX(i); if (x >= first && x < first + count) tris.push(x, index.getX(i + 1), index.getX(i + 2)); }
          stacks.push({ shape: m.name, id: ids[r], row: r, place: null, corner: (i) => [pos.getX(i), pos.getY(i), pos.getZ(i), 1], tris });
        }
      }
    }
    const samples = [];
    const mine = caps.filter((c) => c.shape === holds[0].name);
    for (const c of mine) {
      const [W, H] = c.target;
      const res = pixels.map(([x, y]) => ({ pixel: [x, y], d64: Infinity, d32: Infinity }));
      for (const [kind, r] of [["64", id64], ["32", f]]) {
        const P = c.P.map(f), MV = mul4(c.V, c.M, id64).map(f);
        for (const s of stacks) {
          if (s.shape !== c.shape) continue;
          const seen = new Map();
          const at = (i) => {
            let q = seen.get(i);
            if (!q) {
              let p = s.corner(i);
              if (s.place) p = mulV(s.place, p, r);
              const clip = mulV(P, mulV(MV, p, r), r);
              q = [((clip[0] / clip[3]) * 0.5 + 0.5) * W, (1 - ((clip[1] / clip[3]) * 0.5 + 0.5)) * H, clip[3]];
              seen.set(i, q);
            }
            return q;
          };
          for (let i = 0; i < s.tris.length; i += 3) {
            const A = at(s.tris[i]), B = at(s.tris[i + 1]), C = at(s.tris[i + 2]);
            if (A[2] <= 0 || B[2] <= 0 || C[2] <= 0) continue;
            for (const one of res) {
              const px = one.pixel[0] + 0.5, py = one.pixel[1] + 0.5;
              const e = (U, Vv) => (Vv[0] - U[0]) * (py - U[1]) - (Vv[1] - U[1]) * (px - U[0]);
              const e0 = e(A, B), e1 = e(B, C), e2 = e(C, A);
              const inside = (e0 >= 0 && e1 >= 0 && e2 >= 0) || (e0 <= 0 && e1 <= 0 && e2 <= 0);
              for (const [U, Vv] of [[A, B], [B, C], [C, A]]) {
                const dx = Vv[0] - U[0], dy = Vv[1] - U[1], L2 = dx * dx + dy * dy; if (L2 === 0) continue;
                const tt = Math.max(0, Math.min(1, ((px - U[0]) * dx + (py - U[1]) * dy) / L2));
                const d = Math.hypot(px - (U[0] + tt * dx), py - (U[1] + tt * dy));
                if (d < one["d" + kind]) { one["d" + kind] = d; one["edge" + kind] = { id: s.id, row: s.row, from: [U[0], U[1]], to: [Vv[0], Vv[1]], lengthPx: Math.sqrt(L2), inside, signed: (dx * (py - U[1]) - dy * (px - U[0])) / Math.sqrt(L2) }; }
              }
            }
          }
        }
      }
      samples.push({ target: c.target, P: c.P, V: c.V, M: c.M, pixels: res });
    }
    return { png, card, shapes: holds.map((m) => ({ name: m.name, instanced: !!m.isInstancedMesh })), stacks: stacks.length, draws: caps.length, samples };
  }, { seed: cfg.seed, pixels });
  const { png, ...rest } = out;
  const full = { commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""), trialAsked: process.env.VITE_TABLE_ONE_SHAPE === "1", preset: "hand.before-draw", frame: 33, size: [width, height], ...rest };
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, JSON.stringify(full) + "\n");
  writeFileSync(outFile.replace(/\.json$/, ".png"), pngOf(png));
  console.log(`${full.commit}, trial ${full.trialAsked ? "on" : "off"}: ${full.shapes.map((s) => s.name).join(", ")}; ${full.stacks} stacks; ${full.draws} draws read, ${full.samples.length} samples; card ${full.card?.renderer}, SUBPIXEL_BITS ${full.card?.subpixelBits}`);
  for (const s of full.samples.slice(0, 2)) for (const p of s.pixels) console.log(`  target ${s.target.join("x")} pixel ${p.pixel.join(",")}: nearest edge ${p.d64.toExponential(3)} px (64-bit), ${p.d32.toExponential(3)} px (32-bit), stack ${p.edge64?.id} row ${p.edge64?.row}, edge ${p.edge64?.lengthPx.toFixed(1)} px long, centre ${p.edge64?.inside ? "inside" : "outside"} its triangle`);
} finally {
  await close();
}
