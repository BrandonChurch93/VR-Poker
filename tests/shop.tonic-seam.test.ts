// THE SECOND USE OF A THING THAT CAME TO A MAN (the lead's B8374, B8400, Dec 16, 2026).
// "came" is heard of a held thing on the tick it stands within HEAD_REACH_M of a man's head, and not again until it
// has LEFT him: stood further than HEAD_REACH_M + LEAVE_SEAM_M from that head (src/shop/hears.ts, THE RELEASE SEAM).
// The fault: read at the one radius, a thing held at that radius came again on every step over it (the opened tonic
// at Sal: use.tonic.grow.sal and then use.tonic.nothing.sal, a second use nobody made).
//
// Rows 1 to 5 ask the shop's own hearing (worksHeard) tick by tick of a real night's world, every man at rest with
// a head as drawn, the thing held at places measured from the middle of that head. Rows 6 and 7 are every system:
// bought, served, taken by the scripted take, led by the wrist. Asserted by ticks; no wall time.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Vec3, World } from "../src/core/world";
import { qAxis, qMul, rot } from "../src/hands/math";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { HEAD_REACH_M, LEAVE_SEAM_M, manAt, newWorkMemory, worksHeard } from "../src/shop/hears";

type Man = "Sal" | "Vince" | "Donnie";
const MEN: readonly Man[] = ["Sal", "Vince", "Donnie"];
const SEED = 1987;
const ID = "bought.zz";

/** A night stepped until every man sits at rest with a head as drawn. */
const restingWorld = (): World => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world as World;
  night.engine.step(30);
  for (let i = 0; i < 2000 && !MEN.every((m) => world.men[m].action === "idle" && world.men[m].headDrawn); i++) night.engine.step(1);
  for (const m of MEN) expect(world.men[m].headDrawn, `${m} has a head as drawn`).toBeTruthy();
  return world;
};
/** The world with a thing of `kind` held settled in the left hand at `at` (the pattern of tests/shop.drawnhead-asks.test.ts). */
const heldAt = (world: World, kind: string, at: Vec3, lit = false): World => {
  const more = world.hands.more!;
  const thing = { id: ID, kind, p: at, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: false, heldBy: "left", where: "hand", owner: "You", data: {} };
  return {
    ...world,
    shop: { ...world.shop, lighterLit: lit },
    things: { ...world.things, list: [...world.things.list.filter((t) => t.id !== ID), thing] },
    hands: { ...world.hands, left: { ...world.hands.left, holds: ID, gripBlend: 1 }, right: { ...world.hands.right, holds: null }, more: { ...more, left: { ...more.left, thing: { p: at, q: [0, 0, 0, 1] } } } },
  } as unknown as World;
};
const pinched = (pinch: number): Inputs => ({ hands: { left: { pinch }, right: { pinch: 0 } } }) as unknown as Inputs;
/** A place `d` metres from the middle of the man's head as drawn, straight toward the player's seat and level. */
const off = (world: World, man: Man, d: number): Vec3 => {
  const mid = world.men[man].headDrawn!.p as Vec3;
  const seat: Vec3 = [0, mid[1], 1.2];
  const l = Math.hypot(seat[0] - mid[0], seat[2] - mid[2]);
  return [mid[0] + ((seat[0] - mid[0]) * d) / l, mid[1], mid[2] + ((seat[2] - mid[2]) * d) / l];
};
const IN = HEAD_REACH_M - 0.0039; // 396.1 mm: within the reach
const OVER = HEAD_REACH_M + 0.0059; // 405.9 mm: the step seen, past the reach and inside the seam
const GONE = HEAD_REACH_M + LEAVE_SEAM_M + 0.01; // past the seam: it has left him
const FAR = 1.0;

