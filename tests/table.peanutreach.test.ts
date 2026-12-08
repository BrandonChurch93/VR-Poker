// A HAND REACHES LEVEL INTO THE BOWL OF PEANUTS (the lead's B3818 (2), Dec 8, 2026: "a hand led level from its
// rest into the bowl pushes the bowl off the side table and no peanut is made. That is how a player reaches
// for a peanut. Row red first, own commit: a hand of the hands' unit led level from rest into the bowl's
// opening, at 60 mm a tick and at the fastest hand speed your night rows use: the bowl ends on the side table
// within 20 mm of its place and peanut.0 is made").
//
// A night of the page's own systems (startNight, night.later, seed 1987), its hands the hands' unit's scripted
// source at rest, the right wrist steered by this file as a source's wrist is. The hand is open on the way, its
// fingers and its pinch closed for 40 ticks at the bowl, open on the way back. Three ways in:
//   - level, 60 mm a tick: the wrist goes straight up over its rest to the height that brings its grip point
//     20 mm over the bowl's middle (20 ticks, no step sideways), then level to the bowl at 60 mm a tick;
//   - level, 160 mm a tick: the same at the fastest hand speed the table's night rows use (the carries in a
//     night of tests/table.throwman.test.ts: 20, 40, 80 and 160 mm a tick);
//   - straight from its rest in 50 ticks: the way of the print that found it (tools/table-scratch/shop-three).
// The mend is the bowl's seat (things.ts, BOWL_SEAT); the second describe holds the seat's own rows: in its seat
// or not by 5 mm, and the cigar box sent sliding into the seated bowl.
// MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Inputs, type InputSource, type Thing, type Vec3, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BOWL_SEAT, HAND, gripPointOf, inItsSeat, radiusOf, system, wake } from "../src/scenes/table";
import { peanutsOf } from "../src/scenes/table/peanut";

/** The bowl ends this near its place, metres (the lead's B3818 (2)). */
const BOWL_STAYS_M = 0.02;
/** The grip point comes this far over the bowl's middle, metres. */
const OVER_MIDDLE_M = 0.02;
const CLOSED_TICKS = 40;
const far = (a: readonly number[], b: readonly number[]) => Math.sqrt((a[0]! - b[0]!) ** 2 + (a[1]! - b[1]!) ** 2 + (a[2]! - b[2]!) ** 2);
const f3 = (v: readonly number[]) => `(${v.map((x) => x.toFixed(3)).join(", ")})`;

type Way = { name: string; levelMmATick: number | null };
const WAYS: readonly Way[] = [
  { name: "level, 60 mm a tick", levelMmATick: 60 },
  { name: "level, 160 mm a tick", levelMmATick: 160 },
  { name: "straight from its rest in 50 ticks", levelMmATick: null },
];

const reach = (way: Way) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  /** The wrist's places, one a tick from the tick the reach begins, and the ticks on which the hand is closed. */
  let places: Vec3[] = [];
  let closedFrom = -1;
  let n = 0;
  let from = -1;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      const k = n - from;
      if (from >= 0 && k >= 0 && k < places.length) {
        const hand = inputs.hands.right;
        hand.wrist = { p: places[k]!, q: hand.wrist.q };
        // The scripted source at rest says `holds: null` ("the source says the hand holds nothing", core/world.ts,
        // HandInput.holds), and the hands' system then gives no hold. A steered hand says nothing of what it
        // holds: what its closing takes is the hands' (the hands' builder's find, Dec 8, 2026, 10:42 AM MT).
        delete hand.holds;
        if (k >= closedFrom && k < closedFrom + CLOSED_TICKS) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
  const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
  const wrist = world.hands.right.wrist;
  const rest: Vec3 = [wrist.p[0], wrist.p[1], wrist.p[2]];
  const grip = gripPointOf(wrist);
  const to: Vec3 = [home[0] - (grip[0] - rest[0]), home[1] + OVER_MIDDLE_M - (grip[1] - rest[1]), home[2] - (grip[2] - rest[2])];
  const line = (a: Vec3, b: Vec3, ticks: number): Vec3[] => Array.from({ length: ticks }, (_, i) => [a[0] + ((b[0] - a[0]) * (i + 1)) / ticks, a[1] + ((b[1] - a[1]) * (i + 1)) / ticks, a[2] + ((b[2] - a[2]) * (i + 1)) / ticks] as Vec3);
  let inWay: Vec3[];
  if (way.levelMmATick === null) inWay = line(rest, to, 50);
  else {
    const over: Vec3 = [rest[0], to[1], rest[2]];
    const flat = Math.sqrt((to[0] - rest[0]) ** 2 + (to[2] - rest[2]) ** 2);
    inWay = [...line(rest, over, 20), ...line(over, to, Math.max(1, Math.ceil(flat / (way.levelMmATick / 1000))))];
  }
  const stay: Vec3[] = Array.from({ length: CLOSED_TICKS }, () => [to[0], to[1], to[2]] as Vec3);
  const back = [...inWay].reverse().slice(1);
  back.push([rest[0], rest[1], rest[2]]);
  places = [...inWay, ...stay, ...back];
  closedFrom = inWay.length;
  from = n;
  let bowlAtClosing: Vec3 = [0, 0, 0];
  let gripAtClosing: Vec3 = [0, 0, 0];
  let farthest = 0;
  let heldAfter: string | null = null;
  /** The fastest hit row that names the bowl (a thing pushed into it by the hand), metres a second; 0 with none. */
  let fastestHit = 0;
  for (let k = 0; k < places.length + 120; k++) {
    night.engine.step(1);
    farthest = Math.max(farthest, far(bowl.p, home));
    if (k === closedFrom) {
      bowlAtClosing = [bowl.p[0], bowl.p[1], bowl.p[2]];
      gripAtClosing = gripPointOf(world.hands.right.wrist);
    }
    if (k === closedFrom + 2) heldAfter = world.hands.right.holds;
    for (const h of world.things.happened) if (h.what === "hit" && (h.id === bowl.id || h.on === bowl.id)) fastestHit = Math.max(fastestHit, h.speed ?? 0);
  }
  const made = peanutsOf(world.things).map((t) => t.id);
  return { home, rest, to, ticksIn: inWay.length, bowlAtClosing, gripAtClosing, farthest, end: [bowl.p[0], bowl.p[1], bowl.p[2]] as Vec3, where: bowl.where, off: far(bowl.p, home), made, madeCount: world.things.made.peanut ?? 0, heldAfter, fastestHit };
};

