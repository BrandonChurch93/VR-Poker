#!/usr/bin/env node
// Where a built head's neck and its body's collar meet, in millimetres, read from the shapes as they stand in the
// page at one frame (the body skinned, the head's shapes as driven), on one tier.
//   node pipeline/look/bench/men_heads/neck.mjs --tier rough|film [--frame 2638]
// All in the head mount's own space (y up, +z the way the face looks, +x the man's left), about the middle of the
// head's neck ring as its builder gave it (STATED). Points read: a grid of points across every triangle (GRID
// steps a side, corners and edges with it), of the meshes named head* under the mount ("head") and of every mesh of the man not under
// the mount ("body": his clothes, his neck column, his hands; his own fan and glass left out).
// For each of four ways out from the ring's middle (front +z, back -z, his left +x, his right -x), in a strip
// STRIP_M to each side of that way, in bands BAND_M high from DOWN_M under the ring's middle to UP_M over it:
//   headOut, bodyOut  how far the outermost point of each stands out that way, mm (null: none in the band)
// and from them:
//   headLowestMm        the lowest band that holds any of the head, against the ring's middle
//   bodyHighestMm       the highest band that holds any of the body
//   gapMm               headLowest - bodyHighest when that is above 0: bands that hold neither (the room shows
//                       from that way); 0 when the two overlap in height
//   overlapMm           how many mm of height hold both
//   bodyOutsideTheHeadsEdgeMm  in the head's lowest band (its open edge), bodyOut - headOut: above 0 the body
//                       stands outside the edge from that way and covers it
//   bodyCoversFromTheEdgeUpMm  the height, from the edge up, over which the body stands at or outside the head
//   headFirstOutsideAtMm, headOutsideThereMm  the lowest band above that in which the head's skin is the
//                       outermost, and by how much (the body's corners are few on the rough tier: a band
//                       may hold none of them where a triangle of the body still passes)
//   headOutsideGreatestTo60Mm  the greatest of headOut - bodyOut over the bands up to 60 mm over the ring's middle
//                       that hold both (under the jaw), and its height
// Written to out/work/men_heads/neck_<tier>.json with a record naming the commit.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const frame = Number(a.flag("frame", "2638"));
const TAKE = "hand.whole";
const NECK = { vince: [0, -0.2379, -0.0136], donnie: [0, -0.2173, -0.0336] };
const STRIP_M = 0.02;
const BAND_M = 0.005;
const DOWN_M = 0.1;
const UP_M = 0.1;
const GRID = 8;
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
  const men = await page.evaluate(async ({ frame, NECK, STRIP_M, BAND_M, DOWN_M, UP_M, GRID }) => {
    const v = window.vrPoker;
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    v.still("room.v1", frame);
    scene.updateMatrixWorld(true);
    const V3 = scene.position.constructor;
    const M4 = scene.matrixWorld.constructor;
    const bands = Math.round((DOWN_M + UP_M) / BAND_M);
    const ways = { front: [0, 1], back: [0, -1], hisLeft: [1, 0], hisRight: [-1, 0] };
    const out = {};
    for (const man of ["vince", "donnie"]) {
      const built = scene.getObjectByName(`${man}.built`);
      const mount = scene.getObjectByName(`${man}_head_mount`);
      const toMount = new M4().copy(mount.matrixWorld).invert();
      const under = (o, top) => { for (let x = o; x; x = x.parent) if (x === top) return true; return false; };
      const reach = {};
      for (const w of Object.keys(ways)) reach[w] = { head: new Array(bands).fill(null), body: new Array(bands).fill(null) };
      const counted = { head: [], body: [] };
      const p = [new V3(), new V3(), new V3()];
      const mid = new V3();
      const put = (who, q) => {
        const x = q.x - NECK[man][0];
        const y = q.y - NECK[man][1];
        const z = q.z - NECK[man][2];
        if (y < -DOWN_M || y >= UP_M) return;
        const band = Math.floor((y + DOWN_M) / BAND_M);
        for (const [w, [wx, wz]] of Object.entries(ways)) {
          const along = x * wx + z * wz;
          const across = x * wz - z * wx;
          if (along <= 0 || Math.abs(across) > STRIP_M) continue;
          const r = reach[w][who];
          if (r[band] === null || along > r[band]) r[band] = along;
        }
      };
      built.traverse((o) => {
        if (!o.isMesh || !o.visible) return;
        const inHead = under(o, mount);
        if (inHead && !o.name.startsWith("head")) return;
        if (!inHead && /cards|glass|prop/i.test(o.name + " " + (o.parent?.name ?? ""))) return;
        const who = inHead ? "head" : "body";
        counted[who].push(o.name);
        const g = o.geometry;
        const index = g.index;
        const n = index ? index.count : g.attributes.position.count;
        const start = Math.max(0, g.drawRange.start);
        const end = Math.min(n, g.drawRange.start + g.drawRange.count);
        for (let i = start; i + 2 < end; i += 3) {
          for (let k = 0; k < 3; k++) {
            o.getVertexPosition(index ? index.getX(i + k) : i + k, p[k]);
            p[k].applyMatrix4(o.matrixWorld).applyMatrix4(toMount);
          }
          // The triangle itself, not its corners alone: a grid of points across it.
          for (let u = 0; u <= GRID; u++) for (let w = 0; u + w <= GRID; w++) {
            const c = GRID - u - w;
            mid.set((p[0].x * u + p[1].x * w + p[2].x * c) / GRID, (p[0].y * u + p[1].y * w + p[2].y * c) / GRID, (p[0].z * u + p[1].z * w + p[2].z * c) / GRID);
            put(who, mid);
          }
        }
      });
      const mm = (x) => Math.round(x * 10000) / 10;
      const waysOut = {};
      for (const w of Object.keys(ways)) {
        const { head, body } = reach[w];
        const yOf = (band) => -DOWN_M + band * BAND_M;
        const headBands = head.map((x, i) => (x === null ? -1 : i)).filter((i) => i >= 0);
        const bodyBands = body.map((x, i) => (x === null ? -1 : i)).filter((i) => i >= 0);
        const headLowest = headBands.length ? yOf(headBands[0]) : null;
        const bodyHighest = bodyBands.length ? yOf(bodyBands[bodyBands.length - 1]) + BAND_M : null;
        const both = headBands.filter((i) => body[i] !== null);
        // From the head's lowest band up: the bands in which the body stands at or outside the head.
        let run = 0;
        while (headBands.length && headBands[0] + run < bands && (head[headBands[0] + run] === null || (body[headBands[0] + run] !== null && body[headBands[0] + run] >= head[headBands[0] + run]))) run++;
        const first = headBands.length ? headBands[0] + run : null;
        const edge = headBands.length && body[headBands[0]] !== null ? body[headBands[0]] - head[headBands[0]] : null;
        waysOut[w] = {
          headLowestMm: headLowest === null ? null : mm(headLowest),
          bodyHighestMm: bodyHighest === null ? null : mm(bodyHighest),
          gapMm: headLowest === null || bodyHighest === null ? null : mm(Math.max(0, headLowest - bodyHighest)),
          overlapMm: mm(both.length * BAND_M),
          bodyOutsideTheHeadsEdgeMm: edge === null ? null : mm(edge),
          bodyCoversFromTheEdgeUpMm: mm(run * BAND_M),
          headFirstOutsideAtMm: first === null || first >= bands || head[first] === null ? null : mm(yOf(first)),
          headOutsideThereMm: first === null || first >= bands || head[first] === null ? null : body[first] === null ? "no body in the band" : mm(head[first] - body[first]),
          headOutsideGreatestTo60Mm: (() => { let g = null; for (const i of both) if (yOf(i) < 0.06 && (g === null || head[i] - body[i] > g.d)) g = { d: head[i] - body[i], y: yOf(i) }; return g === null ? null : { byMm: mm(g.d), atMm: mm(g.y) }; })(),
          bands: head.map((h, i) => [mm(yOf(i)), h === null ? null : mm(h), body[i] === null ? null : mm(body[i])]),
        };
      }
      out[man] = { neckRingMiddleInMount: NECK[man], meshes: counted, ways: waysOut };
    }
    return out;
  }, { frame, NECK, STRIP_M, BAND_M, DOWN_M, UP_M, GRID });
  const out = join(outDir, `neck_${tier}.json`);
  const numbers = { tier, take: TAKE, takeSha256: take.sha256, seed: cfg.seed, frame, stripM: STRIP_M, bandM: BAND_M, downM: DOWN_M, upM: UP_M, grid: GRID, bandsRead: "[height of the band's foot against the ring's middle, headOut, bodyOut], mm", men, seconds: seconds(started) };
  writeFileSync(out, JSON.stringify(numbers) + "\n");
  writeRecord(out, { commit: commitAtStart, commitWhenWritten: fullCommit(), what: `men's heads: where neck and collar meet, in mm, ${tier} tier`, tier, samples: info.samples, format: { width: 320, height: 180 }, seed: cfg.seed, take: TAKE, frame });
  console.log(`${relative(root, out)}  commit ${commitAtStart}`);
  for (const [man, m] of Object.entries(men)) for (const [w, x] of Object.entries(m.ways)) console.log(`${tier} ${man} ${w}: head lowest ${x.headLowestMm}, body highest ${x.bodyHighestMm}, gap ${x.gapMm}, overlap ${x.overlapMm}, body outside the head's edge ${x.bodyOutsideTheHeadsEdgeMm}, covers ${x.bodyCoversFromTheEdgeUpMm} up from the edge, head first outside at ${x.headFirstOutsideAtMm} by ${x.headOutsideThereMm}; greatest to +60: ${x.headOutsideGreatestTo60Mm?.byMm} at ${x.headOutsideGreatestTo60Mm?.atMm} (mm)`);
} catch (e) {
  console.error(e);
  code = 1;
} finally {
  await close();
}
process.exit(code);
