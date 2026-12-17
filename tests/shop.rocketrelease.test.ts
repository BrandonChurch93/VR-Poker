// THE ROCKET LAUNCHED OUT OF A HAND LEAVES THAT HAND ON THE LAUNCH'S OWN STEP (the lead's B9158 and B9184).
//
// The shop steps after the hands and the table. On the step it first says a launch it calls the hands' own let-go
// (src/hands/release.ts, releaseHold: the function the hands' system calls when the player opens the hand) and
// the table's own taking away (src/scenes/table/bought.ts, takeAway: stepBought's lines), for the one launched
// thing and only where a hand holds it (src/shop/engine.ts, syncWorld). tests/shop.rocketseam.test.ts counts the
// ticks a hand holds the rocket from the launch on (0). The rows here read the hand itself:
//   what the hand and the thing say at the end of the launch's own step, and on the step before it;
//   the hand's memory (world.hands.more, which only the hands' system reads) on that step;
//   THE SAME NIGHT WITH NO LAUNCH, IN WHICH THE PLAYER OPENS THE HAND: the two nights are the same to the tick
//   before the launch (the lighter is not flicked in the second, so there is no flame and no launch). In the
//   second the hand's input says "holds nothing" from the tick after the launch's, which is the hands' own
//   let-go on that tick; in the first the same input is given from the same tick, to a hand the shop has
//   emptied one tick before. After that tick, and 60 ticks on, the whole hand and its whole memory are held
//   against each other.
//
// The night is the one of tests/shop.rocketseam.test.ts (playFromHand): night.later, seed 1987; the left hand
// takes the room's lighter, the right takes the bought rocket by the hands' own take, and its wrist is led to the
// flame. No press launches anything here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { shopRocketOf } from "../src/shop/rocket";

interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; work: boolean }
type Plain = Record<string, unknown>;
interface Seen {
  /** The world's tick at the end of the step, the right hand, its memory and the rocket's thing, as plain data. */
  tick: number;
  hand: Plain;
  more: Plain;
  thing: Plain;
}
interface Played {
  id: string;
  /** The tick of the step on which the shop first says the launch (the hands' and the shop's `tick` on that step); -1: none. */
  launch: number;
  /** The scripted step (the source's count) of that step; in the night with no launch, the one it was given. */
  step: number;
  /** The end of the step before the launch's, of the launch's, of the one after and of the 60th after. */
  before: Seen | null;
  at: Seen | null;
  after: Seen | null;
  later: Seen | null;
  geometry: ReturnType<typeof contactGeometry> | null;
  /** From the launch's step on, to the end of the play: steps at whose end a hand holds the thing or the thing says a hand. */
  held: number;
  steps: number;
}

const plain = (v: unknown): Plain => JSON.parse(JSON.stringify(v)) as Plain;

// Read the actual contact shapes going into the step, independently of either hand's
// skip cache. The port reuses its shapes, so keep numbers, not references to the balls.
const contactGeometry = (world: World) => {
  let sum = 0, weight = 1;
  let headY: number | undefined;
  for (const s of tablePort.solids(world)) {
    for (const x of s.kind === "ball" ? [...s.c, s.r] : [...s.min, ...s.max]) {
      weight += 0.61803398875;
      sum += weight * x;
    }
    if (s.kind !== "ball") continue;
    if (s.name === "Donnie.head") headY = s.c[1];
    if (s.q && s.half) {
      const shape = [...s.q, ...s.half].reduce((v, x, i) => v + x * (i + 1), 0);
      sum += shape * (weight + 0.5);
    }
  }
  return { sum, headY, dip: world.men.Donnie.dip?.id };
};