describe("a hand reaches level into the bowl of peanuts (B3818, 2)", () => {
  it(`the right hand of the hands' unit led from its rest into the bowl's opening, level at 60 and at 160 mm a tick and straight in 50 ticks, and closed there: the bowl ends on the side table within ${BOWL_STAYS_M * 1000} mm of its place, peanut.0 is made and it is in that hand two ticks after`, () => {
    const got = WAYS.map((way) => ({ way, g: reach(way) }));
    console.log(
      `MEASURED a night of the page's own systems (night.later, seed 1987), the right hand at the hands' unit's rest ${f3(got[0]!.g.rest)}, the bowl at ${f3(got[0]!.g.home)}; the wrist steered so the grip point comes ${OVER_MIDDLE_M * 1000} mm over the bowl's middle, the hand closed ${CLOSED_TICKS} ticks there, opened and led back; 120 ticks more:\n` +
        got.map(({ way, g }) => `${way.name}: ${g.ticksIn} ticks in; on the tick the hand closes the grip point is at ${f3(g.gripAtClosing)} and the bowl at ${f3(g.bowlAtClosing)}; the bowl's farthest from its place ${(g.farthest * 1000).toFixed(0)} mm; it ends ${(g.off * 1000).toFixed(1)} mm from its place at ${f3(g.end)} where "${g.where}"; peanuts made ${g.madeCount}, in the room ${g.made.join(", ") || "none"}; two ticks after the closing the right hand holds ${String(g.heldAfter)}; the fastest hit row that names the bowl ${g.fastestHit > 0 ? `${g.fastestHit.toFixed(2)} m/s` : "none"}`).join("\n") +
        "\nHeadset: UNKNOWN.",
    );
    for (const { way, g } of got) {
      expect(g.where, `${way.name}: where the bowl ends`).toBe("table");
      expect(g.off, `${way.name}: the bowl ends this far from its place`).toBeLessThanOrEqual(BOWL_STAYS_M);
      expect(g.made, `${way.name}: the peanuts in the room`).toContain("peanut.0");
      expect(g.heldAfter, `${way.name}: what the right hand holds two ticks after the closing`).toBe("peanut.0");
    }
  }, 60000);
});

