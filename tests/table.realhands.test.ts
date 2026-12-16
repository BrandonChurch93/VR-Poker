// THE PAIR OF DICE AND THE BEER CASE, TAKEN WITH THE HANDS' OWN UNIT STEPPED (the lead's B8140, B8230, B8241,
// Dec 15, 2026: "confirm dice pips, paired hold and case take with the real hand"). tests/table.dice and
// tests/table.beercap set a stand-in wrist and `holds` by hand; here `handsSystem(tablePort)` reads a tracked
// wrist and a pinch each tick and decides the grab itself, then the table's unit steps. Asserted by ticks,
// faces and rows. A headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type Vec3, type World } from "../src/core/world";
import { handsSystem } from "../src/hands";
import { pinchPointLocal } from "../src/hands/skeleton";
import { tablePort } from "../src/hands/table-port";
import { BEER, TABLE, beersLeft, dieFaceOf, gripPointOf, kindOf, system, thingById } from "../src/scenes/table";

type Q = [number, number, number, number];
const idq: Q = [0, 0, 0, 1];
const clock = clockNumbers();
const night = () => {
  const world: World = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock };
  const hands = handsSystem(tablePort);
  hands.init?.(world, ctx);
  system.init?.(world, ctx);
  const rows: { tick: number; id: string; cue?: string; on?: string }[] = [];
  const wrist = { left: [-0.3, 1.1, 0.75] as Vec3, right: [0.3, 1.1, 0.75] as Vec3 };
  const pinch = { left: 0, right: 0 };
  let tick = 0;
  const step = (ticks = 1) => {
    for (let i = 0; i < ticks; i++, tick++) {
      world.tick = tick;
      const inputs = stillInputs(tick, config);
      inputs.hands.left = { tracked: true, wrist: { p: wrist.left, q: idq }, pinch: pinch.left, curl: [0, 0, 0, 0, 0], joints: null };
      inputs.hands.right = { tracked: true, wrist: { p: wrist.right, q: idq }, pinch: pinch.right, curl: [0, 0, 0, 0, 0], joints: null };
      hands.step(world, inputs, tick, ctx);
      system.step(world, inputs, tick, ctx);
      for (const h of world.things.happened) if (h.what === "activity") rows.push({ tick, id: h.id, cue: h.cue, on: h.on });
    }
  };
  /** The hands' own pinch point of the hand (its wrist level): where thumb and index meet. */
  const pinchOf = (side: "left" | "right"): Vec3 => {
    const l = pinchPointLocal(side);
    return [wrist[side][0] + l[0], wrist[side][1] + l[1], wrist[side][2] + l[2]];
  };
  /** Moves the hand so its pinch point goes toward `want`, at most `mps` m/s, for `ticks` ticks. */
  const go = (side: "left" | "right", want: Vec3, ticks: number, mps = 1.2) => {
    for (let i = 0; i < ticks; i++) {
      const gp = pinchOf(side);
      const d: Vec3 = [want[0] - gp[0], want[1] - gp[1], want[2] - gp[2]];
      const k = Math.min(1, mps / clock.tickHz / Math.max(Math.hypot(d[0], d[1], d[2]), 1e-9));
      wrist[side] = [wrist[side][0] + d[0] * k, wrist[side][1] + d[1] * k, wrist[side][2] + d[2] * k];
      step(1);
    }
  };
  return { world, things: world.things, step, go, rows, wrist, pinch, pinchOf, hands, tick: () => tick };
};

