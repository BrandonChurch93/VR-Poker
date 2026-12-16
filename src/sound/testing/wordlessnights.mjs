// WHICH WORDLESS SOUNDS OF THE MEN A WHOLE NIGHT MAKES (src/faces/wordless.ts; the lead's word of Dec 15, 2026).
// node src/sound/testing/wordlessnights.mjs <seed> [preset]: one night of the page's own systems with the list read,
// the made-up player playing on, to its end; prints the ticks on which each row of F1 was started (a play row of
// world.sound.events). No frame, no speaker: what is printed is that the row was written, not how it sounds.
import { register } from "tsx/esm/api";
register();
const { startNight } = await import("../../capture/worldtake.ts");
const { readTheList } = await import("./listread.ts");
const list = await readTheList();
const seed = Number(process.argv[2]);
const preset = process.argv[3] || "night.first";
const night = startNight({ preset, seed, mode: "capture", autoplay: true });
const world = night.engine.world;
const t0 = Date.now();
for (let i = 0; i < 400000 && !world.game.over; i += 200) night.engine.step(200);
const got = {};
for (const e of world.sound.events) if (/^F1\./.test(e.id) && e.action === "play") (got[e.id] ??= []).push(e.tick);
console.log(JSON.stringify({ list, seed, preset, over: world.game.over, tick: world.tick, rows: world.sound.events.length, seconds: Math.round((Date.now() - t0) / 1000), got }));