// A HARD THROW (the lead's B3861 (1), Dec 8, 2026: "a row red first for a thing thrown hard at the seated bowl
// (say what the bar is from the night's own throws; a bowl that stands like a wall under a hard throw is not
// taken)"). The night's own throw is the hands' unit's: the script's take and toss toward the bowl, either
// hand. MEASURED on b4036210 (no seat), night.later, seed 1987: the ashtray (0.45 kg) meets the bowl at
// 1.16 m/s and the bowl goes 89.8 mm; the lighter (0.06 kg) at 0.93 m/s and it goes 2.8 mm; a die (0.005 kg)
// at 1.09 m/s and it goes 0.1 mm; the glass and the keys are set down, not thrown; the whiskey bottle does not
// reach it. The bar is the ashtray's: the bowl goes no less than THROWN_MOVES_M, under what it went with no seat.
// The seat holds under BOWL_SEAT.holdsUnder, 0.6 m/s (the lead's B3871 (1) b: "write in the row's heading where
// its two ends come from"). Both ends are meetings MEASURED in a night (night.later, seed 1987) by the hit
// row's own speed, the speed the two close at (things.ts, pushApart). Under it, 0.54 m/s: the cigar box pushed
// into the seated bowl by the hand led straight from its rest (the reach row's print, "the fastest hit row
// that names the bowl"). Over it, 0.93 m/s: the slowest of the hands' unit's tosses that meet the bowl, the
// lighter's (tools/table-scratch/bowl-seat/print-no-seat.txt: "hit lighter on peanut_bowl 0.93"). The 0.37 m/s
// of the mail of 10:38 AM MT and of 1075a32f's message is another number, the most that cigar box GAVE the bowl with no seat;
// it is not the speed of a meeting, and the room under 0.6 is 0.06 m/s, not 0.23.
const THROWN_MOVES_M = 0.08;
const thrownAt = (id: string, side: "left" | "right") => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
  const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
  (hands as unknown as { add(steps: unknown[]): void }).add([{ do: "take", hand: side, thing: id }, { do: "toss", hand: side, toward: [bowl.p[0], bowl.p[2]] }, { do: "rest", hand: side }]);
  let held = 0;
  let hit = -1;
  for (let i = 0; i < 420; i++) {
    night.engine.step(1);
    if (world.hands[side].holds === id) held++;
    for (const h of world.things.happened) if (h.what === "hit" && h.id === id && h.on === bowl.id && hit < 0) hit = h.speed ?? 0;
  }
  return { id, side, held, hit, moved: Math.sqrt((bowl.p[0] - home[0]) ** 2 + (bowl.p[2] - home[2]) ** 2), where: bowl.where };
};

describe("a thing thrown hard at the seated bowl (B3861, 1)", () => {
  it(`the ashtray taken by the hands' unit and tossed at the bowl in its seat, by the right hand and by the left: a hit row names the two and the bowl goes no less than ${THROWN_MOVES_M * 1000} mm and ends on the side table; the lighter and a die tossed the same way are printed, no bar`, () => {
    const got = (["right", "left"] as const).map((side) => thrownAt("ashtray", side));
    const light = [thrownAt("lighter", "right"), thrownAt("dice.0", "right")];
    console.log(`MEASURED a night of the page's own systems (night.later, seed 1987), the script's take and toss toward the bowl: ${[...got, ...light].map((g) => `${g.id} by the ${g.side} hand: held ${g.held} ticks, meets the bowl at ${g.hit < 0 ? "no hit row" : `${g.hit.toFixed(2)} m/s`}, the bowl ends ${(g.moved * 1000).toFixed(1)} mm from its place where "${g.where}"`).join("; ")}. Headset: UNKNOWN.`);
    for (const g of got) {
      expect(g.hit, `the ${g.side} hand: the speed of the hit row, ashtray on peanut_bowl`).toBeGreaterThan(1);
      expect(g.moved, `the ${g.side} hand: the bowl goes this far`).toBeGreaterThanOrEqual(THROWN_MOVES_M);
      expect(g.where, `the ${g.side} hand: where the bowl ends`).toBe("table");
    }
  }, 60000);
});