/** `launchStep` null: the night with the launch. A number: the same night with no flame, the right hand opened from the step after that one. */
const play = (launchStep: number | null, manualDelay: 0 | 1 = 1): Played => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world: World = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  let openFrom = launchStep === null ? Infinity : launchStep + manualDelay;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: World): Inputs {
      const inputs = hands.at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:bottle_rocket");
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        if (lead.work && k >= lead.ticks && k < lead.ticks + lead.hold) {
          const h = (k - lead.ticks) / lead.hold;
          if (h < 2 / 3) hand.pinch = Math.floor(h * 6) % 2 === 1 ? 1 : 0;
        }
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q: hand.wrist.q };
      }
      // The player's own let-go: the hand's input says it holds nothing.
      if (n >= openFrom) inputs.hands.right.holds = null;
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const known = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !known.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) throw new Error("the rocket was not served");
  night.engine.step(120);
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  hands.add([{ do: "take", hand: "left", thing: "lighter" }]);
  night.engine.step(150);
  hands.add([{ do: "take", hand: "right", thing: id }]);
  night.engine.step(150);
  if (world.hands.left.holds !== "lighter" || world.hands.right.holds !== id) throw new Error(`the hands hold ${world.hands.left.holds} and ${world.hands.right.holds}`);
  lead = { side: "left", from: n, ticks: 2, hold: 60, to: [...world.hands.left.wrist.p] as Vec3, work: launchStep === null };
  night.engine.step(80);
  const flame = world.things.list.find((t) => t.id === "lighter")!.p;
  const lay = thing().p;
  const wrist = world.hands.right.wrist.p;
  lead = { side: "right", from: n, ticks: 40, hold: 90, to: [wrist[0] + flame[0] - lay[0], wrist[1] + flame[1] - lay[1] + 0.05, wrist[2] + flame[2] - lay[2]], work: false };
  const see = (): Seen => ({ tick: world.tick, hand: plain(world.hands.right), more: plain(world.hands.more.right), thing: plain(thing()) });
  const got: Played = { id, launch: -1, step: -1, before: null, at: null, after: null, later: null, geometry: null, held: 0, steps: 0 };
  let last: Seen = see();
  for (let k = 0; k < 400; k++) {
    const step = n;
    if (got.at && step === got.step + 60) got.geometry = contactGeometry(world);
    night.engine.step(1);
    if (launchStep !== null && shopRocketOf(world)) throw new Error("unexpected launch without the flick");
    const here = launchStep === null ? shopRocketOf(world) !== null : step >= launchStep;
    if (got.at === null && here) {
      got.launch = world.tick - 1;
      got.step = step;
      got.before = last;
      got.at = see();
      // The same input as the other night's, from the same step: the hand's input says it holds nothing.
      if (launchStep === null) openFrom = step + 1;
    } else if (got.at !== null) {
      if (step === got.step + 1) got.after = see();
      if (step === got.step + 60) got.later = see();
    }
    if (got.at !== null) {
      got.steps++;
      if (world.hands.left.holds === id || world.hands.right.holds === id || (thing().heldBy ?? null) !== null) got.held++;
    }
    last = see();
  }
  return got;
};

/** The paths at which two plain values differ, with both values. */
const differences = (a: unknown, b: unknown, path: string, out: string[]): string[] => {
  if (a !== null && b !== null && typeof a === "object" && typeof b === "object" && Array.isArray(a) === Array.isArray(b)) {
    const keys = new Set([...Object.keys(a as Plain), ...Object.keys(b as Plain)]);
    for (const k of keys) differences((a as Plain)[k], (b as Plain)[k], path === "" ? k : `${path}.${k}`, out);
  } else if (a !== b) out.push(`${path}: ${JSON.stringify(a)} against ${JSON.stringify(b)}`);
  return out;
};
const names = (rows: readonly string[]): string[] => rows.map((r) => r.slice(0, r.indexOf(":")));
// ONE PLACE IS SET ASIDE BY NAME where the two nights are held against each other close to the launch:
// `more.seen.solids`, the hand's one number for where the solids around it are (src/hands/system.ts, solidsSum;
// the hands' own skip of a tick that changes nothing reads it). It is no part of a hold. The two nights can differ in
// it on the step BEFORE the launch's already (the third row prints any difference): the night with
// no launch is the night with no flick of the lighter. 60 ticks on nothing is set aside:
// the actual head solids and both cached numbers are checked below.
const SURROUNDINGS = "more.seen.solids";
const withoutSurroundings = (rows: readonly string[]): string[] => rows.filter((r) => !r.startsWith(`${SURROUNDINGS}:`));

