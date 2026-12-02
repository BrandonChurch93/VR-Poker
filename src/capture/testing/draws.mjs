#!/usr/bin/env node
// npm run draws -- [--stills <folder>] [--against <folder>] [--tiers rough,film] [--format preview] [--seed 2]
//
// The count of draws by part, and the stills that prove a cut of them changed nothing that is seen
// (the lead's ruling B109: the count against budgets.rough.drawCalls is a record, not a gate).
//
// Two moments of the game, both from the seat (the player's eyes), in capture, in the workspace's headless
// desktop browser drawing in software. It is not a headset and says nothing of one.
//   rest: the preset night.first at its first tick, the player seated, hands at rest.
//   turn: the preset hand.before-draw, stepped 30 ticks at a time until the game waits on the player's turn.
//
// With no flag: prints the count by part at both moments at the rough tier, and writes it to
// out/work/draws/draws.json. Each row is the renderer's own count with only that row's shapes in the scene
// (GameScene.draws of src/capture/gamescene.ts); "page" is what the page itself drew for one sample.
// --stills <folder>: also writes a still of each moment at each tier (rest.rough.png, turn.film.png, ...).
// --against <folder>: compares the stills just written with those of another folder, pixel for pixel:
//   the same bytes, or how many pixels differ and the worst difference of a channel in 255ths.
//   The exit code is 1 when a still differs.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { inflateSync } from "node:zlib";
import { args, formatOf, openPage, pngOf, now, seconds, record } from "../../../tools/lib/page.mjs";
import { root, config, workDir } from "../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const seed = Number(a.flag("seed", "2"));
const format = formatOf(a.flag("format", "preview"), cfg);
const stillsDir = a.flag("stills") ? resolve(a.flag("stills")) : null;
const againstDir = a.flag("against") ? resolve(a.flag("against")) : null;
const tiers = stillsDir ? a.flag("tiers", "rough,film").split(",") : ["rough"];
const sha = (buf) => createHash("sha256").update(buf).digest("hex");

/** The pixels of a PNG as the page writes it: 8 bits a channel, RGB or RGBA, not interlaced. */
const pixelsOf = (png) => {
  let at = 8;
  let width = 0, height = 0, channels = 0;
  const data = [];
  while (at < png.length) {
    const length = png.readUInt32BE(at);
    const type = png.toString("latin1", at + 4, at + 8);
    const body = png.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      const colour = body[9];
      if (body[8] !== 8 || (colour !== 2 && colour !== 6) || body[12] !== 0) throw new Error("This reader takes 8-bit RGB or RGBA, not interlaced.");
      channels = colour === 6 ? 4 : 3;
    } else if (type === "IDAT") data.push(body);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = y * (stride + 1) + 1;
    for (let x = 0; x < stride; x++) {
      const left = x >= channels ? out[y * stride + x - channels] : 0;
      const up = y > 0 ? out[(y - 1) * stride + x] : 0;
      const upLeft = x >= channels && y > 0 ? out[(y - 1) * stride + x - channels] : 0;
      let add = 0;
      if (filter === 1) add = left;
      else if (filter === 2) add = up;
      else if (filter === 3) add = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - upLeft;
        const pa = Math.abs(p - left), pb = Math.abs(p - up), pc = Math.abs(p - upLeft);
        add = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      out[y * stride + x] = (raw[line + x] + add) & 255;
    }
  }
  return { width, height, channels, data: out };
};

/** Two stills, pixel for pixel. */
const compare = (one, two) => {
  if (one.equals(two)) return { sameBytes: true, differ: 0, worst: 0 };
  const p = pixelsOf(one);
  const q = pixelsOf(two);
  if (p.width !== q.width || p.height !== q.height || p.channels !== q.channels) return { sameBytes: false, differ: -1, worst: 255, note: "the two stills are not the same size" };
  let differ = 0, worst = 0, sum = 0;
  const box = { left: p.width, right: -1, top: p.height, bottom: -1 };
  const worstAt = [0, 0];
  for (let i = 0; i < p.width * p.height; i++) {
    let d = 0;
    for (let c = 0; c < p.channels; c++) d = Math.max(d, Math.abs(p.data[i * p.channels + c] - q.data[i * p.channels + c]));
    if (!d) continue;
    differ++;
    sum += d;
    const x = i % p.width, y = Math.floor(i / p.width);
    if (d > worst) (worst = d), (worstAt[0] = x), (worstAt[1] = y);
    box.left = Math.min(box.left, x), box.right = Math.max(box.right, x), box.top = Math.min(box.top, y), box.bottom = Math.max(box.bottom, y);
  }
  return { sameBytes: false, differ, worst, mean: differ ? sum / differ : 0, worstAt, box: differ ? box : null, pixels: p.width * p.height };
};