// THE SEAT (things.ts, BOWL_SEAT): the rows of the bowl in its seat and out of it. The table's own step in
// Node, no hands unit stepped; the hand and the things are set as a test sets them.
const clock = clockNumbers();
const table = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  system.init(world, ctx);
  let tick = 0;
  const rows: World["things"]["happened"] = [];
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      system.step(world, stillInputs(tick, config), tick, ctx);
      rows.push(...world.things.happened);
    }
  };
  const by = (kind: string): Thing => {
    const t = world.things.list.find((x) => x.kind === kind);
    if (!t) throw new Error(`no ${kind}`);
    return t;
  };
  /** The open right hand's grip point is put at `at`. */
  const handAt = (at: Vec3): void => {
    const o = HAND.gripOffset;
    world.hands.right.wrist = { p: [at[0] - o[0], at[1] - o[1], at[2] - o[2]], q: [0, 0, 0, 1] };
  };
  /** The open right hand led level along +x to 20 mm over the bowl's middle from 0.3 m short of it, 60 mm a tick, held there 10 ticks, lifted away. */
  const reachLevel = (bowl: Thing): void => {
    const to: Vec3 = [bowl.p[0], bowl.p[1] + OVER_MIDDLE_M, bowl.p[2]];
    handAt([to[0] - 0.3, to[1] + 0.3, to[2]]);
    step(2);
    handAt([to[0] - 0.3, to[1], to[2]]);
    step(2);
    for (let i = 1; i <= 5; i++) {
      handAt([to[0] - 0.3 + 0.06 * i, to[1], to[2]]);
      step(1);
    }
    step(10);
    handAt([to[0], to[1] + 0.3, to[2]]);
    step(60);
  };
  /**
   * The right hand takes the bowl where it stands, carries it 0.2 m up and 0.2 m west in 20 ticks, brings it
   * back in 20 to `off` west of its place and 50 mm over where it stood, lets it go and is lifted away; 180
   * ticks more.
   */
  const takeAndPutBack = (bowl: Thing, off: number): void => {
    const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
    const line = (a: Vec3, b: Vec3, ticks: number): void => {
      for (let i = 1; i <= ticks; i++) {
        handAt([a[0] + ((b[0] - a[0]) * i) / ticks, a[1] + ((b[1] - a[1]) * i) / ticks, a[2] + ((b[2] - a[2]) * i) / ticks]);
        step(1);
      }
    };
    const away: Vec3 = [home[0] - 0.2, home[1] + 0.2, home[2]];
    const over: Vec3 = [home[0] - off, home[1] + 0.05, home[2]];
    handAt(home);
    step(2);
    world.hands.right.holds = bowl.id;
    step(2);
    line(home, away, 20);
    step(10);
    line(away, over, 20);
    step(5);
    world.hands.right.holds = null;
    step(1);
    handAt([over[0], over[1] + 0.3, over[2]]);
    step(180);
  };
  return { world, rows, step, by, reachLevel, takeAndPutBack };
};
// PUT BACK BY HAND. The seat takes the bowl from BOWL_SEAT.takesM, 40 mm, at BOWL_SEAT.slideSpeed, 0.15 m/s:
// both are the table's builder's numbers and come from no picture (the lead's B3871 (1) d); the lead looks at
// a strip of the slide and may narrow the 40 mm; the 10 mm of the row stays either way.
/** Put back by hand this far from its place it comes into its seat, metres; and the ticks it is given (the row's own step count after the let-go). */
const PUT_BACK_M = 0.03;
const PUT_BACK_TICKS = 181;
const flat = (a: readonly number[], b: readonly number[]) => Math.sqrt((a[0]! - b[0]!) ** 2 + (a[2]! - b[2]!) ** 2);

