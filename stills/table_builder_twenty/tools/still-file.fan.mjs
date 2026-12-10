#!/usr/bin/env node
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
    await page.evaluate((v) => { window.__seeId = v; if (window.__rows) window.__rows.seen = null; }, id);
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
          if (want === "cards") { state.all = {}; top.traverse((o) => { const r = o.userData && o.userData.rows; if (!Array.isArray(r) || typeof o.userData.place !== "function") return; const cnt = o.count ?? r.length; for (let k = 0; k < cnt; k++) { const rid = r[k]; if (typeof rid === "string" && rid.startsWith("card.")) { const mm = o.userData.place(k); state.all[rid] = Array.from(mm.elements ?? mm); } } }); }
          else if (want) top.traverse((o) => { const r = o.userData && o.userData.rows; if (!Array.isArray(r) || typeof o.userData.place !== "function") return; const k = r.indexOf(want); if (k >= 0 && k < (o.count ?? r.length)) { const mm = o.userData.place(k); state.seen = { mesh: o.name, m: Array.from(mm.elements ?? mm) }; } });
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
    const read = await page.evaluate(() => window.__rows);
    if (id === "cards") {
      // The fan-way read (B5699 (3)): no picture is kept; every card's drawn row is printed.
      for (const [rid, mm] of Object.entries(read.all ?? {})) console.log(`SEENALL seed ${take.seed} tick ${take.startTick} ${rid} ${mm.map((v) => v.toFixed(6)).join(" ")}`);
      console.log(`DRAWN ${basename(out)} (not kept): take ${basename(file)} (sha256 ${takeSha256.slice(0, 16)}, start tick ${take.startTick}), drawn in ${drawSeconds.toFixed(2)} s; renders ${read.renders}; cards read ${Object.keys(read.all ?? {}).length}`);
      continue;
    }
    writeFileSync(out, png);
    writeFileSync(out + ".camera.json", JSON.stringify(read.cam ?? null) + "\n");
    const seen = read.seen;
    console.log(`SEEN ${basename(out)}: tick ${take.startTick}: ${id} ${seen ? `in the mesh "${seen.mesh}", drawn at (${(seen.m[12] * 1000).toFixed(1)}, ${(seen.m[13] * 1000).toFixed(1)}, ${(seen.m[14] * 1000).toFixed(1)}) mm, matrix ${seen.m.map((v) => v.toFixed(6)).join(" ")}` : "in no mesh's rows"}`);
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