const started = now();
const out = { seed, format, moments: {}, stills: {}, compared: {} };
let code = 0;
const pages = [];
try {
  for (const tier of tiers) {
    const opened = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset: "night.first" } });
    pages.push(opened);
    const { page } = opened;
    for (const moment of ["rest", "turn"]) {
      const at = await page.evaluate(async ({ moment, seed }) => {
        const v = window.vrPoker;
        v.reset(seed, moment === "rest" ? "night.first" : "hand.before-draw");
        await v.ready;
        const look = () => {
          const w = v.state();
          const p = w.game.pending;
          return { tick: w.tick, actor: p ? p.actor : null, what: p ? p.what : null, things: w.things.list.filter((t) => t.where !== "away").length };
        };
        let s = look();
        if (moment === "turn") for (let i = 0; i < 400 && !(s.actor === "You" && s.what === "turn"); i++) (v.step(30), (s = look()));
        return s;
      }, { moment, seed });
      if (moment === "turn" && !(at.actor === "You" && at.what === "turn")) throw new Error(`The game never waited on the player's turn (tick ${at.tick}, waits on ${at.actor} for ${at.what}).`);
      const png = pngOf(await page.evaluate(() => window.vrPoker.still("eyes")));
      const stats = await page.evaluate(() => window.vrPoker.stats());
      if (tier === "rough") {
        const rows = await page.evaluate(() => window.vrPoker.measure.draws());
        out.moments[moment] = { ...at, page: { draws: stats.perSample.calls, triangles: stats.perSample.triangles, samples: stats.samples }, rows };
        // The drawing after the count must be the drawing before it.
        const again = pngOf(await page.evaluate(() => window.vrPoker.png()));
        if (!again.equals(png)) throw new Error(`After the count the picture of ${moment} is not the picture before it.`);
      }
      if (stillsDir) {
        mkdirSync(stillsDir, { recursive: true });
        const name = `${moment}.${tier}.png`;
        writeFileSync(join(stillsDir, name), png);
        out.stills[name] = { sha256: sha(png), bytes: png.length, tick: at.tick, samples: stats.samples };
        if (againstDir) {
          const other = join(againstDir, name);
          out.compared[name] = existsSync(other) ? compare(readFileSync(other), png) : { sameBytes: false, differ: -1, worst: 255, note: `no ${relative(root, other)}` };
        }
      }
    }
    await opened.close();
  }

  for (const [moment, m] of Object.entries(out.moments)) {
    console.log(`\n${moment}: tick ${m.tick}${m.actor ? `, the game waits on ${m.actor} for ${m.what}` : ""}, ${m.things} things on show; the page drew ${m.page.draws} draws and ${m.page.triangles.toLocaleString("en-US")} triangles for one sample (rough tier, ${format.width}x${format.height}).`);
    const parts = new Map();
    for (const r of m.rows) {
      const p = parts.get(r.part) ?? { shapes: 0, draws: 0, triangles: 0 };
      (p.shapes += r.shapes), (p.draws += r.draws), (p.triangles += r.triangles);
      parts.set(r.part, p);
    }
    console.log("  part".padEnd(44) + "shapes".padStart(8) + "draws".padStart(8) + "materials".padStart(11) + "triangles".padStart(11));
    for (const r of m.rows) console.log(`  ${(r.mark ? `${r.part} / ${r.mark}` : r.part).slice(0, 60).padEnd(62)}${String(r.shapes).padStart(6)}${String(r.draws).padStart(8)}${String(r.materials).padStart(8)}${String(r.triangles).padStart(11)}`);
    console.log("  by part:");
    for (const [name, p] of parts) if (name !== "the whole scene") console.log(`    ${name.padEnd(40)} ${String(p.shapes).padStart(5)} shapes ${String(p.draws).padStart(5)} draws`);
  }
  for (const [name, s] of Object.entries(out.stills)) {
    const c = out.compared[name];
    const versus = !c ? "" : c.sameBytes ? "  the same bytes as before" : c.differ < 0 ? `  NOT COMPARED: ${c.note}` : `  DIFFERS: ${c.differ} of ${c.pixels} pixels, worst ${c.worst} of 255 at (${c.worstAt[0]}, ${c.worstAt[1]}), mean ${c.mean.toFixed(2)} over those; box x ${c.box.left} to ${c.box.right}, y ${c.box.top} to ${c.box.bottom}`;
    console.log(`still ${name}: sha256 ${s.sha256.slice(0, 16)}, tick ${s.tick}, ${s.samples} samples.${versus}`);
    if (c && !c.sameBytes) code = 1;
  }
} catch (e) {
  code = 1;
  console.error(`Draws failed to run: ${e.message}`);
  for (const p of pages) for (const l of p.consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-8)) console.error("  page " + l);
} finally {
  for (const p of pages) await p.close().catch(() => {});
}
const file = join(workDir("draws"), "draws.json");
writeFileSync(file, JSON.stringify(record({ what: "draws", seconds: seconds(started), ...out }), null, 2) + "\n");
console.log(`\nRecord: ${relative(root, file)} (${seconds(started).toFixed(0)} s).`);
process.exit(code);
