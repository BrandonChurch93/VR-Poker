// npx tsx tools/lib/gate-hands.ts [--out FILE.json]
// The every-tick hand check of each core grip, for tools/gate.mjs (kit/03-METHOD.md, The hands: "Verification
// test, at every tick and never by sampling: for each grip, a scripted reach, grab, use and put-down passes
// `hands.checks`"; kit/07-QUALITY-BAR.md, Machine checks, `npm run hands`: "Each grip in `hands.coreGrips`
// passes `hands.checks` at every tick, once the thing it holds is built").
// For each name in config.hands.coreGrips: the thing it holds is put on the hands' bench (src/hands/bench.ts),
// a scripted hand takes it, uses it (look) and puts it down, and at EVERY tick the bench's own measures are
// read against config.hands.checks, as tests/hands.grips.test.ts reads them for the generic grips. A core grip
// passes only when the hand held the thing in THAT grip: a thing held in a generic grip (config.hands.
// genericGrips) is the kit's named fallback, not its core grip, and does not pass here.
// A grip whose thing the bench cannot put (THINGS below has no kind for it) is not measured, and says so.
// Ticks are the game's own; nothing here reads a wall clock. No browser, nothing drawn.
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../../src/hands/bench";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { genericGripFor, gripFor } from "../../src/hands/grips";
import { moreOf } from "../../src/hands/system";
import { KINDS, plainRadius, type Kind } from "../../src/scenes/table/kinds";

/**
 * The thing each core grip holds, by its kind in src/scenes/table/kinds.ts. "fan": the player's dealt row, taken up as
 * a fan. null: no thing of the table carries it, so this bench cannot measure it.
 */
export const THINGS: Record<string, string | null> = {
  "card fan": "fan",
  "single card": "card",
  "banded stack": "stack",
  roll: "roll",
  "whiskey glass": "glass",
  "whiskey bottle": "whiskey_bottle",
  "beer bottle": "beer_bottle",
  "bottle opener": "bottle_opener",
  lighter: "lighter",
  peanut: "peanut",
  dice: "die",
  "car keys": "keys",
  "lamp chain": null, // hangs from the lamp: it is not a thing of the table, and no tool here pulls it
  "ranking card": "ranking_card",
  "house card": "house_card",
  cigar: "cigar",
  "cigar cutter": "cigar_cutter",
};

const checks = config.hands.checks;
const hz = config.clock.tickHz;
const SEED = 11;
const FROM: [number, number] = [0.2, 0.3];
const TO: [number, number] = [0.05, 0.2];

export interface GripResult {
  grip: string;
  kind: string | null;
  measured: boolean;
  pass: boolean;
  why: string[];
  numbers: Record<string, number | string | null>;
}


/**
 * A kind's size as the table's real port gives it to the hands (src/hands/table-port.ts, shapeOf): the radius is
 * half of its smaller side seen from above (plainRadius), and a flat thing's half height is capped at 4 mm.
 */
