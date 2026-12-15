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
// KIND peanut: no script takes one (a peanut is made when a hand closes its grip point in the bowl's opening:
// src/scenes/table/peanut.ts), so the wrist is steered as tests/table.peanutreach.test.ts steers it: up over its rest,
// level to the bowl, closed there, then lifted closed and kept so.
let steer: { places: number[][]; closedFrom: number; from: number } | null = null;
let n = 0;
night.setSource({
  name: "scripted", gripBlend: 1,
  at: (tick: number, w: unknown) => {
    const inputs = hands.at(tick, w);
    const k = steer ? n - steer.from : -1;
    if (steer && k >= 0) {
      const hand = inputs.hands[side];
      hand.wrist = { p: steer.places[Math.min(k, steer.places.length - 1)], q: hand.wrist.q };
      delete hand.holds;
      if (k >= steer.closedFrom) (hand.curl = [1, 1, 1, 1, 1]), (hand.pinch = 1);
    }
    n++;
    return inputs;
  },
});
night.engine.step(150);
// KIND beer_bottle: the night has none on the table (a beer is bought), so one is stood on the felt before the player
if (kind === "beer_bottle") {
  const { makeThing } = await import(`${R}/src/scenes/table/things`);
  const top = world.things.list.find((t: { kind: string }) => t.kind === "ashtray").p[1] - 0.015;
  makeThing(world.things, "beer_bottle", [side === "right" ? 0.12 : -0.12, top + 0.115, 0.3], { owner: "You", where: "table" });
  night.engine.step(60);
}
// the player's own where the things have owners (a hand takes no other man's stack): the id says whose
const onTable = world.things.list.filter((t: { kind: string; where: string }) => t.kind === kind && t.where === "table");
let thing = kind === "peanut" ? world.things.list.find((t: { kind: string }) => t.kind === "peanut_bowl") : onTable.find((t: { id: string }) => t.id.includes(".You.")) ?? onTable[0];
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
if (kind === "peanut") {
  const { gripPointOf } = await import(`${R}/src/scenes/table`);
  const wrist = world.hands[side].wrist, rest = [...wrist.p], grip = gripPointOf(wrist), home = [...thing.p];
  const to = [home[0] - (grip[0] - rest[0]), home[1] + 0.02 - (grip[1] - rest[1]), home[2] - (grip[2] - rest[2])];
  const line = (a: number[], b: number[], ticks: number) => Array.from({ length: ticks }, (_, i) => a.map((v, j) => v + ((b[j] - v) * (i + 1)) / ticks));
  const over = [rest[0], to[1], rest[2]], up = [to[0], to[1] + 0.15, to[2]];
  const inWay = [...line(rest, over, 20), ...line(over, to, Math.max(1, Math.ceil(Math.hypot(to[0] - rest[0], to[2] - rest[2]) / 0.06)))];
  steer = { places: [...inWay, ...Array.from({ length: 40 }, () => to), ...line(to, up, 30), ...Array.from({ length: 60 }, () => up)], closedFrom: inWay.length, from: n };
} else hands.add([{ do: "take", hand: side, thing: thing.id }, { do: "look", hand: side }, { do: "wait", seconds: 1 }, { do: "put", hand: side, at: [side === "right" ? 0.05 : -0.05, 0.2] }, { do: "rest", hand: side }]);
const shots: { tick: number; blend: number; wrist: unknown; thing: unknown; curl: unknown; grip: unknown }[] = [];
let t = 0;
while (steer ? t < steer.places.length : !hands.idle() && t < 1500) {
  night.engine.step(1);
  t++;
  write(t);
  const h = world.hands[side];
  if (kind === "peanut" && typeof h.holds === "string" && h.holds.startsWith("peanut.")) thing = world.things.list.find((x: { id: string }) => x.id === h.holds);
  if (h.holds === thing.id) shots.push({ tick: t, blend: h.gripBlend, wrist: JSON.parse(JSON.stringify(h.wrist)), thing: [...thing.p], curl: [...h.curl], grip: h.grip });
}
for (let i = 0; i < 20; i++) night.engine.step(1), t++, write(t);
const take = { format: "vr-poker-world-take", version: 1, preset: night.preset, seed: night.seed, mode: "capture", startTick, ticks: t, clock: clockNumbers(config), autoplay: night.autoplay, cards: null, line: null, captions: world.ui.captionsOn, script: [], slices, sound: JSON.parse(JSON.stringify(world.sound.events)), soundCount, disturbances: [], standIns: [...night.set.standIns] };
const text = JSON.stringify(take) + "\n";
writeFileSync(out, text);
writeFileSync(out + ".shots.json", JSON.stringify({ kind, id: thing.id, side, ticks: t, shots }) + "\n");
console.log(`MEASURED ${kind} ${thing.id} ${side}: take of ${t} ticks, ${(text.length / 1e6).toFixed(1)} MB; held ${shots.length} ticks, the grip whole on ${shots.filter((s) => s.blend >= 1).length}; grip "${shots.at(-1)?.grip ?? "-"}"`);