describe("the bowl's seat on the side table (B3818, 2)", () => {
  it(`in its seat or not: the bowl set ${BOWL_SEAT.nearM * 1000 - 2} mm from its place takes no push from a hand led level into it; set ${BOWL_SEAT.takesM * 1000 + 10} mm and 80 mm from its place (farther than the seat takes it from, ${BOWL_SEAT.takesM * 1000} mm) it is pushed more than ${BOWL_STAYS_M * 1000} mm, as any thing`, () => {
    const got = [BOWL_SEAT.nearM - 0.002, BOWL_SEAT.takesM + 0.01, 0.08].map((off) => {
      const n = table();
      n.step(5);
      const bowl = n.by("peanut_bowl");
      // West of its place: the hand comes from the west and the bowl has the side table's width to go.
      bowl.p = [bowl.p[0] - off, bowl.p[1], bowl.p[2]];
      wake(bowl);
      n.step(40);
      const set: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
      const seated = inItsSeat(bowl);
      n.reachLevel(bowl);
      return { off, seated, moved: flat(bowl.p, set), where: bowl.where };
    });
    console.log(`MEASURED the table's own step, the open right hand led level along +x at 60 mm a tick to ${OVER_MIDDLE_M * 1000} mm over the bowl's middle, the bowl set west of its place by: ${got.map((g) => `${(g.off * 1000).toFixed(0)} mm: in its seat ${String(g.seated)}, moved ${(g.moved * 1000).toFixed(1)} mm, ends where "${g.where}"`).join("; ")}. Headset: UNKNOWN.`);
    expect(got[0]!.seated, "3 mm from its place: in its seat").toBe(true);
    expect(got[0]!.moved, "3 mm from its place: moved by the hand").toBeLessThanOrEqual(0.0005);
    for (const g of got.slice(1)) {
      expect(g.seated, `${(g.off * 1000).toFixed(0)} mm from its place: in its seat`).toBe(false);
      expect(g.moved, `${(g.off * 1000).toFixed(0)} mm from its place: moved by the hand`).toBeGreaterThan(BOWL_STAYS_M);
    }
  });

  it(`put back by hand (the lead's B3861 (1)): the bowl taken out of its seat by the right hand, carried off and let go 0, 10 and ${PUT_BACK_M * 1000} mm from its place is in its seat ${PUT_BACK_TICKS} ticks after, no farther than ${BOWL_SEAT.nearM * 1000} mm from its place, and a hand led level into it then does not move it; let go 60 mm from its place it stays where it was put, in no seat`, () => {
    const got = [0, 0.01, PUT_BACK_M, 0.06].map((off) => {
      const n = table();
      n.step(5);
      const bowl = n.by("peanut_bowl");
      const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
      n.takeAndPutBack(bowl, off);
      const after = flat(bowl.p, home);
      const seated = inItsSeat(bowl);
      const at: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
      n.reachLevel(bowl);
      return { off, after, seated, where: bowl.where, moved: flat(bowl.p, at) };
    });
    console.log(`MEASURED the table's own step, the hand set as a test sets it: the bowl taken, carried 0.2 m up and west, brought back and let go 50 mm over the side table, west of its place by: ${got.map((g) => `${(g.off * 1000).toFixed(0)} mm: ${PUT_BACK_TICKS} ticks after it is ${(g.after * 1000).toFixed(1)} mm from its place, in its seat ${String(g.seated)}; then a hand led level into it at 60 mm a tick moves it ${(g.moved * 1000).toFixed(1)} mm, where "${g.where}"`).join("; ")}. Headset: UNKNOWN.`);
    for (const g of got.slice(0, 3)) {
      expect(g.seated, `let go ${(g.off * 1000).toFixed(0)} mm from its place: in its seat`).toBe(true);
      expect(g.after, `let go ${(g.off * 1000).toFixed(0)} mm from its place: this far from its place after`).toBeLessThanOrEqual(BOWL_SEAT.nearM);
      expect(g.moved, `let go ${(g.off * 1000).toFixed(0)} mm from its place: moved by the hand led level into it`).toBeLessThanOrEqual(0.0005);
    }
    expect(got[3]!.seated, "let go 60 mm from its place: in its seat").toBe(false);
    expect(got[3]!.after, "let go 60 mm from its place: this far from its place after").toBeGreaterThan(0.059);
  });

  it(`the cigar box sent sliding into the seated bowl: at 0.3 and 0.5 m/s (no faster than ${BOWL_SEAT.holdsUnder}) the bowl does not move and the box ends no nearer the bowl than their radii's sum less 1 mm; at 1.5 and 3 m/s (a hard shove; the lead's B3861 (1): no wall) the bowl is knocked more than ${BOWL_STAYS_M * 1000} mm out of its seat; a hit row names the two at 0.5 m/s and over`, () => {
    const got = [0.3, 0.5, 1.5, 3].map((speed) => {
      const n = table();
      n.step(5);
      const bowl = n.by("peanut_bowl");
      const box = n.by("cigar_box");
      const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
      const sum = radiusOf(bowl) + radiusOf(box);
      box.p = [bowl.p[0] - sum - 0.005, box.p[1], bowl.p[2]];
      box.v = [speed, 0, 0];
      wake(box);
      let least = Infinity;
      let farthest = 0;
      for (let i = 0; i < 120; i++) {
        n.step(1);
        least = Math.min(least, flat(box.p, bowl.p));
        farthest = Math.max(farthest, flat(bowl.p, home));
      }
      const hit = n.rows.filter((r) => r.what === "hit" && ((r.id === "cigar_box" && r.on === "peanut_bowl") || (r.id === "peanut_bowl" && r.on === "cigar_box"))).length;
      return { speed, sum, least, farthest, hit, end: flat(box.p, bowl.p), seated: inItsSeat(bowl), where: bowl.where };
    });
    console.log(`MEASURED the table's own step, the cigar box set 5 mm short of touching the bowl and sent at it along +x (the radii's sum ${(got[0]!.sum * 1000).toFixed(0)} mm): ${got.map((g) => `${g.speed} m/s: the bowl's farthest from its place ${(g.farthest * 1000).toFixed(2)} mm, in its seat after ${String(g.seated)}, where "${g.where}"; the box's middle nearest the bowl's ${(g.least * 1000).toFixed(1)} mm, it ends ${(g.end * 1000).toFixed(0)} mm from the bowl; hit rows of the two ${g.hit}`).join("; ")}. Headset: UNKNOWN.`);
    for (const g of got) {
      if (g.speed <= BOWL_SEAT.holdsUnder) {
        expect(g.farthest, `${g.speed} m/s: the bowl's farthest from its place`).toBeLessThanOrEqual(0.0005);
        expect(g.seated, `${g.speed} m/s: the bowl is in its seat after`).toBe(true);
        expect(g.end, `${g.speed} m/s: the box ends this far from the bowl`).toBeGreaterThanOrEqual(g.sum - 0.001);
      } else {
        expect(g.farthest, `${g.speed} m/s: the bowl's farthest from its place`).toBeGreaterThan(BOWL_STAYS_M);
        expect(g.seated, `${g.speed} m/s: the bowl is in its seat after`).toBe(false);
      }
      if (g.speed >= 0.5) expect(g.hit, `${g.speed} m/s: hit rows naming the two`).toBeGreaterThanOrEqual(1);
    }
  });
});

// PUT BACK BY THE PLAYER'S HAND (the lead's B3871 (1): "one row with the hands' unit's own put, not the script's:
// the bowl taken and put back by the player's hand ends in its seat; red or green as it reads"). A night of the
// page's own systems, the hands' unit stepped, its source the scripted hands at rest with the right wrist
// steered by this file. The hand comes down on the bowl from above, closes and names the bowl (a source that
// names what it takes: unnamed, a closing in the standing bowl's opening is a peanut, the hands' bowl rule),
// lifts it 0.2 m up and 0.2 m west, brings it back until the BOWL is `off` west of its place and 50 mm over
// where it stood (the wrist is steered by where the bowl is), opens and names nothing: what the open hand
// does with the bowl is the hands' unit's own put. The hand is lifted away; 180 ticks more.
// With `levelMmATick` (the lead's B3937 (4)) the open hand is not lifted: from the tick it opens it is led level
// west, so many mm a tick, 0.4 m in all, and the night is stepped `after` ticks from the opening.
// With `runUpTicks` the closed hand already goes level west at that speed for so many ticks before it opens (the
// bowl is brought back that much farther east first, so that it is still `off` from its place when the hand opens).
const putBackByHand = (off: number, levelMmATick: number | null = null, after = 181, runUpTicks = 0) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  type Leg = { ticks: number; closed: boolean; to?: Vec3; bowlTo?: Vec3; westM?: number };
  let legs: Leg[] = [];
  let bowlId = "";
  let n = 0;
  let from = -1;
  let wrist: Vec3 = [0, 0, 0];
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      let k = n - from;
      n++;
      if (from < 0 || k < 0) return inputs;
      const hand = inputs.hands.right;
      let leg: Leg | null = null;
      for (const l of legs) {
        if (k < l.ticks) { leg = l; break; }
        k -= l.ticks;
      }
      if (!leg) {
        hand.wrist = { p: wrist, q: hand.wrist.q };
        delete hand.holds;
        return inputs;
      }
      const left = leg.ticks - k;
      if (leg.to) wrist = [wrist[0] + (leg.to[0] - wrist[0]) / left, wrist[1] + (leg.to[1] - wrist[1]) / left, wrist[2] + (leg.to[2] - wrist[2]) / left];
      else if (leg.bowlTo) {
        const b = w.things.list.find((t) => t.id === bowlId)!;
        wrist = [wrist[0] + (leg.bowlTo[0] - b.p[0]) / left, wrist[1] + (leg.bowlTo[1] - b.p[1]) / left, wrist[2] + (leg.bowlTo[2] - b.p[2]) / left];
      } else if (leg.westM !== undefined) wrist = [wrist[0] - leg.westM, wrist[1], wrist[2]];
      hand.wrist = { p: wrist, q: hand.wrist.q };
      if (leg.closed) {
        hand.pinch = 1;
        hand.curl = [1, 1, 1, 1, 1];
        hand.holds = bowlId;
      } else delete hand.holds;
      return inputs;
    },
  } as unknown as InputSource);
  night.engine.step(30);
  const bowl = world.things.list.find((t) => t.kind === "peanut_bowl")!;
  bowlId = bowl.id;
  const home: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
  const now = world.hands.right.wrist;
  wrist = [now.p[0], now.p[1], now.p[2]];
  const grip = gripPointOf(now);
  const g: Vec3 = [grip[0] - wrist[0], grip[1] - wrist[1], grip[2] - wrist[2]];
  const at = (x: number, y: number, z: number): Vec3 => [x - g[0], y - g[1], z - g[2]];
  const runUp = runUpTicks > 0 ? (runUpTicks * levelMmATick!) / 1000 : 0;
  legs = [
    { ticks: 20, closed: false, to: [wrist[0], home[1] + 0.25 - g[1], wrist[2]] },
    { ticks: 20, closed: false, to: at(home[0], home[1] + 0.25, home[2]) },
    { ticks: 20, closed: false, to: at(home[0], home[1] + OVER_MIDDLE_M, home[2]) },
    { ticks: 10, closed: true },
    { ticks: 20, closed: true, to: at(home[0] - 0.2, home[1] + 0.2 + OVER_MIDDLE_M, home[2]) },
    { ticks: 10, closed: true },
    { ticks: 20, closed: true, bowlTo: [home[0] - off + runUp, home[1] + 0.05, home[2]] },
    { ticks: 5, closed: true, bowlTo: [home[0] - off + runUp, home[1] + 0.05, home[2]] },
    ...(runUpTicks > 0 ? [{ ticks: runUpTicks, closed: true, westM: levelMmATick! / 1000 }] : []),
    levelMmATick === null ? { ticks: 20, closed: false, to: at(home[0] - off, home[1] + 0.35, home[2]) } : { ticks: Math.round(400 / levelMmATick), closed: false, westM: levelMmATick / 1000 },
  ];
  from = n;
  const letGoAt = 20 + 20 + 20 + 10 + 20 + 10 + 20 + 5 + runUpTicks;
  let heldTicks = 0;
  let atLetGo: Vec3 = [0, 0, 0];
  let speedAfter = 0;
  let seatedAfter = -1;
  const flatOff = () => Math.sqrt((bowl.p[0] - home[0]) ** 2 + (bowl.p[2] - home[2]) ** 2);
  for (let k = 0; k < letGoAt + after; k++) {
    if (k === letGoAt) atLetGo = [bowl.p[0], bowl.p[1], bowl.p[2]];
    night.engine.step(1);
    if (k === letGoAt) speedAfter = Math.sqrt(bowl.v[0] ** 2 + bowl.v[2] ** 2);
    if (world.hands.right.holds === bowl.id) heldTicks++;
    if (k >= letGoAt && seatedAfter < 0 && inItsSeat(bowl)) seatedAfter = k - letGoAt + 1;
  }
  return { off, levelMmATick, speedAfter, heldTicks, atLetGo, offAtLetGo: Math.sqrt((atLetGo[0] - home[0]) ** 2 + (atLetGo[2] - home[2]) ** 2), upAtLetGo: atLetGo[1] - home[1], seatedAfter, after: flatOff(), seated: inItsSeat(bowl), where: bowl.where, holds: world.hands.right.holds };
};