describe("the release seam, the shop's own hearing (worksHeard) on a real night's world", () => {
  /** The opened tonic: opened by a closing far from every man; then held at each place in turn, the finger as given. */
  const tonicAt = (man: Man) => {
    const world = restingWorld();
    const mem = newWorkMemory();
    const heard = (d: number, pinch = 0): string[] => worksHeard(heldAt(world, "tonic", off(world, man, d)), pinched(pinch), mem).map((u) => `${u.item}.${u.kind}${"man" in u && u.man ? `.${u.man}` : ""}`);
    expect(manAt(world, off(world, man, FAR)), "far from every man").toBeNull();
    expect(heard(FAR, 1)).toEqual([]); // the closing that took it works nothing
    expect(heard(FAR, 0)).toEqual([]);
    expect(heard(FAR, 1)).toEqual(["tonic.open"]);
    expect(heard(FAR, 0)).toEqual([]);
    return { world, heard };
  };

  it.each(MEN)("1. the opened tonic at %s: it comes once; one tick 5.9 mm past the reach and back within it is NOT a second coming (the false re-use), nor are forty such steps", (man) => {
    const { world, heard } = tonicAt(man);
    expect(manAt(world, off(world, man, IN)), "396.1 mm is at him").toBe(man);
    expect(manAt(world, off(world, man, OVER)), "405.9 mm is at nobody, as it was: the way in is not wider").toBeNull();
    expect(heard(IN)).toEqual([`tonic.shake_on_man.${man}`]);
    expect(heard(IN)).toEqual([]);
    expect(heard(OVER)).toEqual([]);
    expect(heard(IN), "back within the reach after one tick past it").toEqual([]);
    const more: string[] = [];
    for (let i = 0; i < 40; i++) more.push(...heard(i % 2 === 0 ? OVER : IN));
    expect(more, "forty steps over the reach and back").toEqual([]);
  });

  it.each(MEN)("2. a true leave and a re-entry at %s is a second use, on the tick it is back within the reach, however soon; and each further one too", (man) => {
    const { heard } = tonicAt(man);
    expect(heard(IN)).toEqual([`tonic.shake_on_man.${man}`]);
    expect(heard(GONE), "past the seam").toEqual([]);
    expect(heard(OVER), "back inside the seam, not yet within the reach: no coming").toEqual([]);
    expect(heard(IN), "within the reach again").toEqual([`tonic.shake_on_man.${man}`]);
    expect(heard(FAR)).toEqual([]);
    expect(heard(IN)).toEqual([`tonic.shake_on_man.${man}`]);
  });

  it.each(MEN)("3. the way in is as it was at %s: a thing that never came within the reach has not come, at 405.9 mm or anywhere in the seam", (man) => {
    const { heard } = tonicAt(man);
    const got: string[] = [];
    for (const d of [GONE, HEAD_REACH_M + LEAVE_SEAM_M - 0.001, OVER, HEAD_REACH_M + 0.0005, OVER, GONE]) got.push(...heard(d));
    expect(got).toEqual([]);
    expect(heard(HEAD_REACH_M - 0.0005)).toEqual([`tonic.shake_on_man.${man}`]);
  });

  it.each(MEN)("4. the finger closed again at %s works it again while it stays (a second use the player made), and held in the seam past the reach a closing shakes it on nobody", (man) => {
    const { heard } = tonicAt(man);
    expect(heard(IN)).toEqual([`tonic.shake_on_man.${man}`]);
    expect(heard(IN, 1)).toEqual([`tonic.shake_on_man.${man}`]);
    expect(heard(IN, 1), "held closed").toEqual([]);
    expect(heard(IN, 0)).toEqual([]);
    expect(heard(OVER, 1), "past the reach the thing is at nobody: the seam names no man").toEqual([]);
    expect(heard(OVER, 0)).toEqual([]);
    expect(heard(IN, 1)).toEqual([`tonic.shake_on_man.${man}`]);
  });

  it("5. the seam's edge, and the other man: it has left him just past HEAD_REACH_M + LEAVE_SEAM_M and not just inside it; brought to another man it comes to him at once, and back to the first it comes again; the lit lighter has the same seam", () => {
    for (const man of MEN) {
      const a = tonicAt(man);
      expect(a.heard(IN)).toEqual([`tonic.shake_on_man.${man}`]);
      expect(a.heard(HEAD_REACH_M + LEAVE_SEAM_M - 0.001)).toEqual([]);
      expect(a.heard(IN), `${man}: 1 mm inside the seam's edge it had not left`).toEqual([]);
      expect(a.heard(HEAD_REACH_M + LEAVE_SEAM_M + 0.001)).toEqual([]);
      expect(a.heard(IN), `${man}: 1 mm past the seam's edge it had left`).toEqual([`tonic.shake_on_man.${man}`]);
    }
    const { heard } = tonicAt("Vince");
    expect(heard(IN)).toEqual(["tonic.shake_on_man.Vince"]);
    const world = restingWorld();
    const mem = newWorkMemory();
    const at = (man: Man, d: number, pinch = 0): string[] => worksHeard(heldAt(world, "tonic", off(world, man, d)), pinched(pinch), mem).map((u) => `${u.item}.${u.kind}${"man" in u && u.man ? `.${u.man}` : ""}`);
    at("Vince", FAR, 1), at("Vince", FAR, 0);
    expect(at("Vince", FAR, 1)).toEqual(["tonic.open"]);
    at("Vince", FAR, 0);
    expect(at("Vince", IN)).toEqual(["tonic.shake_on_man.Vince"]);
    expect(at("Sal", IN)).toEqual(["tonic.shake_on_man.Sal"]);
    expect(at("Vince", IN)).toEqual(["tonic.shake_on_man.Vince"]);
    // The lit lighter held to a man: flame_at_man by the same coming.
    const lw = restingWorld();
    const lmem = newWorkMemory();
    const flame = (d: number): string[] => worksHeard(heldAt(lw, "lighter", off(lw, "Donnie", d), true), pinched(0), lmem).map((u) => `${u.item}.${u.kind}${"man" in u && u.man ? `.${u.man}` : ""}`);
    expect(flame(FAR)).toEqual([]);
    expect(flame(IN)).toEqual(["lighter.flame_at_man.Donnie"]);
    expect(flame(OVER)).toEqual([]);
    expect(flame(IN), "the lit lighter one step past the reach and back").toEqual([]);
    expect(flame(GONE)).toEqual([]);
    expect(flame(IN), "the lit lighter taken away and brought back").toEqual(["lighter.flame_at_man.Donnie"]);
  });
});

