#!/usr/bin/env node
// How many whiskey glasses are drawn at each man's place, at rest and in his sip (the lead's B471, 1).
//   node pipeline/look/bench/whole_game_join1/glasses.mjs --tier rough|film [--still]
// The night night.first at seed 2 is started live and stepped to four ticks, read from
// kit/notes/pace-against-drawn.json (seed 2): a tick with no man in a sip, and the middle of a sip of
// Vince, of Donnie and of Sal. At each tick the frame is drawn from the seat and the scene is read:
//   - the table's glasses: the things of kind `glass` in world.things, and the instances the table's one
//     shape `every glass` draws;
//   - a man's own glass: every shown mesh under `<man>.built` whose name, or a parent's, holds "glass".
// A glass counts for a seat when it is that seat's thing, or hangs under that man's scene. With --still
// the frame of Donnie's sip is saved from the seat (room.v2, which looks his way, and room.v1).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tier = a.flag("tier", "rough");
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const SEED = 2;
const PRESET = "night.first";
const TICKS = [
  { name: "rest", tick: 1100, sips: null },
  { name: "vince_sip", tick: 1266, sips: "Vince" },
  { name: "donnie_sip", tick: 6040, sips: "Donnie" },
  { name: "sal_sip", tick: 55180, sips: "Sal" },
];

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
const rows = [];
try {
  await page.evaluate(async ({ seed, preset }) => {
    window.vrPoker.reset(seed, preset);
    await window.vrPoker.ready;
  }, { seed: SEED, preset: PRESET });
  let at = 0;
  for (const t of TICKS) {
    const read = await page.evaluate(({ ticks }) => {
      window.vrPoker.step(ticks);
      window.vrPoker.still("room.v1");
      const s = window.vrPoker.state();
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
      const round = (v) => Math.round(v * 1000) / 1000;
      const things = s.things.list.filter((x) => x.kind === "glass").map((x) => ({ id: x.id, seat: x.data?.seat ?? null, where: x.where, heldBy: x.heldBy ?? null, p: x.p.map(round) }));
      const every = scene.getObjectByName("every glass");
      const instances = [];
      if (every && every.isInstancedMesh && shown(every)) {
        const e = every.instanceMatrix.array;
        for (let i = 0; i < every.count; i++) instances.push([e[i * 16 + 12], e[i * 16 + 13], e[i * 16 + 14]].map(round));
      }
      const own = {};
      for (const man of ["sal", "vince", "donnie"]) {
        const top = scene.getObjectByName(`${man}.built`);
        own[man] = [];
        if (!top) continue;
        top.traverse((o) => {
          if (!o.isMesh || !shown(o)) return;
          let named = null;
          for (let x = o; x && x !== top; x = x.parent) if (/glass/i.test(x.name)) { named = x.name; break; }
          if (!named) return;
          o.updateWorldMatrix(true, false);
          o.geometry.computeBoundingBox();
          const c = o.geometry.boundingBox.getCenter(o.position.clone()).applyMatrix4(o.matrixWorld);
          own[man].push({ mesh: o.name, under: named, at: [c.x, c.y, c.z].map(round), triangles: o.geometry.index ? o.geometry.index.count / 3 : o.geometry.attributes.position.count / 3 });
        });
      }
      return { tick: s.tick, things, everyGlass: every ? { instanced: !!every.isInstancedMesh, shown: shown(every), count: every.count ?? null, material: every.material?.name } : null, instances, own };
    }, { ticks: t.tick - at });
    at = t.tick;
    // A man's own glass is one glass however many meshes make it: the groups named are counted.
    const seats = {};
    for (const [seat, man] of [["Sal", "sal"], ["Vince", "vince"], ["Donnie", "donnie"]]) {
      const tables = read.things.filter((x) => x.seat === seat || x.id === `glass.${seat}`);
      const groups = [...new Set(read.own[man].map((m) => m.under))];
      seats[seat] = { tableGlasses: tables.length, tableAt: tables.map((x) => x.p), ownGlasses: groups.length === 0 ? 0 : 1, ownMeshes: read.own[man], drawn: tables.length + (groups.length === 0 ? 0 : 1) };
    }
    rows.push({ name: t.name, sips: t.sips, ...read, seats });
    console.log(`${tier} ${t.name} tick ${read.tick}: every glass ${read.everyGlass ? `${read.everyGlass.count} instances` : "none"}; ` + Object.entries(seats).map(([seat, v]) => `${seat} ${v.drawn} (table ${v.tableGlasses}, own ${v.ownGlasses})`).join("; "));
    if (a.has("still") && t.name === "donnie_sip") {
      for (const view of ["room.v2", "room.v1"]) {
        const dataUrl = await page.evaluate((v) => window.vrPoker.still(v), view);
        const out = join(outDir, `glass_donnie_sip_${view.replace("room.", "")}_${tier}.png`);
        writeFileSync(out, pngOf(dataUrl));
        writeRecord(out, { commit: fullCommit(), what: "whole-game join: Donnie's sip from the seat (B471)", tier, format, seed: SEED, preset: PRESET, live: { tick: read.tick }, view, seats });
        console.log(`  ${relative(root, out)}`);
      }
    }
  }
  const out = join(outDir, `glasses_${tier}.json`);
  writeFileSync(out, JSON.stringify({ commit: fullCommit(), tier, seed: SEED, preset: PRESET, rows }, null, 1) + "\n");
  console.log(relative(root, out));
  for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-8)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`glasses.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
