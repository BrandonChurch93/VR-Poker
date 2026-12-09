// SCRATCH, never committed: over one night of seed 1987, how many lines are wanted and never played (the lead's B2384 (2)).
// The night: startNight, autopilot, the sound's list read first (the page's night). The sound beside it: a second
// createSound with the made-up audio of the tests, the real list of public/audio, and MADE BYTES of the list's own
// lengths (48 kHz, one channel, 4 bytes a sample), all on the site at once; its draw is called after every tick as
// the page's is. The loader's `want` and `buffer` are wrapped to write down what is asked. The loader's clock is the
// night's (tick / tickHz), put in place of performance.now for this process.
// node wanted.mjs <preset> <seed>     run from the clone
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; import { readFileSync } from "node:fs"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const preset = process.argv[2] ?? "night.first", seed = Number(process.argv[3] ?? 1987);
const { readTheList } = await import(at("src/sound/testing/listread.ts"));
const read = await readTheList();
const { startNight } = await import(at("src/capture/worldtake.ts"));
const { createSound } = await import(at("src/sound/index.ts"));
const { FakeAudio, fakeFile, settle } = await import(at("src/sound/testing/fake-audio.ts"));
const { config } = await import(at("src/core/config.ts"));
const { TUNING } = await import(at("src/sound/tuning.ts"));
const hz = config.clock.tickHz;
const listText = readFileSync("public/audio/manifest.json", "utf8"), list = JSON.parse(listText);
const byFile = new Map();
for (const [id, item] of Object.entries(list.items)) for (const p of item.pieces) byFile.set(p.file, { id, kind: item.kind, seconds: p.seconds });
const first = list.sets.first;
const fetchBytes = async (url) => {
  if (url.endsWith("manifest.json")) return new TextEncoder().encode(listText).buffer;
  const m = url.match(/^audio\/[^/]+\/(.+)\.[a-z0-9]+$/);
  if (!m) return null;
  if (m[1] === first.probe) return fakeFile("opus", 0.25, 1);
  const f = byFile.get(m[1]);
  return f ? fakeFile("opus", f.seconds, f.kind === "line" ? 1 : 2) : null;
};
let tick = 0;
const realNow = performance.now.bind(performance);
performance.now = () => (tick / hz) * 1000;
const audio = new FakeAudio();
const said = [];
const sound = createSound({ makeAudio: () => audio, fetchBytes, log: (t) => said.push(t) }, { shipped: true });
const start = await sound.prepare();
const loader = sound.parts().loader;
await loader.idle();
const atLoad = loader.stats();
sound.sitDown(); await settle();
const wants = [], plays = [];
const want0 = loader.want.bind(loader), buffer0 = loader.buffer.bind(loader);
loader.want = (ids) => { for (const id of ids) if (list.items[id]?.kind === "line") wants.push({ id, tick, state: loader.fileState(id) }); return want0(ids); };
loader.buffer = (id, piece = 0) => { const b = buffer0(id, piece); if (list.items[id]?.kind === "line") plays.push({ id, tick, here: !!b }); return b; };
const night = startNight({ preset, seed, mode: "autopilot", autoplay: true }), w = () => night.engine.world;
const live = { tick: 0, shutter: 0, next: null, frame: -1, seed, tier: "rough", diagnostic: "none", captions: true };
const coming = new Map(), started = new Set();
let most = 0, mostTick = 0, overTicks = 0;
const budget = TUNING.decodedLinesMb;
const LIMIT = hz * 60 * 90; const t0 = Date.now();
const one = async () => {
  night.engine.step(1); tick++;
  const world = w();
  for (const l of world.talk.coming ?? []) if (!coming.has(l)) coming.set(l, { id: l.lineId, seen: tick, startTick: l.startTick });
  for (const l of world.talk.started ?? []) started.add(l);
  audio.advance(1 / hz);
  sound.system.draw?.(world, { ...live, tick, frame: -1 });
  await settle(20);
  const mb = loader.stats().decodedLineMegabytes;
  if (mb > budget) overTicks++;
  if (mb > most) { most = mb; mostTick = tick; }
};
while (!w().game.over && tick < LIMIT) await one();
for (let more = 0; more < hz * 12; more++) await one();
// A want is answered when the line's sound is given to the player (buffer, here) at that tick or later.
const never = wants.filter((x) => !plays.some((p) => p.id === x.id && p.here && p.tick >= x.tick));
const ids = (rows) => [...new Set(rows.map((r) => r.id))];
const cut = [...coming.entries()].filter(([l]) => !started.has(l)).map(([, v]) => v);
const p = sound.stats().player;
console.log(JSON.stringify({
  preset, seed, mode: w().mode, timed: read.timed, ticks: tick, minutes: +(tick / hz / 60).toFixed(1), over: w().game.over, wallSeconds: +((Date.now() - t0) / 1000).toFixed(0),
  start: start.state, files: atLoad.files, linesInList: Object.values(list.items).filter((i) => i.kind === "line").length,
  atLoad: { loaded: atLoad.loaded, fetched: atLoad.fetched, decodedLineMegabytes: +atLoad.decodedLineMegabytes.toFixed(3) },
  budgetMb: budget, mostDecodedMb: +most.toFixed(3), mostOverMb: +Math.max(0, most - budget).toFixed(3), mostTick, ticksOverBudget: overTicks,
  wantCalls: wants.length, wantedIds: ids(wants).length, wantedStates: wants.reduce((o, x) => ((o[x.state] = (o[x.state] ?? 0) + 1), o), {}),
  linePlays: plays.length, linePlaysHere: plays.filter((x) => x.here).length, linesPlayedIds: ids(plays.filter((x) => x.here)).length,
  wantedNeverPlayedCalls: never.length, wantedNeverPlayedIds: ids(never), 
  comingSeen: coming.size, comingNeverStarted: cut.length, comingNeverStartedIds: ids(cut),
  player: p ? { started: p.started, notLoaded: p.notLoaded, late: p.late, waitingForFile: p.waitingForFile, skipped: p.skipped } : null,
  endStats: { loaded: loader.stats().loaded, fetched: loader.stats().fetched, decodedLineMegabytes: +loader.stats().decodedLineMegabytes.toFixed(3) }, said: said.slice(0, 5),
}));
