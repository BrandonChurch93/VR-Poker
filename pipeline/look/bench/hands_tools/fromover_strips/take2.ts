// The hands builder: a world take of one scripted take of a bought thing, from the asking for 150 ticks.
//   npx tsx /tmp/wp/fo3/take2.ts <order> <count> <left|right> <out.take.json>   (seed 1987, night.later)
import { writeFileSync } from "node:fs";
import { TAKE_SLICES, startNight, worldTakeText, type WorldTake } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import { clockNumbers, config } from "/home/user/workspace/VR-Poker/src/core/config";
import type { HandSide, Inputs, InputSource, World } from "/home/user/workspace/VR-Poker/src/core/world";
import { scriptedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/scripted";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";
const hz = config.clock.tickHz;
const order = process.argv[2]!; const count = Number(process.argv[3]); const hand = process.argv[4] as HandSide;
const TICKS = 150;
const night = startNight({ preset: "night.later", seed: 1987, mode: "capture" });
const world: World = night.engine.world;
const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
let n = 0;
night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push("shop.buy:" + order); n++; return i; } } as unknown as InputSource);
const before = new Set(world.things.list.map((t) => t.id));
let id: string | null = null;
for (let i = 0; i < 40 * hz && id === null; i++) {
  night.engine.step(1);
  const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
  if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
}
if (id === null) throw new Error("not served");
for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
const th = world.things.list.find((x) => x.id === id)!;
const at0 = [th.p[0], th.p[1], th.p[2]];
const slices = Object.fromEntries(TAKE_SLICES.map((s) => [s, [] as [number, unknown][]])) as WorldTake["slices"];
const last: Record<string, string> = {};
const soundCount: [number, number][] = [];
const write = (t: number): void => {
  for (const s of TAKE_SLICES) { const text = JSON.stringify(world[s]); if (text !== last[s]) { last[s] = text; slices[s].push([t, JSON.parse(text)]); } }
  const c = world.sound.events.length;
  if (!soundCount.length || soundCount[soundCount.length - 1]![1] !== c) soundCount.push([t, c]);
};
const startTick = world.tick;
write(0);
hands.add([{ do: "take", hand, thing: id }]);
let hold = -1; let far = 0; let way = "?";
for (let t = 1; t <= TICKS; t++) {
  night.engine.step(1);
  if (t === 1) { const ph = (hands.save() as { s: { phases: { holds?: string | null }[] } }).s.phases ?? []; const k = ph.findIndex((p) => p.holds === id); way = k === 4 ? "from over" : k === 3 ? "level" : `phases ${k}`; }
  if (hold < 0 && world.hands[hand].holds === id) hold = t;
  if (hold < 0) far = Math.max(far, Math.hypot(th.p[0] - at0[0]!, th.p[1] - at0[1]!, th.p[2] - at0[2]!));
  write(t);
}
const take: WorldTake = {
  format: "vr-poker-world-take", version: 1, preset: night.preset, seed: night.seed, mode: "capture", startTick, ticks: TICKS, clock: clockNumbers(config),
  autoplay: night.autoplay, cards: null, line: null, captions: world.ui.captionsOn, script: [], slices,
  sound: JSON.parse(JSON.stringify(world.sound.events)), soundCount, disturbances: [], standIns: [...night.set.standIns],
};
writeFileSync(process.argv[5]!, worldTakeText(take));
console.log(`TAKE ${id} at (${at0.map((v) => v.toFixed(3)).join(", ")}), hand ${hand}, seed 1987: way ${way}; held on tick ${hold}; the asked thing before the hold ${(far * 1000).toFixed(2)} mm; start tick ${startTick}; ${TICKS} ticks`);
