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
// `plays`: each start with where it sounds and what names it (source, key), the tick a later row stopped it (null:
// none did), and whether the face's own log holds the same row for that tick (wordlessOf, src/faces/wordless.ts:
// the 14 rows of that file; a laugh of src/scenes/men/laughs.ts is not in that log, so null).
const { wordlessOf, ROWS } = await import("../../faces/wordless.ts");
// The face's log names the tick his step writes, one after the tick of the sound's row (MEASURED, seed 14: 4 of 4).
const faced = new Set(wordlessOf(world).map((r) => `${r.id} ${r.tick - 1}`));
const ofFace = new Set(ROWS.map((r) => r.id));
const plays = [];
const events = world.sound.events;
for (let i = 0; i < events.length; i++) {
  const e = events[i];
  if (!/^F1\./.test(e.id) || e.action !== "play") continue;
  (got[e.id] ??= []).push(e.tick);
  // The next row of the same key: a stop is its cut, a play is another sound's start (no cut).
  const next = e.key === null ? undefined : events.slice(i + 1).find((x) => x.key === e.key && x.action !== "set");
  const stop = next && next.action === "stop" ? next.tick : null;
  plays.push({ id: e.id, tick: e.tick, source: e.source, key: e.key, kind: e.kind, silent: e.silent === true, stop, face: ofFace.has(e.id) ? faced.has(`${e.id} ${e.tick}`) : null });
}
console.log(JSON.stringify({ list, seed, preset, over: world.game.over, tick: world.tick, rows: world.sound.events.length, seconds: Math.round((Date.now() - t0) / 1000), got, plays, faceLog: wordlessOf(world).map((r) => ({ id: r.id, man: r.man, tick: r.tick, endTick: r.endTick })) }));