/**
 * A wrist led to a place, kept there, and led back; while it stays the index finger closes in `closed` (ticks of the
 * stay) and from tick `over` of the stay on the hand is turned over, 120 degrees about the way it points (the lead of
 * tests/shop.by-hands.test.ts, leadAndWork: the row that showed the fault).
 */
interface Lead { side: HandSide; from: number; ticks: number; hold: number; to: Vec3; closed: readonly (readonly [number, number])[]; over: number | null }
const nightByHands = () => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: Lead | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:tonic");
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        const p = hand.wrist.p;
        const j = k - lead.ticks;
        hand.pinch = lead.closed.some(([a, b]) => j >= a && j < b) ? 1 : 0;
        let q = hand.wrist.q;
        if (lead.over !== null && j >= lead.over && j < lead.hold) q = qMul(q, qAxis(rot(q, [0, 0, -1]), (2 * Math.PI) / 3));
        hand.wrist = { p: [p[0] + (lead.to[0] - p[0]) * u, p[1] + (lead.to[1] - p[1]) * u, p[2] + (lead.to[2] - p[2]) * u], q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  return { night, world, hands, lead: (side: HandSide, to: Vec3, ticks: number, hold: number, closed: readonly (readonly [number, number])[], over: number | null = null) => (lead = { side, from: n, ticks, hold, to, closed, over }) };
};

