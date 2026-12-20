// B14556: two real controller closes over guarded things at the unpaid ante.
// No world writes, shop presses, game commands, assigned holds or fabricated table rows.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { HAND_SIDES, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, scale, sub } from "../../src/hands/math";
import { BOUND } from "../../src/hands/reach";
import { shoulderOf } from "../../src/hands/sleeve";
import { controllerHands, GRIP_TO_WRIST, type ControllerState } from "../../src/hands/sources/controllers";
import { MOUSE_LEAN } from "../../src/hands/sources/mouse";
import { guardPoseAt } from "../../src/scenes/men/guardplay";
import { grabbable, gripPointOf, HAND, reachOf } from "../../src/scenes/table/queries";
import { HAND_LENGTH_M } from "../../src/shop/hears";

function play(left: number | null, right: number | null, layout: "glass first" | "money first" | "near paper" | "obstructed" = "glass first") {
  const mirrored = layout === "money first" || layout === "obstructed";
  const lean: Vec3 = mirrored ? [0.03, -0.085, -0.415] : [-0.034, -0.086, -0.438];
  const n = startNight({ preset: "hand.ante", seed: 8, mode: "live", byHands: true });
  const { engine, set: { shop } } = n;
  const w = engine.world;
  const first = stillInputs(0, config);
  const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
  for (let i = 0; i < 6000 && !ready(); i++) engine.step(1);
  engine.step(45);
  expect(ready()).toBe(true);
  const glass = w.things.list.find(t => t.id === (mirrored ? "glass.Donnie" : "glass.Vince"))!;
  const top = (man: string) => w.things.list.filter(t => t.kind === "stack" && t.owner === man && t.where === "table" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1] || Math.abs(b.p[0]) - Math.abs(a.p[0]))[0]!;
  const target = { left: layout === "glass first" ? glass : top("Vince"), right: mirrored ? glass : top("Donnie") };
  const start = w.tick;
  const at = { left: left === null ? Infinity : start + 75 + left, right: right === null ? Infinity : start + 75 + right };
  const aim = {
    left: add(target.left.p, layout === "glass first" ? [0, 0.095, 0.1] : [0, 0.062, 0.03]),
    right: add(target.right.p, mirrored ? [-0.01, 0.095, 0.116] : [0, 0.045, 0.08]),
  };
  n.setSource(controllerHands(tick => {
    const u = Math.min(1, Math.max(0, (tick - start - 9) / 55));
    const hand = (side: HandSide): ControllerState => {
      const p = lerp3(first.hands[side].wrist.p, aim[side], u);
      // The ordinary low arc meets the bottle on the way to Donnie's glass. Keep that
      // obstruction as a control; lift over it before coming down in the mirrored pair.
      const lift = layout === "money first" && side === "right"
        ? 0.335 * Math.min(1, (1 - u) / 0.4) : 0.12 * Math.cos(Math.PI * u / 2);
      p[1] += lift * Math.min(1, (tick - start) / 9);
      return { grip: { p: sub(p, GRIP_TO_WRIST), q: [0, 0, 0, 1] }, trigger: Number(tick >= at[side]), squeeze: 0 };
    };
    return { head: { ...first.head, p: add(first.head.p, scale(lean, u)) }, left: hand("left"), right: hand("right") };
  }, first));
  expect(w.shop.temper).toMatchObject({ Vince: 0, Donnie: 0 });
  const owners = () => w.things.list.filter(t => ["stack", "roll", "bill", "card"].includes(t.kind)).map(t => [t.id, t.owner]);
  const balances = () => [w.game.view!.potDollars, ...Object.values(w.game.view!.seats).map(s => s.dollars)];
  const owned = owners(), money = balances();
  const count = shop.dispatchedEvents().length;
  const rows: string[] = [], closes: string[] = [], gaps: number[] = [], held: string[] = [];
  const guards = new Map<string, { first: number; cue?: number; since?: number; event?: string }>();
  const step = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
  let obstruction: string | undefined;
  let arm = 0, leaned = 0, glassDistance = Infinity;
  for (let i = 0; i < 120; i++) {
    const tick = w.tick;
    engine.step(1);
    expect(ready()).toBe(true);
    expect(engine.lastInputs!.presses).toEqual([]);
    expect(w.hands.moves.filter(m => m.do !== "thing")).toEqual([]);
    expect(owners()).toEqual(owned);
    expect(balances()).toEqual(money);
    for (const man of ["Vince", "Donnie"] as const) {
      const pose = guardPoseAt(w, man, w.tick, step);
      const g = w.men[man].gesture;
      if (pose && g && !guards.has(pose.id)) guards.set(pose.id, { first: w.tick, cue: g.cue, since: g.since, event: g.event });
    }
    const by = sub(w.hands.head.p, first.head.p);
    leaned = Math.max(leaned, dist(w.hands.head.p, first.head.p));
    for (const side of HAND_SIDES) {
      const h = w.hands[side];
      arm = Math.max(arm, dist(h.wrist.p, add(shoulderOf(side, config), by)));
      if (h.holds) held.push(h.holds);
      if (w.hands.more[side].closedAt !== tick) continue;
      closes.push(side + "@" + tick);
      gaps.push(reachOf(target[side], gripPointOf(h.wrist)));
      if (side === "right" && layout === "obstructed") obstruction = grabbable(w.things, gripPointOf(h.wrist))[0]?.id;
      if (side === (mirrored ? "right" : "left")) glassDistance = dist(h.wrist.p, glass.p);
    }
    for (const r of w.things.happened) if (r.what === "grabbed") rows.push(r.id + ":" + r.on + "@" + tick);
  }
  const events = shop.dispatchedEvents().slice(count).map(e => e.event + "@" + e.dispatchedTick);
  const seen = shop.heardByHands().filter(h => h.tick >= start).map(h => h.what + "@" + h.tick);
  console.log(JSON.stringify({ left, right, layout, arm, leaned, closes, held, gaps, glassDistance, rows, seen, events, guards: [...guards], obstruction, temper: w.shop.temper, money, unchangedOwners: owned.length }));
  expect(held).toEqual([]);
  expect(leaned).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect(arm).toBeLessThanOrEqual(BOUND.armM);
  if (left !== null) expect(glassDistance).toBeLessThanOrEqual(HAND_LENGTH_M);
  for (const gap of gaps) expect(gap).toBeLessThanOrEqual(HAND.grabRadiusM);
  const pressed = HAND_SIDES.filter(side => Number.isFinite(at[side])).sort((a, b) => at[a] - at[b]);
  expect(closes).toEqual(pressed.map(side => side + "@" + at[side]));
  if (layout === "obstructed") expect(obstruction).toBe("whiskey_bottle");
  const ordered = pressed.filter(side => side !== "right" || layout !== "obstructed");
  expect(rows).toEqual(ordered.map(side => target[side].id + ":" + target[side].owner + "@" + at[side]));
  expect(target.left).toMatchObject({ owner: "Vince", heldBy: null });
  expect(target.right).toMatchObject({ owner: "Donnie", heldBy: null });
  const wanted = {
    left: layout === "glass first" ? "hands.grab.glass.vince" : "hands.grab.money.vince",
    right: mirrored ? "hands.grab.glass.donnie" : "hands.grab.money.donnie",
  };
  expect.soft(events).toEqual(ordered.map(side => wanted[side] + "@" + at[side]));
  expect.soft(seen).toEqual(ordered.map(side => "grab." + target[side].owner + "@" + at[side]));
  expect.soft(w.shop.temper).toMatchObject({ Vince: Number(left !== null), Donnie: Number(right !== null && layout !== "obstructed") });
  const reactions = { left: layout === "glass first" ? "glass.vince" : "B9.07", right: mirrored ? "glass.donnie" : "B9.11" };
  expect([...guards.keys()].sort()).toEqual(ordered.map(side => reactions[side]).sort());
  for (const side of ordered) {
    const g = guards.get(reactions[side])!;
    expect(g.event).toBe(wanted[side]);
    expect(g.first).toBe(g.since! + step);
  }
}

it("two simultaneous guarded closes: Vince's glass then Donnie's top stack", () => play(0, 0));
it("glass one tick before money", () => play(0, 1));
it("money one tick before glass", () => play(1, 0));
it("one close on money, the other wrist open over the glass", () => play(null, 0));
it("one close on the glass, the other wrist open over money", () => play(0, null));
it("one close on Vince's money within wrist range of his glass is not two grabs", () => play(0, null, "near paper"));
it("mirrored pair with a shorter lean: Vince's top stack then Donnie's glass", () => play(0, 0, "money first"));
it("the same mirrored grips reached low: a nearer bottle blocks the glass row", () => play(0, 0, "obstructed"));