describe("the rocket launched out of a hand: the hand and the thing on the launch's own step (B9158, B9184)", () => {
  let launched: Played | null = null;
  let opened: Played | null = null;
  const withLaunch = (): Played => (launched ??= play(null));
  const withNone = (): Played => (opened ??= play(withLaunch().step));

  it("on the step before the launch's the right hand holds the rocket by its own take; at the end of the launch's own step it holds nothing and the thing is away, in no hand, still", () => {
    const g = withLaunch();
    expect(g.at, "no launch was said").not.toBeNull();
    const before = g.before!;
    const at = g.at!;
    console.log(`MEASURED the launch's step is tick ${g.launch}: at the end of the step before, the right hand holds ${String(before.hand.holds)}, grip ${before.hand.grip === null ? "none" : "one"}, gripBlend ${String(before.hand.gripBlend)}, the thing ${String(before.thing.where)}, heldBy ${String(before.thing.heldBy)}; at the end of the launch's step the right hand holds ${String(at.hand.holds)}, grip ${at.hand.grip === null ? "none" : "one"}, gripBlend ${String(at.hand.gripBlend)}, the thing ${String(at.thing.where)}, heldBy ${String(at.thing.heldBy)}, v ${JSON.stringify(at.thing.v)}, w ${JSON.stringify(at.thing.w)}; from the launch's step on a hand holds it on ${g.held} of ${g.steps} steps`);
    expect(before.hand.holds).toBe(g.id);
    expect(before.thing.heldBy).toBe("right");
    expect(before.thing.where).not.toBe("away");
    expect(at.hand.holds).toBeNull();
    expect(at.hand.grip).toBeNull();
    expect(at.hand.gripBlend).toBe(0);
    expect(at.thing.heldBy).toBeNull();
    expect(at.thing.where).toBe("away");
    expect(at.thing.v).toEqual([0, 0, 0]);
    expect(at.thing.w).toEqual([0, 0, 0]);
    expect(g.steps).toBeGreaterThan(300);
    expect(g.held).toBe(0);
  });

  it("at the end of the launch's own step the hand's memory says the let-go: what it held, on that tick, and nothing of the hold is left in it", () => {
    const g = withLaunch();
    const before = g.before!.more;
    const m = g.at!.more;
    console.log(`MEASURED the right hand's memory at the end of the step before the launch's: lastHeld ${String(before.lastHeld)}, letGoAt ${String(before.letGoAt)}, stage ${String(before.stage)}, thing ${before.thing === null ? "null" : "a pose"}, thingInHand ${before.thingInHand === null ? "null" : "a pose"}; at the end of the launch's step (tick ${g.launch}): lastHeld ${String(m.lastHeld)}, letGoAt ${String(m.letGoAt)}, stage ${String(m.stage)}, stageSince ${String(m.stageSince)}, thing ${String(m.thing)}, thingInHand ${String(m.thingInHand)}, thingFrom ${String(m.thingFrom)}, twoStage ${String(m.twoStage)}, wrapped ${String(m.wrapped)}, levelHeld ${String(m.levelHeld)}`);
    expect(before.thingInHand).not.toBeNull();
    expect(m.lastHeld).toBe(g.id);
    expect(m.letGoAt).toBe(g.launch);
    expect(m.stage).toBe(0);
    expect(m.stageSince).toBe(g.launch);
    expect(m.thing).toBeNull();
    expect(m.thingInHand).toBeNull();
    expect(m.thingFrom).toBeNull();
    expect(m.twoStage).toBe(false);
    expect(m.wrapped).toBe(false);
    expect(m.levelHeld).toBe(false);
    expect("byStroke" in m).toBe(false);
    expect("curlFrom" in m).toBe(false);
  });

  it("the same night with no launch is the same night to the step before the launch's: the right hand and its whole memory differ in nothing but the hand's number for the solids around it", () => {
    const a = withLaunch();
    const b = withNone();
    const rows = [...differences(a.before!.hand, b.before!.hand, "hand", []), ...differences(a.before!.more, b.before!.more, "more", [])];
    console.log(`MEASURED at the end of the step before the launch's (tick ${a.before!.tick} and ${b.before!.tick}) the right hand and its memory differ between the night with the launch and the night with none in ${rows.length} places${rows.length ? `: ${rows.slice(0, 12).join("; ")}` : ""}; in the night with none the hand holds ${String(b.before!.hand.holds)} and the shop says ${b.launch === a.launch ? "no launch (the step is the one given)" : "?"}`);
    expect(b.before!.tick).toBe(a.before!.tick);
    expect(b.before!.hand.holds).toBe(a.id);
    expect(withoutSurroundings(rows)).toEqual([]);
  });

  it("against the player's own let-go on the tick after: only the release times and contact geometry differ; 60 ticks on Donnie ducks only in the launch night", () => {
    const a = withLaunch();
    const b = withNone();
    // The night with none: the hand still holds at the end of the launch's step, and lets go by itself on the next.
    expect(b.at!.hand.holds).toBe(a.id);
    expect(b.after!.hand.holds).toBeNull();
    expect(b.after!.more.letGoAt).toBe(a.launch + 1);
    const soon = [...differences(a.after!.hand, b.after!.hand, "hand", []), ...differences(a.after!.more, b.after!.more, "more", [])];
    const late = [...differences(a.later!.hand, b.later!.hand, "hand", []), ...differences(a.later!.more, b.later!.more, "more", [])];
    console.log(`MEASURED the shop's let-go on tick ${a.launch} against the player's own on tick ${a.launch + 1}: at the end of tick ${a.launch + 1} the right hand and its memory differ in ${soon.length} places${soon.length ? `: ${soon.slice(0, 16).join("; ")}` : ""}; 60 ticks on in ${late.length} places${late.length ? `: ${late.slice(0, 16).join("; ")}` : ""}`);
    expect(names(withoutSurroundings(soon)).sort()).toEqual(["more.letGoAt", "more.stageSince"]);
    expect(names(late).sort()).toEqual(["more.letGoAt", "more.seen.solids", "more.stageSince"]);
    expect(a.geometry!.dip).toBe("G4.18");
    console.log("MEASURED contact geometry at +60, launch and manual release", a.geometry, b.geometry);
    expect(b.geometry!.dip).toBeUndefined();
    expect(a.geometry!.headY).toBeLessThan(b.geometry!.headY!);
    for (const g of [a, b]) expect(g.later!.more.seen).toMatchObject({ solids: g.geometry!.sum });
    expect(a.after!.more.letGoAt).toBe(a.launch);
    expect(a.after!.more.stageSince).toBe(a.launch);
    expect(b.after!.more.stageSince).toBe(a.launch + 1);
  });

  it("with matched surroundings, opening by hand one tick apart changes only the two release times 60 ticks on", () => {
    const b = withNone();
    const a = play(b.step, 0);
    expect(a.before!.hand.holds).toBe(a.id);
    expect(a.at!.hand.holds).toBeNull();
    expect(b.at!.hand.holds).toBe(b.id);
    expect(b.after!.hand.holds).toBeNull();
    expect(a.geometry).toEqual(b.geometry);
    for (const g of [a, b]) expect(g.later!.more.seen).toMatchObject({ solids: g.geometry!.sum });
    const late = [...differences(a.later!.hand, b.later!.hand, "hand", []), ...differences(a.later!.more, b.later!.more, "more", [])];
    expect(names(late).sort()).toEqual(["more.letGoAt", "more.stageSince"]);
    expect(a.later!.more.letGoAt).toBe(a.launch);
    expect(b.later!.more.letGoAt).toBe(a.launch + 1);
    expect(a.later!.more.stageSince).toBe(a.launch);
    expect(b.later!.more.stageSince).toBe(a.launch + 1);
  });
});