describe("the bowl taken and put back by the player's hand (B3871, 1)", () => {
  it(`with the hands' unit stepped, its own put: the right hand takes the bowl, carries it off, brings it back to 10 and ${PUT_BACK_M * 1000} mm from its place and opens: the bowl was in the hand, is in no hand after, and ends in its seat no farther than ${BOWL_SEAT.nearM * 1000} mm from its place`, () => {
    const got = [0.01, PUT_BACK_M].map((off) => putBackByHand(off));
    console.log(`MEASURED a night of the page's own systems (night.later, seed 1987), the hands' unit stepped, the right hand: ${got.map((g) => `asked ${(g.off * 1000).toFixed(0)} mm from its place: the bowl in the hand ${g.heldTicks} ticks; on the tick the hand opens it is ${(g.offAtLetGo * 1000).toFixed(1)} mm from its place and ${(g.upAtLetGo * 1000).toFixed(1)} mm over where it stood; in its seat first ${g.seatedAfter < 0 ? "never" : `${g.seatedAfter} ticks after`}; 181 ticks after it is ${(g.after * 1000).toFixed(1)} mm from its place where "${g.where}", in its seat ${String(g.seated)}, the hand holds ${String(g.holds)}`).join("; ")}. Headset: UNKNOWN.`);
    for (const g of got) {
      const name = `asked ${(g.off * 1000).toFixed(0)} mm from its place`;
      expect(g.heldTicks, `${name}: ticks the bowl was in the hand`).toBeGreaterThanOrEqual(60);
      expect(g.holds, `${name}: what the hand holds at the end`).toBe(null);
      expect(g.where, `${name}: where the bowl ends`).toBe("table");
      expect(g.seated, `${name}: in its seat`).toBe(true);
      expect(g.after, `${name}: this far from its place`).toBeLessThanOrEqual(BOWL_SEAT.nearM);
    }
  }, 60000);
});

