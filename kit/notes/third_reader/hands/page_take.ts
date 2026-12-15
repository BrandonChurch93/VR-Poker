// REPO=$PWD node_modules/.bin/tsx kit/notes/third_reader/hands/page_take.ts KIND OUT.json [right|left]
// A world take for the page (src/capture/worldtake.ts, WorldTake) of the page's own night (night.later, seed 1987) in
// which the made-up player's hand takes one thing of KIND from the table, looks at it, waits a second and puts it
// down. Written as makeWorldTake writes one: the world's parts at every tick, so the page draws these very states.
// Beside it OUT.json.shots.json: the ticks into the take at which the grip is whole, with the wrist and the thing.
// For page_still.mjs. A measure's helper: no test reads it.
import { writeFileSync } from "node:fs";
const R = process.env.REPO ?? process.cwd();
const { startNight, TAKE_SLICES } = await import(`${R}/src/capture/worldtake`);
const { config, clockNumbers } = await import(`${R}/src/core/config`);
const { scriptedHands } = await import(`${R}/src/hands/sources/scripted`);
const { tablePort } = await import(`${R}/src/hands/table-port`);
const kind = process.argv[2] ?? "matchbook";
const out = process.argv[3] ?? "/tmp/page_take.json";
const side = process.argv[4] === "left" ? "left" : "right";
const night = startNight({ preset: "night.later", seed: 1987, mode: "capture" });
const world = night.engine.world;
const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: unknown) => hands.at(tick, w) });
night.engine.step(150);
// the player's own where the things have owners (a hand takes no other man's stack): the id says whose
const onTable = world.things.list.filter((t: { kind: string; where: string }) => t.kind === kind && t.where === "table");
const thing = onTable.find((t: { id: string }) => t.id.includes(".You.")) ?? onTable[0];
if (!thing) throw new Error(`the night has no ${kind} on the table`);
const startTick = world.tick;
const slices: Record<string, [number, unknown][]> = Object.fromEntries(TAKE_SLICES.map((s: string) => [s, []]));
const last: Record<string, string> = {};
const soundCount: [number, number][] = [];
const write = (t: number) => {
  for (const s of TAKE_SLICES) {
    const text = JSON.stringify(world[s]);
    if (text !== last[s]) (last[s] = text), slices[s].push([t, JSON.parse(text)]);
  }
  const n = world.sound.events.length;
  if (!soundCount.length || soundCount[soundCount.length - 1][1] !== n) soundCount.push([t, n]);
};
write(0);
hands.add([{ do: "take", hand: side, thing: thing.id }, { do: "look", hand: side }, { do: "wait", seconds: 1 }, { do: "put", hand: side, at: [side === "right" ? 0.05 : -0.05, 0.2] }, { do: "rest", hand: side }]);
const shots: { tick: number; blend: number; wrist: unknown; thing: unknown; curl: unknown; grip: unknown }[] = [];
let t = 0;
while (!hands.idle() && t < 1500) {
  night.engine.step(1);
  t++;
  write(t);
  const h = world.hands[side];
  if (h.holds === thing.id) shots.push({ tick: t, blend: h.gripBlend, wrist: JSON.parse(JSON.stringify(h.wrist)), thing: [...thing.p], curl: [...h.curl], grip: h.grip });
}
for (let i = 0; i < 20; i++) night.engine.step(1), t++, write(t);
const take = { format: "vr-poker-world-take", version: 1, preset: night.preset, seed: night.seed, mode: "capture", startTick, ticks: t, clock: clockNumbers(config), autoplay: night.autoplay, cards: null, line: null, captions: world.ui.captionsOn, script: [], slices, sound: JSON.parse(JSON.stringify(world.sound.events)), soundCount, disturbances: [], standIns: [...night.set.standIns] };
const text = JSON.stringify(take) + "\n";
writeFileSync(out, text);
writeFileSync(out + ".shots.json", JSON.stringify({ kind, id: thing.id, side, ticks: t, shots }) + "\n");
console.log(`MEASURED ${kind} ${thing.id} ${side}: take of ${t} ticks, ${(text.length / 1e6).toFixed(1)} MB; held ${shots.length} ticks, the grip whole on ${shots.filter((s) => s.blend >= 1).length}; grip "${shots.at(-1)?.grip ?? "-"}"`);
