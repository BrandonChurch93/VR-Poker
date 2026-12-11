// A PRINT, NOT A ROW (the lead's B6331, 3): the thing asked for, before its hold. Read-only; it judges nothing:
//   npx tsx tests/shop.asked.print.ts > /tmp/asked.txt
// (a tool stays in tests/ and no script goes into package.json: the lead's B2896). About 130 s.
// Laid from the scratch tool asked.mts (sha256 c6d8a11f429ed00e852bd00baffcd31892ec15d0a6f53fbe0ac971779bb780c1): only
// these five lines (one line there) and the imports' paths (../src/ for this machine's path) differ.
//
// The thing asked for, before its hold. My 900 starts (five orders, two hands, seeds 1987 and 1 to 89, night.later,
// bought half a second in, the take asked 2 s after the thing lies asleep; as tests/shop.reachend.print.ts begins).
// For each: the tick the thing asked for first lies over 0.01 mm from where it lay at the asking (before its hold);
// whether the table's pushWith on a copy of it names it on that tick or the tick before (as bottle29.mts reads the
// bottle); whether the game's own record of a hit is new on it on that tick (data.lastHitTick); how far it lies
// from its place at the end of the tick before its hold (or at the read's end, never held); and on the phases' hold
// tick the same distance (hold9.mts's read, the control) and the pinch point's place from the thing, flat and up,
// the pinch point set on the wrist as it stood at the end of the tick before (the reach's end).
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, ThingsSlice, Vec3, World } from "../src/core/world";
import { qSafe, toRoom } from "../src/hands/math";
import { pinchPointLocal } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { pushWith } from "../src/scenes/table/queries";
const copyOf = (t: Thing): Thing => ({ ...t, p: [...t.p] as Vec3, q: [...t.q] as Thing["q"], v: [...t.v] as Vec3, w: [...t.w] as Vec3, data: { ...t.data } });
const hz = config.clock.tickHz;
const AFTER_TICKS = Math.round(4.5 * hz);
const SERVE_TICKS = 40 * hz;
const SEEDS = [1987, ...Array.from({ length: 89 }, (_, i) => i + 1)];
const ORDERS: [string, number][] = [["bottle_rocket", 1], ["dice", 2], ["darts", 3], ["quarters", 1], ["flare", 1]];
const HANDS: HandSide[] = ["right", "left"];
const begin = (order: string, count: number, seed: number) => {
  const night = startNight({ preset: "night.later", seed });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: World): Inputs { const i = hands.at(tick, w); if (n === Math.round(hz / 2)) i.presses.push(`shop.buy:${order}`); n++; return i; } } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < SERVE_TICKS && id === null; i++) {
    night.engine.step(1);
    const got = world.things.list.filter((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (got.length >= count && got.every((x) => x.asleep)) id = got.map((x) => x.id).sort()[0]!;
  }
  if (id !== null) for (let i = 0; i < 2 * hz; i++) night.engine.step(1);
  return { night, world, hands, id };
};
const mm = (x: number): string => (x * 1000).toFixed(1);
interface Sum { starts: number; held: number; movedHeld: number; movedNever: number; byPush: number; byHit: number; byNeither: number; atHold: number[]; atPhase: number; late: number; flat: number[]; up: number[]; flatLate: number[]; upLate: number[] }
const newSum = (): Sum => ({ starts: 0, held: 0, movedHeld: 0, movedNever: 0, byPush: 0, byHit: 0, byNeither: 0, atHold: [], atPhase: 0, late: 0, flat: [], up: [], flatLate: [], upLate: [] });
const range = (a: number[]): string => (a.length ? `${mm(Math.min(...a))} to ${mm(Math.max(...a))} mm` : "none");
const sayOf = (name: string, s: Sum): string =>
  `SUM ${name}: ${s.starts} starts; held ${s.held}; the thing asked for over 1 mm from where it lay at the asking at the end of the tick before its hold in ${s.movedHeld} of ${s.held} held (${range(s.atHold)}), and at the read's end in ${s.movedNever} of ${s.starts - s.held} never held; ` +
  `on the tick it first moves, of all starts in which it moves before its hold or is never held and moves: the table's push names it (that tick or the tick before) in ${s.byPush}, the game's record of a hit is new on it and the push does not name it in ${s.byHit}, neither in ${s.byNeither}; ` +
  `THE CONTROL: over 1 mm on the phases' hold tick in ${s.atPhase} of ${s.held} held; held later than the phases' tick ${s.late}; ` +
  `the pinch point from the thing at the reach's end, held on the phases' tick: flat ${range(s.flat)}, up ${range(s.up)}; held later: flat ${range(s.flatLate)}, up ${range(s.upLate)}`;
const all = newSum();
for (const [order, count] of ORDERS) {
  for (const hand of HANDS) {
    const line = newSum();
    for (const seed of SEEDS) {
      const b = begin(order, count, seed);
      line.starts++; all.starts++;
      if (b.id === null) { console.log(`ASKED ${order} ${hand} ${seed}: NOT SERVED`); continue; }
      const id = b.id; const world = b.world;
      const th = world.things.list.find((x) => x.id === id)!;
      const at0: Vec3 = [th.p[0], th.p[1], th.p[2]];
      const far = (p: Vec3): number => Math.hypot(p[0] - at0[0], p[1] - at0[1], p[2] - at0[2]);
      b.hands.add([{ do: "take", hand, thing: id }]);
      let holdTick = -1; let holdBy = -1; let moveTick = -1; let pushTick = -1; let hitNew = false; let hitOn = "";
      let farBeforeHold = 0; let farAtPhase = NaN; let flat = NaN; let up = NaN; let ticksRead = 0;
      for (let i = 1; i <= AFTER_TICKS && holdTick < 0; i++) {
        const clay = { p: [...world.hands[hand].wrist.p] as Vec3, q: qSafe(world.hands[hand].wrist.q) };
        const pinchAt = toRoom(clay, pinchPointLocal(hand));
        const wasFar = far(th.p as Vec3); const wasPlace: Vec3 = [th.p[0], th.p[1], th.p[2]];
        const wasP = [...world.things.handWas[hand].p] as Vec3; const wasHolds = world.things.handWas[hand].holds; const thCopy = copyOf(th);
        const hitWas = th.data?.lastHitTick;
        b.night.engine.step(1);
        ticksRead = i;
        if (i === 1) {
          const phases = (b.hands.save() as { s: { phases: { ticks: number; holds?: string | null }[] } }).s.phases ?? [];
          const holder = phases.findIndex((p) => p.holds === id);
          holdBy = holder >= 0 ? phases.slice(0, holder).reduce((n, p) => n + p.ticks, 0) + 1 : -1;
        }
        if (i === holdBy) { farAtPhase = wasFar; flat = Math.hypot(pinchAt[0] - wasPlace[0], pinchAt[2] - wasPlace[2]); up = pinchAt[1] - wasPlace[1]; }
        if (world.hands[hand].holds === id) { holdTick = i; farBeforeHold = wasFar; break; }
        if (wasHolds === null && moveTick < 0) {
          const scratch = { list: [thCopy], made: {}, happened: [], handWas: world.things.handWas, waitingDeal: null } as unknown as ThingsSlice;
          if (pushWith(scratch, wasP, [...world.things.handWas[hand].p] as Vec3, null, hz).includes(id)) pushTick = i;
        }
        if (moveTick < 0 && far(th.p as Vec3) > 0.00001) {
          moveTick = i;
          hitNew = th.data?.lastHitTick !== hitWas; hitOn = hitNew ? String(th.data?.lastHitOn ?? "") : "";
        }
        farBeforeHold = far(th.p as Vec3);
      }
      const held = holdTick >= 0;
      const pushed = moveTick >= 0 && pushTick >= 0 && pushTick <= moveTick && pushTick >= moveTick - 1;
      for (const s of [line, all]) {
        if (held) {
          s.held++; if (farBeforeHold > 0.001) { s.movedHeld++; }
          s.atHold.push(farBeforeHold);
          if (farAtPhase > 0.001) s.atPhase++;
          if (holdTick !== holdBy) { s.late++; s.flatLate.push(flat); s.upLate.push(up); } else { s.flat.push(flat); s.up.push(up); }
        } else if (farBeforeHold > 0.001) s.movedNever++;
        if (moveTick >= 0) { if (pushed) s.byPush++; else if (hitNew) s.byHit++; else s.byNeither++; }
      }
      console.log(`ASKED ${order} ${hand} ${seed}: ${held ? `held on tick ${holdTick}` : `never held in ${ticksRead} ticks`}, by the phases on tick ${holdBy}; the thing asked for first moves on tick ${moveTick}; the table's push on a copy last names it, up to that tick, on tick ${pushTick}; the game's record of a hit new on it on that tick: ${moveTick >= 0 && hitNew ? `yes, on ${hitOn.startsWith("bought") ? "another bought thing" : hitOn}` : "no"}; ${held ? "at the end of the tick before its hold" : "at the read's end"} it lies ${mm(farBeforeHold)} mm from where it lay at the asking; on the phases' hold tick ${Number.isNaN(farAtPhase) ? "not read" : `${mm(farAtPhase)} mm, the pinch point ${mm(flat)} mm flat and ${mm(up)} mm up from it`}`);
    }
    console.log(sayOf(`${order} ${hand}`, line));
  }
}
console.log(sayOf("all", all));
