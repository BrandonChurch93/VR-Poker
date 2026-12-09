// SCRATCH, never committed: the tick on which each sound of the list is first asked of the loader for playing
// (loader.buffer), over one night on paper (autopilot), all files on the site and loaded before the seat (B2484 (2)).
// node _scratch_due.mjs <preset> <seed>     run from the clone
import { register } from "tsx/esm/api"; import { pathToFileURL } from "node:url"; import { readFileSync } from "node:fs"; register();
const at = (p) => pathToFileURL(process.cwd() + "/" + p).href;
const preset = process.argv[2] ?? "night.first", seed = Number(process.argv[3] ?? 1987);
const { readTheList } = await import(at("src/sound/testing/listread.ts"));
await readTheList();
const { startNight } = await import(at("src/capture/worldtake.ts"));
const { createSound } = await import(at("src/sound/index.ts"));
const { FakeAudio, fakeFile, settle } = await import(at("src/sound/testing/fake-audio.ts"));
const { config } = await import(at("src/core/config.ts"));
const { loadRank } = await import(at("src/sound/loader.ts"));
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
performance.now = () => (tick / hz) * 1000;
const audio = new FakeAudio();
const sound = createSound({ makeAudio: () => audio, fetchBytes, log: () => {} }, { shipped: true });
await sound.prepare();
const loader = sound.parts().loader;
await loader.idle();
sound.sitDown(); await settle();
const due = {};
const buffer0 = loader.buffer.bind(loader);
loader.buffer = (id, piece = 0) => { const k = `${id}#${piece}`; const d = (due[k] ??= { id, piece, first: tick, asks: 0 }); d.asks++; return buffer0(id, piece); };
const state0 = loader.fileState.bind(loader);
const asked = {};
loader.fileState = (id, piece = 0) => { const k = `${id}#${piece}`; asked[k] ??= tick; return state0(id, piece); };
const night = startNight({ preset, seed, mode: "autopilot", autoplay: true }), w = () => night.engine.world;
const live = { tick: 0, shutter: 0, next: null, frame: -1, seed, tier: "rough", diagnostic: "none", captions: true };
const LIMIT = hz * 60 * 90; const t0 = Date.now();
const one = async () => { night.engine.step(1); tick++; audio.advance(1 / hz); sound.system.draw?.(w(), { ...live, tick, frame: -1 }); await settle(20); };
while (!w().game.over && tick < LIMIT) await one();
for (let more = 0; more < hz * 12; more++) await one();
const rows = Object.values(due).map((d) => ({ ...d, kind: list.items[d.id]?.kind, rank: list.items[d.id] ? loadRank(d.id, list.items[d.id].kind).rank : null, state: asked[`${d.id}#${d.piece}`] ?? null }));
console.log(JSON.stringify({ preset, seed, hz, ticks: tick, over: w().game.over, wallSeconds: +((Date.now() - t0) / 1000).toFixed(0), rows }));
