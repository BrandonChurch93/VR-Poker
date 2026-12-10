#!/usr/bin/env node
// still-file.hand.mjs: outside the tree, never committed to a code branch. The reading tool of bar D8 (the lead's
// B5814 (3); words in dealhand.bar.words.txt): still-file.see.mjs, and after each still the page is asked where the
// faces of the player's two drawn hands and sleeves are (the objects "hands.built.left" and "hands.built.right",
// bones applied), and for each card of --ids its nine points as drawn are read against them: has a point a face
// straight above it, straight below it. With --tris T,T,... the faces as the camera sees them are written beside the
// still of those ticks (.hand.json), for the count of px. Nothing of the picture is changed: it only reads.
// Below, the words of still-file.see.mjs:
// Outside the tree, never committed to a code branch. A drawing tool of table_builder_twenty's for the seat's read of a
// card on a way (the lead's B5699 (2)), made after still-file.many.mjs: the same, and the hook also READS the camera the
// page draws with (its two matrices), so that outlines can be reckoned in the picture. --again 0 leaves the second draw of
// the first take out. Below, the words of still-file.many.mjs:
// A drawing tool of table_builder_twenty's for the strip of the
// turn (the lead's B5255 (1)), made after the second builder's still-file.rows.mjs. It opens ONE page and draws the
// takes of --takes one after the other, each a still from the player's eyes as tools/still.mjs draws one; nothing of
// the picture is changed, the hook only reads. The first take is drawn once more after the last ("again"), so that
// the two files can be compared: the same bytes say that nothing of an earlier take stays in the page.
// Printed a take: the row --id of the mesh "every stack" as drawn (place in mm, turn about the upright in degrees).
//   node still-file.many.mjs --takes a.json,b.json --tier film --format seatStill --outdir DIR --tag TREE8 --id stack.Donnie.4
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve, basename } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, writeRecord } from "/home/user/wt/tools/lib/page.mjs";
import { config, git } from "/home/user/wt/tools/lib/paths.mjs";
const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const format = formatOf(a.flag("format", "seatStill"), cfg);
const files = a.flag("takes").split(",").map((f) => resolve(f));
const dir = resolve(a.flag("outdir"));
const id = a.flag("id", "");
const ids = a.flag("ids", "").split(",").filter(Boolean);
const trisAt = new Set(a.flag("tris", "").split(",").filter(Boolean).map(Number));
const first = JSON.parse(readFileSync(files[0], "utf8"));
const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: first.seed, query: { preset: first.preset } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  console.log(`page opened in ${loadSeconds.toFixed(1)} s, tier ${tier}, ${format.width}x${format.height}, samples ${info.samples}, renderer ${info.renderer}`);
  const order = [...files.map((f) => [f, ""]), ...(a.flag("again", "1") === "1" ? [[files[0], ".again"]] : [])];
  let hookSet = false;
  for (const [file, more] of order) {
    const text = readFileSync(file, "utf8");
    const takeSha256 = createHash("sha256").update(text).digest("hex");
    const take = JSON.parse(text);
    const out = resolve(dir, basename(file).replace(/\.take\.json$/, "") + `.${tier}${more}.png`);
    await page.evaluate((v) => { window.__seeId = v.id; window.__seeIds = v.ids; if (window.__rows) { window.__rows.seen = null; window.__rows.all = {}; } }, { id, ids });
    const loaded = await page.evaluate(async (t) => window.vrPoker.loadTake(t), text);
    if (!hookSet) {
      const hooked = await page.evaluate(() => {
        let top = window.vrPokerWorld?.lights?.group;
        if (!top) return { top: null };
        while (top.parent) top = top.parent;
        const state = (window.__rows = { renders: 0, found: 0, rows: 0, drawn: {}, cams: [] });
        const before = top.onBeforeRender;
        top.onBeforeRender = function (...given) {
          before.apply(top, given);
          state.renders++;
          const cam = given[2];
          if (cam && cam.isPerspectiveCamera) state.cam = { proj: Array.from(cam.projectionMatrix.elements), inv: Array.from(cam.matrixWorldInverse.elements), fov: cam.fov, aspect: cam.aspect };
          const want = window.__seeId;
          const many = window.__seeIds || [];
          if (many.length) top.traverse((o) => { const r = o.userData && o.userData.rows; if (!Array.isArray(r) || typeof o.userData.place !== "function") return; for (const w of many) { const k = r.indexOf(w); if (k >= 0 && k < (o.count ?? r.length)) { const mm = o.userData.place(k); (state.all ??= {})[w] = { mesh: o.name, m: Array.from(mm.elements ?? mm) }; } } });
          if (want) top.traverse((o) => { const r = o.userData && o.userData.rows; if (!Array.isArray(r) || typeof o.userData.place !== "function") return; const k = r.indexOf(want); if (k >= 0 && k < (o.count ?? r.length)) { const mm = o.userData.place(k); state.seen = { mesh: o.name, m: Array.from(mm.elements ?? mm) }; } });
          const mesh = top.getObjectByName("every stack");
          if (!mesh) return;
          state.found++;
          const rows = mesh.userData.rows;
          state.rows = mesh.count;
          state.drawn = {};
          for (let i = 0; i < mesh.count; i++) {
            const m = mesh.userData.place(i);
            state.drawn[rows[i]] = Array.from(m.elements ?? m);
          }
        };
        return { top: top.type };
      });
      if (!hooked.top) throw new Error("The page gave no scene to read in.");
      hookSet = true;
    }
    const started = now();
    const dataUrl = await page.evaluate(() => window.vrPoker.still("eyes", 0));
    const drawSeconds = seconds(started);
    const png = pngOf(dataUrl);
    writeFileSync(out, png);
    const read = await page.evaluate(() => window.__rows);
    writeFileSync(out + ".camera.json", JSON.stringify(read.cam ?? null) + "\n");
    const seen = read.seen;
    console.log(`SEEN ${basename(out)}: tick ${take.startTick}: ${id} ${seen ? `in the mesh "${seen.mesh}", drawn at (${(seen.m[12] * 1000).toFixed(1)}, ${(seen.m[13] * 1000).toFixed(1)}, ${(seen.m[14] * 1000).toFixed(1)}) mm, matrix ${seen.m.map((v) => v.toFixed(6)).join(" ")}` : "in no mesh's rows"}`);
    const hand = await page.evaluate(({ ids, wantTris }) => {
      let top = window.vrPokerWorld.lights.group;
      while (top.parent) top = top.parent;
      const state = window.__rows;
      const V3 = top.position.constructor;
      const facesOf = (name) => {
        const root = top.getObjectByName(name);
        if (!root) return null;
        root.updateWorldMatrix(true, true);
        const tris = [];
        const meshes = [];
        const a = new V3(), b = new V3(), c = new V3();
        root.traverse((o) => {
          if (!o.isMesh) return;
          for (let p = o; p; p = p.parent) if (p.visible === false) return;
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          if (mats.every((m) => m && m.visible === false)) return;
          if (o.isSkinnedMesh && o.skeleton) o.skeleton.update();
          const g = o.geometry, pos = g.attributes.position, idx = g.index;
          const n = idx ? idx.count : pos.count;
          const from = Math.max(0, g.drawRange.start), to = Math.min(n, g.drawRange.start + g.drawRange.count);
          let made = 0;
          for (let i = from; i + 2 < to; i += 3) {
            o.getVertexPosition(idx ? idx.getX(i) : i, a).applyMatrix4(o.matrixWorld);
            o.getVertexPosition(idx ? idx.getX(i + 1) : i + 1, b).applyMatrix4(o.matrixWorld);
            o.getVertexPosition(idx ? idx.getX(i + 2) : i + 2, c).applyMatrix4(o.matrixWorld);
            tris.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
            made++;
          }
          meshes.push(`${o.name || o.type}${o.isSkinnedMesh ? " (skinned)" : ""} ${made}`);
        });
        let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
        for (let i = 0; i < tris.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], tris[i + k]); hi[k] = Math.max(hi[k], tris[i + k]); }
        return { tris, meshes, lo, hi };
      };
      const hands = { left: facesOf("hands.built.left"), right: facesOf("hands.built.right") };
      const CARD = [0.0635, 0.089];
      // The faces straight above and straight below a point: how many, and the nearest of each.
      const upDown = (tris, x, y, z) => {
        let up = 0, down = 0, upGap = Infinity, downGap = Infinity;
        for (let i = 0; i < tris.length; i += 9) {
          const ax = tris[i], ay = tris[i + 1], az = tris[i + 2], bx = tris[i + 3], by = tris[i + 4], bz = tris[i + 5], cx = tris[i + 6], cy = tris[i + 7], cz = tris[i + 8];
          if ((x < ax && x < bx && x < cx) || (x > ax && x > bx && x > cx) || (z < az && z < bz && z < cz) || (z > az && z > bz && z > cz)) continue;
          const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
          if (Math.abs(d) < 1e-14) continue;
          const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
          const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
          const w = 1 - u - v;
          if (u < 0 || v < 0 || w < 0) continue;
          const ty = u * ay + v * by + w * cy;
          if (ty > y) { up++; upGap = Math.min(upGap, ty - y); } else { down++; downGap = Math.min(downGap, y - ty); }
        }
        return { up, down, upGap, downGap };
      };
      const cards = {};
      for (const id of ids) {
        const got = state.all && state.all[id];
        if (!got) { cards[id] = null; continue; }
        const m = got.m;
        const row = { at: [m[12], m[13], m[14]], left: [], right: [] };
        for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) {
          const lx = (i * CARD[0]) / 2, lz = (j * CARD[1]) / 2;
          const x = m[0] * lx + m[8] * lz + m[12], y = m[1] * lx + m[9] * lz + m[13], z = m[2] * lx + m[10] * lz + m[14];
          for (const side of ["left", "right"]) row[side].push(hands[side] ? upDown(hands[side].tris, x, y, z) : null);
        }
        cards[id] = row;
      }
      let seen = null, world = null;
      if (wantTris && state.cam) {
        const P = state.cam.proj, V = state.cam.inv;
        const mul = (M, p) => [M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12] * p[3], M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13] * p[3], M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14] * p[3], M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15] * p[3]];
        seen = {}; world = {};
        for (const side of ["left", "right"]) {
          if (!hands[side]) continue;
          const t = hands[side].tris, flat = [];
          for (let i = 0; i < t.length; i += 3) { const c = mul(P, mul(V, [t[i], t[i + 1], t[i + 2], 1])); flat.push(Math.round((c[0] / c[3]) * 1e5) / 1e5, Math.round((c[1] / c[3]) * 1e5) / 1e5, Math.round(c[3] * 1e5) / 1e5); }
          seen[side] = flat;
          world[side] = Array.from(t, (v) => Math.round(v * 1e6) / 1e6);
        }
      }
      return { cards, seen, world, hands: Object.fromEntries(["left", "right"].map((s) => [s, hands[s] ? { faces: hands[s].tris.length / 9, meshes: hands[s].meshes, lo: hands[s].lo, hi: hands[s].hi } : null])) };
    }, { ids, wantTris: trisAt.has(take.startTick) });
    for (const side of ["left", "right"]) {
      const h = hand.hands[side];
      console.log(`HANDFACES ${basename(out)}: tick ${take.startTick}: ${side}: ${h ? `${h.faces} faces in ${h.meshes.length} meshes (${h.meshes.join("; ")}); box x ${(h.lo[0] * 1000).toFixed(1)} to ${(h.hi[0] * 1000).toFixed(1)}, y ${(h.lo[1] * 1000).toFixed(1)} to ${(h.hi[1] * 1000).toFixed(1)}, z ${(h.lo[2] * 1000).toFixed(1)} to ${(h.hi[2] * 1000).toFixed(1)} mm` : "no such object in the page"}`);
    }
    for (const cid of ids) {
      const c = hand.cards[cid];
      if (!c) { console.log(`HAND ${basename(out)}: tick ${take.startTick}: ${cid}: in no mesh's rows`); continue; }
      for (const side of ["left", "right"]) {
        const pts = c[side];
        if (pts.some((p) => !p)) continue;
        const above = pts.filter((p) => p.up > 0).length;
        const through = pts.filter((p) => p.up > 0 && p.down > 0).length;
        const gap = Math.min(...pts.map((p) => p.upGap));
        const gapThrough = Math.min(...pts.filter((p) => p.up > 0 && p.down > 0).map((p) => p.downGap), Infinity);
        console.log(`HAND ${basename(out)}: tick ${take.startTick}: ${cid} drawn at (${(c.at[0] * 1000).toFixed(1)}, ${(c.at[1] * 1000).toFixed(2)}, ${(c.at[2] * 1000).toFixed(1)}) mm: ${side}: points with a face above ${above}, with a face above and a face below ${through}, the nearest face above ${Number.isFinite(gap) ? (gap * 1000).toFixed(2) + " mm" : "none"}, the nearest face below a point between faces ${Number.isFinite(gapThrough) ? (gapThrough * 1000).toFixed(2) + " mm" : "none"}; by point up/down ${pts.map((p) => `${p.up}/${p.down}`).join(" ")}`);
      }
    }
    if (hand.seen) writeFileSync(out + ".hand.json", JSON.stringify({ tick: take.startTick, cam: read.cam, cards: Object.fromEntries(ids.map((k) => [k, (read.all ?? {})[k] ?? null])), seen: hand.seen, world: hand.world }) + "\n");
    const m = read.drawn[id];
    const yaw = m ? (Math.atan2(m[8], m[10]) * 180) / Math.PI : NaN;
    const head = take.slices.hands[0][1].head;
    writeRecord(out, { commitFull: git("rev-parse", "HEAD"), changes: git("status", "--porcelain").split("\n").filter(Boolean).length, what: "still", view: "eyes", frame: 0, frames: loaded?.frames ?? null, preset: take.preset, seed: take.seed, ticks: take.ticks, startTick: take.startTick, takeFile: file, takeSha256, takeMadeBy: take.standIns, head, tier, samples: info.samples, format, loadSeconds, drawSeconds, renderer: info.renderer, standIns: info.standIns, onePage: `take ${order.findIndex((o) => o[0] === file && o[1] === more) + 1} of ${order.length} drawn in one page, in this order: ${order.map((o) => basename(o[0]) + o[1]).join(", ")}` });
    console.log(`DRAWN ${basename(out)}: take ${basename(file)} (sha256 ${takeSha256.slice(0, 16)}, start tick ${take.startTick}), ${png.length} bytes, sha256 ${createHash("sha256").update(png).digest("hex")}, drawn in ${drawSeconds.toFixed(2)} s; renders ${read.renders}, rows ${read.rows}; the row ${id}: ${m ? `place (${[m[12], m[13], m[14]].map((v) => (v * 1000).toFixed(1)).join(", ")}) mm, turn ${yaw.toFixed(1)} degrees` : "not among the rows"}`);
  }
} catch (e) {
  code = 1;
  console.error(`Still failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