describe("the pair of dice and the beer case with the hands' unit stepped", () => {
  it("the house's pair: a pinch at dice.0 has both dice in the one hand; swung toward the far side at 1.2 m/s and opened, both leave on one tick with one throwTick and pair \"dice\", and each says one die.rest with the face it lies on", () => {
    const n = night();
    n.step(5);
    const d0 = thingById(n.things, "dice.0")!, d1 = thingById(n.things, "dice.1")!;
    const at: Vec3 = [d0.p[0], d0.p[1], d0.p[2]];
    n.go("right", [at[0], at[1] + 0.15, at[2]], 60);
    n.go("right", at, 30, 0.4);
    n.step(10);
    const before = n.tick();
    n.pinch.right = 1;
    let took = -1;
    for (let i = 0; i < 6 && took < 0; i++) {
      n.step(1);
      if (n.world.hands.right.holds === "dice.0" || n.world.hands.right.holds === "dice.1") took = n.tick() - 1;
    }
    console.log(`REAL HANDS, dice: pinch closed on tick ${before}; the hand holds ${n.world.hands.right.holds} from tick ${took}; dice.0 heldBy ${d0.heldBy}, dice.1 heldBy ${d1.heldBy} where ${d1.where} with ${d1.data.with}`);
    expect(took, "the tick the hand had a die").toBeGreaterThanOrEqual(before);
    expect(took).toBeLessThanOrEqual(before + 2);
    n.step(2);
    expect(d0.heldBy).toBe("right");
    expect(d1.heldBy, "the second die").toBe("right");
    // up and back to 150 mm over the felt, a stand, then the swing toward Sal and the open hand
    n.go("right", [0.1, TABLE.feltY + 0.15, 0.4], 40, 0.6);
    n.step(10);
    const g = n.pinchOf("right");
    n.go("right", [g[0], g[1], g[2] - 1], 8, 1.2);
    n.pinch.right = 0;
    let letGo = -1;
    for (let i = 0; i < 6 && letGo < 0; i++) {
      n.go("right", [g[0], g[1], g[2] - 1], 1, 1.2);
      if (d0.heldBy === null) letGo = n.tick() - 1;
    }
    expect(letGo, "the tick the dice left the hand").toBeGreaterThan(0);
    expect(d1.heldBy).toBe(null);
    expect(d0.data.throwTick, "dice.0 throwTick").toBe(d1.data.throwTick);
    expect(typeof d0.data.throwTick).toBe("number");
    expect(d0.data.pair).toBe("dice");
    expect(d1.data.pair).toBe("dice");
    const v0 = Math.hypot(...d0.v);
    for (let i = 0; i < 900 && !(d0.asleep && d1.asleep); i++) n.step(1);
    expect(d0.asleep && d1.asleep, "both lie").toBe(true);
    const rests = n.rows.filter((r) => r.cue === "die.rest");
    console.log(`REAL HANDS, dice: opened on tick ${letGo - 0}, the dice free from tick ${letGo}, throwTick ${d0.data.throwTick}/${d1.data.throwTick}, speed at leaving ${v0.toFixed(2)} m/s; die.rest rows ${JSON.stringify(rests)}; faces ${d0.data.face}, ${d1.data.face}; where ${d0.where}/${d1.where}; at ${d0.p.map((x) => x.toFixed(3))} / ${d1.p.map((x) => x.toFixed(3))}`);
    expect(rests.map((r) => r.id).sort()).toEqual(["dice.0", "dice.1"]);
    for (const d of [d0, d1]) {
      expect(d.data.restTick).toBe(rests.find((r) => r.id === d.id)!.tick);
      expect(d.data.face).toBe(dieFaceOf(d.q));
      expect([1, 2, 3, 4, 5, 6]).toContain(d.data.face);
    }
    n.step(120);
    expect(n.rows.filter((r) => r.cue === "die.rest").length).toBe(2);
  });

  it("how near the pinch has to be: the pinch point off dice.0's middle toward the ranking card, away from it, and over it, by 5 to 30 mm; what the hand has two ticks after it closes (MEASURED, printed; the die within 10 mm any way)", () => {
    const got: string[] = [];
    for (const [name, dir] of [["toward the card (-x)", [-1, 0, 0]], ["away from it (+x)", [1, 0, 0]], ["toward the player (+z)", [0, 0, 1]], ["over it (+y)", [0, 1, 0]]] as [string, Vec3][]) {
      const line: string[] = [];
      for (const mm of [5, 10, 15, 20, 30]) {
        const n = night();
        n.step(5);
        const d0 = thingById(n.things, "dice.0")!;
        const at: Vec3 = [d0.p[0] + (dir[0] * mm) / 1000, d0.p[1] + (dir[1] * mm) / 1000, d0.p[2] + (dir[2] * mm) / 1000];
        n.go("right", [at[0], at[1] + 0.15, at[2]], 60);
        n.go("right", at, 30, 0.4);
        n.step(10);
        n.pinch.right = 1;
        n.step(3);
        const h = n.world.hands.right.holds;
        line.push(`${mm} mm ${h}`);
        if (mm <= 10) expect(h === "dice.0" || h === "dice.1", `${name} ${mm} mm: ${h}`).toBe(true);
      }
      got.push(`${name}: ${line.join(", ")}`);
    }
    console.log(`REAL HANDS, dice, how near: ${got.join("; ")}`);
  });

  it("the case: an empty left hand that pinches in the case's open top has a full sealed beer in it, beer.take said once; set down and taken again it says no second one", () => {
    const n = night();
    n.step(5);
    const c = n.things.list.find((t) => t.kind === "beer_case")!;
    const half = kindOf("beer_case").size[1] / 2;
    const top: Vec3 = [c.p[0], c.p[1] + half + BEER.overM / 2, c.p[2]];
    const left0 = beersLeft(n.things);
    n.go("left", [top[0], top[1] + 0.2, top[2]], 80);
    n.go("left", top, 40, 0.4);
    n.step(10);
    const before = n.tick();
    n.pinch.left = 1;
    let took = -1;
    for (let i = 0; i < 6 && took < 0; i++) {
      n.step(1);
      const h = n.world.hands.left.holds;
      if (h !== null && thingById(n.things, h)?.kind === "beer_bottle") took = n.tick() - 1;
    }
    const id = n.world.hands.left.holds;
    const beer = id ? thingById(n.things, id) : undefined;
    console.log(`REAL HANDS, case: the case at ${c.p.map((x) => x.toFixed(3))}, pinch closed on tick ${before}; the left hand holds ${id} from tick ${took}; sealed ${beer?.data.sealed}, fill ${beer?.data.fill}; beer.take rows ${JSON.stringify(n.rows.filter((r) => r.cue === "beer.take"))}; left in the case ${beersLeft(n.things)} of ${left0}`);
    expect(took, "the tick the hand had the beer").toBeGreaterThanOrEqual(before);
    expect(took).toBeLessThanOrEqual(before + 2);
    expect(beer!.data.sealed).toBe(true);
    expect(beer!.data.fill).toBe(1);
    expect(beersLeft(n.things)).toBe(left0 - 1);
    n.go("left", [top[0], top[1] + 0.25, top[2]], 30, 0.6);
    n.step(5);
    expect(n.rows.filter((r) => r.cue === "beer.take").length).toBe(1);
    expect(n.world.hands.left.holds, "still in the hand, lifted").toBe(id);
    expect(n.things.list.filter((t) => t.kind === "beer_bottle" && t.data.from === c.id).length, "one beer made").toBe(1);
  });
});
