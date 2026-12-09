// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5226 (3): a print with no build): the NOT MET line "a print made
// from a HELD camera in a played night: UNKNOWN". The whole night through every system (startNight, night.later,
// seed 1987), by the hands' own scripted source as tests/shop.by-hands.test.ts plays it: the camera bought by the
// card's press, taken by a hand (the source's own "take"), the wrist led so that the held camera comes to a place,
// the index finger closed ONCE there (the snap by hands, src/shop/hears.ts worksHeard), the wrist led back. Read:
// where the camera was when the print was made, where the print was made, and where it lies at rest, by the
// table's own measure (footprintOf, gapBetween). No src line is changed; this file is copied into tests/, run and
// taken out.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";

const xyz = (p: readonly number[]): string => p.map((n) => n.toFixed(4)).join(" ");
const mm = (m: number): string => (m * 1000).toFixed(1);
const LEAD = 60, HOLD = 120;

const nightOf = (side: HandSide, name: string, target: ((w: World) => Vec3) | null): string => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0; let lead: { from: number; to: Vec3 | null } | null = null;
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      if (lead && n >= lead.from && n < lead.from + 2 * LEAD + HOLD) {
        const k = n - lead.from;
        const u = k < LEAD ? (k + 1) / LEAD : k < LEAD + HOLD ? 1 : 1 - (k - LEAD - HOLD + 1) / LEAD;
        const hand = inputs.hands[side]; const p = hand.wrist.p;
        if (k >= LEAD && k < LEAD + HOLD) { const h = (k - LEAD) / HOLD; hand.pinch = h >= 1 / 6 && h < 1 / 3 ? 1 : 0; }
        if (lead.to) hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const inRoom = (): Thing[] => world.things.list.filter((t) => !!t && t.where !== "away");
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) return `PRINT ${name}, the ${side} hand: the camera was not served in 2,400 ticks`;
  night.engine.step(120);
  hands.add([{ do: "take", hand: side, thing: id }]);
  let held = 0;
  for (let i = 0; i < 150; i++) { night.engine.step(1); if (world.hands[side].holds === id) held++; }
  const cam = (): Thing => world.things.list.find((t) => t.id === id)!;
  const camAt = (): Vec3 => { const p = (world.hands as unknown as { more?: Record<HandSide, { thing?: { p?: Vec3 } | null }> }).more?.[side]?.thing?.p; return (p && world.hands[side].holds === id ? [...p] : [...cam().p]) as Vec3; };
  const wristWas = [...world.hands[side].wrist.p] as Vec3; const camWas = camAt();
  const want = target ? target(world) : null;
  const to = want ? ([want[0] - (camWas[0] - wristWas[0]), want[1] - (camWas[1] - wristWas[1]), want[2] - (camWas[2] - wristWas[2])] as Vec3) : null;
  lead = { from: n, to };
  let made: { tick: number; id: string; p: Vec3; cam: Vec3; camWhere: string; holds: boolean } | null = null;
  let flash: number | null = world.shop.flashTick; let flashed: number | null = null; let heldAtFlash = false;
  const rows: string[] = []; let heldIn = 0; let last = ""; let stillFor = 0; let played = 0;
  for (let i = 0; i < 2 * LEAD + HOLD + 1200 && !(i > 2 * LEAD + HOLD && stillFor >= 60); i++) {
    night.engine.step(1); played++;
    if (i < 2 * LEAD + HOLD && world.hands[side].holds === id) heldIn++;
    if (world.shop.flashTick !== flash && flashed === null) { flashed = world.tick; heldAtFlash = world.hands[side].holds === id; flash = world.shop.flashTick; }
    const print = inRoom().find((t) => t.kind === "print" && typeof t.data?.made === "string");
    if (print && made === null) made = { tick: world.tick, id: print.id, p: [...print.p] as Vec3, cam: camAt(), camWhere: cam().where, holds: world.hands[side].holds === id };
    for (const h of world.things.happened) if (made && h.id === made.id) rows.push(`${h.what} on ${h.on} at tick ${world.tick}`);
    const now = inRoom().filter((t) => t.kind === "print").map((t) => `${t.where} ${xyz(t.p)}`).join("|");
    stillFor = made && now === last ? stillFor + 1 : 0; last = now;
  }
  const head = `PRINT ${name}, the ${side} hand: the camera ${id} held ${held} of 150 ticks at the take and ${heldIn} of ${2 * LEAD + HOLD} through the lead; the camera asked to ${want ? xyz(want) : "stay where the hand holds it"} (it was at ${xyz(camWas)}, the wrist at ${xyz(wristWas)})`;
  if (!made) return `${head}; NO PRINT WAS MADE in ${played} ticks (the flash at tick ${flashed ?? "never"}); the shop heard by hands: ${night.set.shop.heardByHands().map((x) => JSON.stringify(x)).join(" ").slice(0, 300) || "nothing"}`;
  const print = world.things.list.find((t) => t.id === made!.id)!;
  const others = inRoom().filter((t) => t.kind !== "print" && t.where === print.where);
  let least = Infinity; let leastOf = ""; const touching: string[] = [];
  for (const o of others) { const gap = gapBetween(footprintOf(print), footprintOf(o)); if (!(gap > 0)) touching.push(`${o.id} (${o.kind})`); if (gap < least) { least = gap; leastOf = `${o.id} (${o.kind})`; } }
  const glass = inRoom().find((t) => t.id === "glass.You");
  const outline = footprintOf(print); const xs = outline.map((c) => c[0]); const zs = outline.map((c) => c[1]);
  return `${head}; the flash at tick ${flashed} (the hand holding it: ${heldAtFlash}); the print ${made.id} made at tick ${made.tick} at ${xyz(made.p)} with the camera ${made.holds ? "in the hand" : made.camWhere} at ${xyz(made.cam)}; AT REST after ${played} ticks (still for ${stillFor}): ${print.where} ${xyz(print.p)}, asleep ${print.asleep}, outline x ${Math.min(...xs).toFixed(3)} to ${Math.max(...xs).toFixed(3)}, z ${Math.min(...zs).toFixed(3)} to ${Math.max(...zs).toFixed(3)}; ${glass && glass.where === print.where ? `${mm(gapBetween(footprintOf(print), footprintOf(glass)))} mm to glass.You's outline; ` : `glass.You ${glass ? glass.where : "not in the room"}; `}the nearest thing lying ${print.where} that is not a print: ${leastOf || "none"}${leastOf ? ` at ${mm(least)} mm` : ""}; its outline on: ${touching.join(", ") || "nothing"}; the table's rows for it: ${[...new Set(rows.map((r) => r.replace(/ at tick \d+$/, "")))].join(", ") || "none"}; the camera at the end ${cam().where} ${xyz(cam().p)}, in the hand ${world.hands[side].holds === id}`;
};

describe("SCRATCH PRINT, NO BAR: a print made from a held camera", () => {
  it("the camera taken by a hand, held at four places, the index finger closed once", () => {
    const places: [string, ((w: World) => Vec3) | null][] = [
      ["where the hand holds it after the take", null],
      ["over glass.You, 0.95 up", (w) => { const g = w.things.list.find((t) => t.id === "glass.You")!; return [g.p[0], 0.95, g.p[2]]; }],
      ["before the eye", () => [0, 1.12, 0.62]],
      ["over the felt at -0.10 0.30, 0.95 up", () => [-0.1, 0.95, 0.3]],
    ];
    for (const side of ["left", "right"] as HandSide[]) for (const [name, target] of places) console.log(nightOf(side, name, target));
    expect(true).toBe(true);
  }, 600_000);
});
