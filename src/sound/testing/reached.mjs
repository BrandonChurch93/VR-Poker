// WHICH OF THE GAME'S OWN SOUNDS A PLAYED GAME REACHES BY ITS REAL EVENT (the lead's B8412, Dec 16, 2026).
//
// src/sound/PLAYED.md says, READ in the code, which line plays each sound. This tool MEASURES instead: it plays
// the game by script (the capture's own world take, no browser page) and counts the "play" rows of the sound log:
//   NIGHTS    whole nights of `night.first` with the made-up player (seeds named on the line; 5 and 34 if none);
//   PRESETS   every other preset of src/capture/presets.ts, from its own start for its own length.
// A row of sound/sounds.json outside the group `shop` is then reached in a night, reached in a preset only, or
// in neither. "In neither" is no fault by itself: the made-up player only plays cards and no preset pours a
// drink; such a sound is held by the tests of its own event (tests/sound.things.test.ts and others).
// Run: node src/sound/testing/reached.mjs [seed,seed] [--json out.json]. It writes no file unless asked.
import { register } from "tsx/esm/api";
import { readFileSync, writeFileSync } from "node:fs";
register();
const { startNight } = await import("../../capture/worldtake.ts");
const { gamePresets } = await import("../../capture/presets.ts");
const { readTheList } = await import("./listread.ts");

const args = process.argv.slice(2);
const jsonAt = args.indexOf("--json");
const out = jsonAt >= 0 ? args[jsonAt + 1] : null;
const seeds = (args.find((a, i) => /^[\d,]+$/.test(a) && i !== jsonAt + 1) ?? "5,34").split(",").map(Number);
const read = await readTheList();
const rows = JSON.parse(readFileSync("sound/sounds.json", "utf8")).sounds.filter((r) => r.group !== "shop");
const own = new Set(rows.map((r) => r.id));
const plays = (events, from = 0) => {
  const n = {};
  for (let i = from; i < events.length; i++) if (events[i].action === "play" && own.has(events[i].id)) n[events[i].id] = (n[events[i].id] ?? 0) + 1;
  return n;
};

const nights = {};
for (const seed of seeds) {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  for (let n = 0; n < 140000 && !world.game.over; n++) night.engine.step(1);
  nights[seed] = plays(world.sound.events);
  console.log(`night.first seed ${seed}: ${world.tick} ticks, over ${world.game.over}; ${Object.keys(nights[seed]).length} of the ${rows.length} sounds`);
}
const presets = {};
const failed = [];
for (const name of Object.keys(gamePresets).filter((n) => !n.startsWith("night."))) {
  try {
    const night = startNight({ preset: name, mode: "capture" });
    const world = night.engine.world;
    const from = world.sound.events.length;
    const ticks = Math.round((gamePresets[name].seconds ?? 10) * 60);
    for (let n = 0; n < ticks; n++) night.engine.step(1);
    presets[name] = plays(world.sound.events, from);
  } catch (e) {
    failed.push(`${name}: ${String(e?.message ?? e).slice(0, 160)}`);
  }
}
const inNight = (id) => seeds.filter((s) => nights[s][id]);
const inPreset = (id) => Object.keys(presets).filter((p) => presets[p][id]);
const a = rows.filter((r) => inNight(r.id).length);
const b = rows.filter((r) => !inNight(r.id).length && inPreset(r.id).length);
const c = rows.filter((r) => !inNight(r.id).length && !inPreset(r.id).length);
console.log(`\nMEASURED, ${read?.timed ?? "SILENT LENGTHS"}: ${rows.length} sounds of the game's own. Reached in a made-up night: ${a.length}. In a preset only: ${b.length}. In neither: ${c.length}. Presets played: ${Object.keys(presets).length}; failed: ${failed.length}.`);
for (const f of failed) console.log(`  FAILED ${f}`);
console.log(`\nIN A NIGHT (${a.length}): ${a.map((r) => r.id).join(", ")}`);
console.log(`\nIN A PRESET ONLY (${b.length}):`);
for (const r of b) console.log(`  ${r.id}: ${inPreset(r.id).length} presets, first ${inPreset(r.id)[0]}`);
console.log(`\nIN NEITHER (${c.length}):`);
for (const r of c) console.log(`  ${r.id} [${r.group}] ${r.source}; ${r.when}`);
if (out) writeFileSync(out, JSON.stringify({ seeds, nights, presets, failed, night: a.map((r) => r.id), presetOnly: b.map((r) => r.id), neither: c.map((r) => r.id) }, null, 1));