describe("the opened tonic by real hands at Sal, every system: bought, served, taken, led to the top of his head as drawn", () => {
  /** The tonic bought, served and taken by the left hand, Sal at rest. `play` steps the night and reads the shop's events on a man with their ticks and how far the bottle stood from the middle of his head, tick by tick. */
  const taken = () => {
    const n = nightByHands();
    const { night, world, hands } = n;
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the tonic was not served in 2,400 ticks").not.toBeNull();
    night.engine.step(120);
    hands.add([{ do: "take", hand: "left", thing: id! }]);
    night.engine.step(150);
    expect(world.hands.left.holds, "the scripted take holds the tonic").toBe(id);
    for (let i = 0; i < 600 && world.men.Sal.action !== "idle"; i++) night.engine.step(1);
    expect(world.men.Sal.action, "Sal at rest").toBe("idle");
    const drawn = world.men.Sal.headDrawn!;
    const top: Vec3 = [drawn.p[0], drawn.p[1] + drawn.halfM[1], drawn.p[2]];
    let seen = night.set.shop.dispatchedEvents().length;
    const play = (ticks: number) => {
      const events: string[] = [];
      const far: number[] = [];
      let held = 0;
      for (let i = 0; i < ticks; i++) {
        const tick = world.tick;
        night.engine.step(1);
        const all = night.set.shop.dispatchedEvents() as unknown as { event: string }[];
        for (; seen < all.length; seen++) if (/\.(sal|vince|donnie)$/.test(all[seen]!.event)) events.push(`${all[seen]!.event}@${tick}`);
        const more = (world.hands as unknown as { more?: Record<HandSide, { thing?: { p: Vec3 } }> }).more?.left;
        const at = more?.thing?.p ?? world.things.list.find((t) => t.id === id)!.p;
        const mid = world.men.Sal.headDrawn!.p;
        far.push(Math.hypot(at[0] - mid[0], at[1] - mid[1], at[2] - mid[2]));
        if (world.hands.left.holds === id) held++;
      }
      return { events, far, held, ticks };
    };
    return { n, top, play };
  };
  const mm = (m: number) => (m * 1000).toFixed(1);
  /** The times the bottle, having stood within the reach, stood past it and then within it again; and the furthest it stood on those ticks past it. */
  const stepsOver = (far: readonly number[]) => {
    let steps = 0, most = 0, run = 0, wasIn = false;
    for (const d of far) {
      if (d <= HEAD_REACH_M) {
        if (wasIn && run > 0) {
          steps++;
          most = Math.max(most, run);
        }
        wasIn = true;
        run = 0;
      } else if (wasIn) run = Math.max(run, d);
    }
    return { steps, most };
  };
  // The stay: the finger closed 15 to 30 (opens the bottle) and 45 to 60 (shaken on him).
  const OPEN_AND_SHAKE = [[15, 30], [45, 60]] as const;

  it("6. the lead that showed the fault (40 ticks there, 90 there, the finger closed twice, the hand turned over for the last 30, 40 back): use.tonic.grow.sal once and no use.tonic.nothing.sal", () => {
    const t = taken();
    t.n.lead("left", t.top, 40, 90, OPEN_AND_SHAKE, 60);
    const got = t.play(300);
    const over = stepsOver(got.far);
    console.log(`MEASURED the opened tonic held at the top of Sal's head: held ${got.held} of ${got.ticks} ticks; the shop heard ${got.events.join(", ") || "nothing"}; the bottle stood ${mm(Math.min(...got.far))} mm from the middle of his head at the nearest; having come within the reach (${mm(HEAD_REACH_M)} mm) it stood past it and came back within it ${over.steps} times, the furthest of those ${mm(over.most)} mm (it leaves him past ${mm(HEAD_REACH_M + LEAVE_SEAM_M)} mm)`);
    expect(got.held, "held all the while").toBe(got.ticks);
    expect(got.events.map((e) => e.split("@")[0])).toEqual(["use.tonic.grow.sal"]);
    // THE ROW'S OWN PREMISE: the bottle did step past the reach and back while it was at him. Without it the row would pass on the fault.
    expect(over.steps, "steps past the reach and back within it").toBeGreaterThan(0);
    expect(over.most, "none of them past the seam").toBeLessThanOrEqual(HEAD_REACH_M + LEAVE_SEAM_M);
  }, 240000);

  it("7. a deliberate second use by real hands: shaken on him, taken away past the seam, brought back with the finger open: use.tonic.grow.sal, then use.tonic.nothing.sal once on the coming back (his hair is whole)", () => {
    const t = taken();
    t.n.lead("left", t.top, 40, 60, OPEN_AND_SHAKE); // there, opened, shaken on him, and back: 140 ticks
    const first = t.play(200);
    expect(first.events.map((e) => e.split("@")[0]), "the first use").toEqual(["use.tonic.grow.sal"]);
    expect(Math.min(...first.far.slice(-40)), "the bottle is taken away past the seam").toBeGreaterThan(HEAD_REACH_M + LEAVE_SEAM_M);
    t.n.lead("left", t.top, 40, 60, []); // brought back, the finger open all the way
    const again = t.play(200);
    console.log(`MEASURED the deliberate second use: first ${first.events.join(", ")}; taken away to ${mm(Math.min(...first.far.slice(-40)))} mm; brought back to ${mm(Math.min(...again.far))} mm at the nearest, the shop heard ${again.events.join(", ") || "nothing"}`);
    expect(Math.min(...again.far), "it came within the reach again").toBeLessThanOrEqual(HEAD_REACH_M);
    expect(again.events.map((e) => e.split("@")[0]), "the second use").toEqual(["use.tonic.nothing.sal"]);
  }, 240000);
});
