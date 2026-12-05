#!/usr/bin/env node
// How many whiskey glasses are drawn at each man's place, at rest and in his sip (the lead's B471, 1).
//   node pipeline/look/bench/whole_game_join1/glasses.mjs --tier rough|film [--still]
// The night night.first at seed 2 is started live with the made-up player playing the player's moves and
// stepped to four ticks: tick 1100 (no man in a sip; each man's action is printed), then the middle of the
// next sip Vince starts, then Donnie's, then Sal's. At each the frame is drawn from the seat and the scene is read:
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
// The count needs no large frame: --width and --height make a small one (the tier's own format without them).
const full = tier === "film" ? { width: 2720, height: 1530 } : { width: 1280, height: 720 };
const format = { width: Number(a.flag("width", full.width)), height: Number(a.flag("height", full.height)) };
format.name = `${format.width}x${format.height}`;
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const SEED = 2;
const PRESET = "night.first";
// The frames read, in the night's own order: a tick at rest, then the middle of the next sip each man starts.
const READS = [
  { name: "rest", tick: 1100, sips: null },
  { name: "vince_sip", sips: "Vince" },
  { name: "donnie_sip", sips: "Donnie" },
  { name: "sal_sip", sips: "Sal" },
];
const LAST_TICK = 140000;

const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
const rows = [];
try {
  await page.evaluate(async ({ seed, preset }) => {
    window.vrPoker.reset(seed, preset);
    await window.vrPoker.ready;
    // The made-up player plays the player's moves, as in a take of the whole night.
    window.vrPoker.setAutoplay(true);
  }, { seed: SEED, preset: PRESET });
  for (const t of READS) {
    const read = await page.evaluate(({ tick, sips, last }) => {
      const api = window.vrPoker;
      let s = api.state();
      if (sips) {
        // On to the next sip of his that is still his at its middle (a move of the game can cut a sip short).
        let was = s.men[sips].action === "sip" ? s.men[sips].actionSince : -1;
        for (;;) {
          while (s.tick < last && !(s.men[sips].action === "sip" && s.men[sips].actionSince !== was)) { api.step(4); s = api.state(); }
          if (s.men[sips].action !== "sip") return { tick: s.tick, missing: true };
          was = s.men[sips].actionSince;
          const middle = Math.floor((was + s.men[sips].actionUntil) / 2);
          while (s.tick < middle && s.men[sips].action === "sip" && s.men[sips].actionSince === was) { api.step(Math.min(4, middle - s.tick)); s = api.state(); }
          if (s.men[sips].action === "sip" && s.men[sips].actionSince === was) break;
        }
      } else api.step(Math.max(0, tick - s.tick));
      api.still("room.v1");
      s = api.state();
      const men = Object.fromEntries(Object.entries(s.men).map(([name, m]) => [name, { action: m.action, variant: m.variant, since: m.actionSince, until: m.actionUntil }]));
      let scene = window.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
      const round = (v) => Math.round(v * 1000) / 1000;
      const things = s.things.list.filter((x) => x.kind === "glass").map((x) => ({ id: x.id, where: x.where, heldBy: x.heldBy ?? null, p: x.p.map(round) }));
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
      return { tick: s.tick, men, things, everyGlass: every ? { instanced: !!every.isInstancedMesh, shown: shown(every), count: every.count ?? null, material: every.material?.name } : null, instances, own };
    }, { tick: t.tick ?? 0, sips: t.sips, last: LAST_TICK });
    if (read.missing) { console.log(`${tier} ${t.name}: no sip of ${t.sips} before tick ${read.tick}`); code = 1; continue; }
    // A man's own glass is one glass however many meshes make it: the groups named are counted.
    const seats = {};
    for (const [seat, man] of [["Sal", "sal"], ["Vince", "vince"], ["Donnie", "donnie"]]) {
      const tables = read.things.filter((x) => x.id === `glass.${seat}`);
      const groups = [...new Set(read.own[man].map((m) => m.under))];
      seats[seat] = { action: read.men[seat].action, tableGlasses: tables.length, tableAt: tables.map((x) => x.p), tableWhere: tables.map((x) => `${x.where}${x.heldBy ? " held by " + x.heldBy : ""}`), ownGlasses: groups.length === 0 ? 0 : 1, ownMeshes: read.own[man], drawn: tables.length + (groups.length === 0 ? 0 : 1) };
    }
    rows.push({ name: t.name, sips: t.sips, ...read, seats });
    console.log(`${tier} ${t.name} tick ${read.tick}: every glass ${read.everyGlass ? `${read.everyGlass.count} instances` : "none"}; ` + Object.entries(seats).map(([seat, v]) => `${seat} [${v.action}] ${v.drawn} (table ${v.tableGlasses} ${v.tableWhere.join()} at ${JSON.stringify(v.tableAt[0] ?? null)}, own ${v.ownGlasses} at ${JSON.stringify(v.ownMeshes[0]?.at ?? null)})`).join("; "));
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