export const asThePortReads = (kind: Kind): { radius: number; halfHeight: number } => ({ radius: plainRadius(kind), halfHeight: kind.flat ? Math.min(kind.size[1] / 2, 0.004) : kind.size[1] / 2 });
/** Is a thing on the bench the size the table's port would give it, to the millimetre? */
export const isTablesOwn = (onBench: { radius: number; halfHeight: number }, kind: Kind): boolean => {
  const port = asThePortReads(kind);
  return Math.abs(onBench.radius - port.radius) <= 0.001 && Math.abs(onBench.halfHeight - port.halfHeight) <= 0.001;
};
export const measureGrip = (grip: string): GripResult => {
  const kind = THINGS[grip] ?? null;
  if (kind === null) return { grip, kind, measured: false, pass: false, why: [`the hands' bench has no thing for the grip "${grip}" to hold`], numbers: {} };
  const why: string[] = [];
  const numbers: GripResult["numbers"] = {};
  try {
    const bench = handsBench({ seed: SEED });
    const fan = kind === "fan";
    if (fan) bench.table.dealRow(bench.world);
    const thing = fan ? { id: "fan.You" } : bench.table.put(bench.world, kind, FROM[0], FROM[1]);
    const script: ScriptStep[] = [
      { do: "take", hand: "right", thing: thing.id },
      { do: "look", hand: "right" },
      { do: "wait", seconds: 1 },
      { do: "put", hand: "right", at: TO },
      { do: "rest", hand: "right" },
    ];
    const source = scriptedHands(config, bench.table.port, createRandom(SEED), script);
    bench.engine.setSource(source);
    // Is the thing on the bench the size the table makes it? The bench's fake table (src/hands/fake-table.ts) has its
    // own few sizes and a 20 mm stand-in for the rest; hands.checks read on a stand-in are not a measure of the thing.
    const first = bench.table.port.shape(bench.world, thing.id);
    const real = KINDS[kind];
    const sizeTrue = !fan && !!first && !!real && isTablesOwn(first, real);
    numbers.benchSize = fan ? "the bench's stand-in disc for a fan" : !first ? "none" : `${(first.radius * 2000).toFixed(0)} x ${(first.halfHeight * 2000).toFixed(1)} mm${sizeTrue ? ", the table's own" : real ? `, not the table's ${(asThePortReads(real).radius * 2000).toFixed(0)} x ${(asThePortReads(real).halfHeight * 2000).toFixed(1)} mm as its port reads it` : ", and the table has no such kind"}`;
    const seen = { deepest: -Infinity, thumb: 0, blendTicks: 0, grabbedAt: -1, hands: Infinity, head: Infinity, under: -Infinity, held: 0 };
    const grips = new Set<string>();
    let ticks = 0;
    while (!source.idle() && ticks < 3000) {
      const world = bench.tick();
      ticks++;
      const h = world.hands.right;
      if (h.holds !== null) {
        seen.held++;
        // the grip in use: the world carries the generic name only; the core grip is the `core` of the grip the hands took
        const shape = bench.table.port.shape(world, h.holds);
        const m = moreOf(world).right as { wrapped?: boolean };
        const used = shape ? (m.wrapped === true || !(gripFor("right", shape).core && gripFor("right", shape).around) ? gripFor("right", shape) : genericGripFor("right", shape)) : null;
        grips.add(used?.core ?? h.grip ?? "none");
        if (seen.grabbedAt < 0) seen.grabbedAt = world.tick;
        if (h.gripBlend < 1) seen.blendTicks = world.tick - seen.grabbedAt + 1;
        seen.deepest = Math.max(seen.deepest, skinDepth(world, "right", bench.table));
        const t = thumbFromSeat(world, "right", bench.table);
        if (t !== null) seen.thumb = Math.max(seen.thumb, t);
      }
      const c = clearances(world);
      seen.hands = Math.min(seen.hands, c.hands);
      seen.head = Math.min(seen.head, c.head);
      seen.under = Math.max(seen.under, underFelt(world, bench.table));
    }
    for (let i = 0; i < 30; i++) bench.tick();
    const lagAfter = moreOf(bench.world).right.lag;
    // a fan is put down as its cards: the first of them stands for where it came to rest
    const t = bench.world.things.list.find((x) => x.id === thing.id) ?? (fan ? bench.world.things.list.find((x) => x.kind === "card" && x.where === "table") : undefined);
    const restMm = t && !fan ? Math.hypot(t.p[0] - TO[0], t.p[2] - TO[1]) * 1000 : null;
    Object.assign(numbers, {
      ticks,
      ticksHeld: seen.held,
      heldIn: [...grips].join(", ") || "never held",
      deepestMm: seen.held ? +(seen.deepest * 1000).toFixed(2) : null,
      thumbFromSeatMm: +(seen.thumb * 1000).toFixed(2),
      blendTicks: seen.blendTicks,
      restFromAimMm: restMm === null ? null : +restMm.toFixed(2),
      underFeltMm: +(seen.under * 1000).toFixed(3),
      handsClearMm: +(seen.hands * 1000).toFixed(1),
      headClearMm: +(seen.head * 1000).toFixed(1),
      lagAfterMm: +(lagAfter * 1000).toFixed(2),
    });
    if (!source.idle()) why.push(`the script did not end in ${ticks} ticks`);
    if (source.skipped.length) why.push(`the scripted hand skipped ${source.skipped.length} of its steps`);
    if (seen.held <= 30) why.push(`held for ${seen.held} ticks only`);
    const notCore = seen.held > 0 && !(grips.size === 1 && grips.has(grip));
    if (notCore) why.push(`held in the grip "${[...grips].join('", "')}", not in its core grip "${grip}"${[...grips].every((g) => (config.hands.genericGrips as readonly string[]).includes(g)) ? " (a generic grip: the named fallback, an open item)" : ""}`);
    if (seen.held && seen.deepest * 1000 > checks.skinDeepMm) why.push(`a finger ${(seen.deepest * 1000).toFixed(1)} mm deep in the thing (hands.checks.skinDeepMm ${checks.skinDeepMm})`);
    if (seen.thumb * 1000 > checks.thumbSeatMm) why.push(`the thumb ${(seen.thumb * 1000).toFixed(1)} mm from its seat (hands.checks.thumbSeatMm ${checks.thumbSeatMm})`);
    if (seen.blendTicks > Math.round(checks.blendInSeconds * hz)) why.push(`the grip came in over ${seen.blendTicks} ticks (hands.checks.blendInSeconds ${checks.blendInSeconds} is ${Math.round(checks.blendInSeconds * hz)} ticks)`);
    if (!t || t.heldBy !== null || t.where !== "table") why.push("the thing was not put down on the table");
    else if (restMm !== null && restMm > checks.returnToleranceMm) why.push(`put down ${restMm.toFixed(1)} mm from where the grip says (hands.checks.returnToleranceMm ${checks.returnToleranceMm})`);
    if (seen.under * 1000 > 0.001) why.push(`the hand ${(seen.under * 1000).toFixed(2)} mm inside the table`);
    if (!(seen.hands > 0)) why.push("the two hands were inside each other");
    if (!(seen.head > 0)) why.push("a hand was inside the head");
    if (lagAfter * 1000 > checks.returnToleranceMm) why.push(`the clay hand ${(lagAfter * 1000).toFixed(1)} mm off the real one after the put-down`);
  } catch (e) {
    why.push(`the bench threw: ${(e as Error).message.split("\n")[0]}`);
  }
  // The core grip was the one in use, but the bench held a stand-in of the thing: the numbers are not the thing's.
  const numbersOf = numbers as { benchSize?: string };
  const standInSize = typeof numbersOf.benchSize === "string" && !/the table's own$/.test(numbersOf.benchSize);
  const coreUsed = !why.some((w) => /not in its core grip/.test(w));
  if (coreUsed && standInSize && !why.some((w) => /threw|did not end|skipped|held for/.test(w))) {
    return { grip, kind, measured: false, pass: false, why: [`its core grip is the one the hand takes, but the hands' bench holds ${numbersOf.benchSize}, so hands.checks are not measured on the thing itself${why.length ? ` (on the stand-in: ${why.join("; ")})` : ""}`], numbers };
  }
  return { grip, kind, measured: true, pass: why.length === 0, why, numbers };
};

const main = () => {
  const i = process.argv.indexOf("--out");
  const out = i > 0 ? resolve(process.argv[i + 1]) : null;
  const grips = (config.hands.coreGrips as readonly string[]).map(measureGrip);
  for (const g of grips) console.log(`${!g.measured ? "NOT MEASURED" : g.pass ? "PASS" : "FAIL"}  ${g.grip}: ${g.why.join("; ") || JSON.stringify(g.numbers)}`);
  const record = { what: "gate-hands", seed: SEED, tickHz: hz, checks: { skinDeepMm: checks.skinDeepMm, thumbSeatMm: checks.thumbSeatMm, blendInSeconds: checks.blendInSeconds, returnToleranceMm: checks.returnToleranceMm }, grips };
  if (out) {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(record, null, 1) + "\n");
  }
  process.exit(grips.every((g) => g.pass) ? 0 : 1);
};
if (process.argv[1] && /gate-hands\.ts$/.test(process.argv[1])) main();