// THE OPEN HAND LED LEVEL AWAY FROM THE BOWL IT PUT BACK (the lead's B3937 (4): "The row for the open hand that
// takes the unseated bowl along"). The same take and bringing back as the row above; on the tick the hand opens
// it is not lifted but led level west at once, 5, 10, 20 and 60 mm a tick, 0.4 m in all. The bar is the row
// above's own (in its seat, no farther than BOWL_SEAT.nearM from its place), read 240 ticks after the hand
// opens; it comes from no picture (proposed to the lead Dec 8, 2026, 12:04 PM MT; taken by his B3960 (1): "let go
// within 40 mm of its seat and the hand led level away at once at 5, 10, 20 and 60 mm a tick, the bowl ends in
// its seat after 240 ticks").
// MEASURED when the row was written, red (d9aabc45, Dec 8, 2026, 12:06 PM MT): from 30 mm off, at 5, 10, 20, 60 mm
// a tick: 3.7 mm seated, 48.0, 68.8, 181.5 mm, the last three never seated; at its place: 3.3, 3.4, 4.3 mm seated
// and, at 60 mm a tick, 151.5 mm, never seated.
// What sends it (MEASURED 12:07 PM MT, tools/table-scratch/bowl-seat/print-along.txt): no push. The hand moves on
// the tick it opens, and what a hand lets go leaves with the mean of its last four ticks (queries.ts, throwOf):
// a quarter of the hand's speed, 0.15 m/s at 10 mm a tick and 0.90 m/s at 60. With one tick between the opening
// and the leaving the bowl is let go with no speed and ends seated at both.
const LEVEL_LEAVES_MM = [5, 10, 20, 60] as const;
const LEVEL_AFTER_TICKS = 240;
/** The hand of the throw goes this many ticks before it opens: the let-go's whole record (queries.ts, HAND.throwTicks). */
const RUN_UP_TICKS = 4;
describe("the open hand led level away from the bowl it put back (B3937, 4)", () => {
  it(`with the hands' unit stepped, its own put: the bowl let go at its place and ${PUT_BACK_M * 1000} mm from it, the open hand led level west at once at ${LEVEL_LEAVES_MM.join(", ")} mm a tick: ${LEVEL_AFTER_TICKS} ticks after the hand opens the bowl is in its seat no farther than ${BOWL_SEAT.nearM * 1000} mm from its place`, () => {
    const got = [0, PUT_BACK_M].flatMap((off) => LEVEL_LEAVES_MM.map((mm) => putBackByHand(off, mm, LEVEL_AFTER_TICKS)));
    console.log(`MEASURED a night of the page's own systems (night.later, seed 1987), the hands' unit stepped, the right hand, no lift: ${got.map((g) => `asked ${(g.off * 1000).toFixed(0)} mm from its place, led away at ${g.levelMmATick} mm a tick: in the hand ${g.heldTicks} ticks; in its seat first ${g.seatedAfter < 0 ? "never" : `${g.seatedAfter} ticks after the hand opens`}; ends ${(g.after * 1000).toFixed(1)} mm from its place where "${g.where}", in its seat ${String(g.seated)}`).join(" | ")}. Headset: UNKNOWN.`);
    const far: string[] = [];
    for (const g of got) {
      const name = `asked ${(g.off * 1000).toFixed(0)} mm from its place, led away at ${g.levelMmATick} mm a tick`;
      expect(g.heldTicks, `${name}: ticks the bowl was in the hand`).toBeGreaterThanOrEqual(60);
      expect(g.holds, `${name}: what the hand holds at the end`).toBe(null);
      if (!(g.where === "table" && g.seated && g.after <= BOWL_SEAT.nearM)) far.push(`${name}: ends ${(g.after * 1000).toFixed(1)} mm from its place where "${g.where}", in its seat ${String(g.seated)}`);
    }
    expect(far, "the ways on which the bowl does not end in its seat").toEqual([]);
  }, 120000);

  it(`a throw is a throw still: the closed hand already going level west at 20 mm a tick for ${RUN_UP_TICKS} ticks opens with the bowl ${PUT_BACK_M * 1000} mm from its place: the bowl leaves with the hand's speed (no less than 1 m/s, flat) and ends out of its seat, no less than ${THROWN_MOVES_M * 1000} mm from its place`, () => {
    const g = putBackByHand(PUT_BACK_M, 20, LEVEL_AFTER_TICKS, RUN_UP_TICKS);
    console.log(`MEASURED the same night, the right hand going 20 mm a tick for ${RUN_UP_TICKS} ticks before it opens: the bowl in the hand ${g.heldTicks} ticks; on the tick the hand opens it is ${(g.offAtLetGo * 1000).toFixed(1)} mm from its place; after that tick it has ${g.speedAfter.toFixed(2)} m/s flat; it ends ${(g.after * 1000).toFixed(1)} mm from its place where "${g.where}", in its seat ${String(g.seated)}. Headset: UNKNOWN.`);
    expect(g.heldTicks, "ticks the bowl was in the hand").toBeGreaterThanOrEqual(60);
    expect(g.offAtLetGo, "how far from its place the bowl is on the tick the hand opens").toBeLessThanOrEqual(BOWL_SEAT.takesM);
    expect(g.speedAfter, "the bowl's flat speed after the tick the hand opens, m/s").toBeGreaterThanOrEqual(1);
    expect(g.seated, "in its seat").toBe(false);
    expect(g.after, "this far from its place").toBeGreaterThanOrEqual(THROWN_MOVES_M);
  }, 60000);
});
