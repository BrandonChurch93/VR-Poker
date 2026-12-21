// B15964: same approach geometry as B14556, but no left close and no paper row.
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
import { grabbable, gripPointOf, HAND, isMans, reachOf } from "../../src/scenes/table/queries";
import { HAND_LENGTH_M } from "../../src/shop/hears";

it.each(["blocked", "clear"])("Donnie's glass: a single right pinch, %s approach", route => {
  const blocked = route === "blocked";
  const lean: Vec3 = [0.03, -0.085, -0.415];
  const n = startNight({ preset: "hand.ante", seed: 8, mode: "live", byHands: true });
  const { engine, set: { shop } } = n;
  const w = engine.world;
  const first = stillInputs(0, config);
  const ready = () => w.game.pending?.actor === "You" && w.game.pending.what === "ante";
  for (let i = 0; i < 6000 && !ready(); i++) engine.step(1);
  engine.step(45);
  expect(ready()).toBe(true);
  const glass = w.things.list.find(t => t.id === "glass.Donnie")!;
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  const top = (man: string) => w.things.list.filter(t => t.kind === "stack" && t.owner === man && t.where === "table" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1] || Math.abs(b.p[0]) - Math.abs(a.p[0]))[0]!;
  const start = w.tick, close = start + 75;
  const aim = { left: add(top("Vince").p, [0, 0.062, 0.03]), right: add(glass.p, [-0.01, 0.095, 0.116]) };
  n.setSource(controllerHands(tick => {
    const u = Math.min(1, Math.max(0, (tick - start - 9) / 55));
    const hand = (side: HandSide): ControllerState => {
      const p = lerp3(first.hands[side].wrist.p, aim[side], u);
      const lift = !blocked && side === "right"
        ? 0.335 * Math.min(1, (1 - u) / 0.4) : 0.12 * Math.cos(Math.PI * u / 2);
      p[1] += lift * Math.min(1, (tick - start) / 9);
      return { grip: { p: sub(p, GRIP_TO_WRIST), q: [0, 0, 0, 1] }, trigger: Number(side === "right" && tick >= close), squeeze: 0 };
    };
    return { head: { ...first.head, p: add(first.head.p, scale(lean, u)) }, left: hand("left"), right: hand("right") };
  }, first));
  expect(w.shop.temper).toMatchObject({ Vince: 0, Donnie: 0 });
  const owners = () => w.things.list.filter(t => ["stack", "roll", "bill", "card"].includes(t.kind)).map(t => [t.id, t.owner]);
  const balances = () => [w.game.view!.potDollars, ...Object.values(w.game.view!.seats).map(s => s.dollars)];
  const owned = owners(), money = balances();
  const count = shop.dispatchedEvents().length;
  const rows: string[] = [], closes: string[] = [], held: string[] = [];
  const guards = new Map<string, { first: number; cue?: number; since?: number; event?: string }>();
  const step = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
  const turn = () => [w.game.pending?.actor, w.game.pending?.what];
  const initialTurn = turn();
  const measure = () => {
    const hand = w.hands.right, p = gripPointOf(hand.wrist);
    const targets = w.things.list.filter(t => t.where !== "away" && t.heldBy === null && isMans(t));
    const options = grabbable(w.things, p);
    const gap = reachOf(glass, p);
    const other = targets.filter(t => t !== glass && (reachOf(t,p) <= HAND.grabRadiusM ||
      (t.kind === "glass" && dist(hand.wrist.p,t.p) <= HAND_LENGTH_M))).map(t => t.id);
    return { tick: w.tick - 1, pinch: engine.lastInputs!.hands.right.pinch, tracked: hand.tracked,
      input: engine.lastInputs!.hands.right.wrist, real: w.hands.more.right.real, wrist: hand.wrist,
      p, glass: glass.p, bottle: bottle.p, wristGap: dist(hand.wrist.p, glass.p), gap,
      bottleGap: reachOf(bottle, p), options, other, winner: options.filter(g => g.distance < gap).map(g => g.id) };
  };
  const samples: ReturnType<typeof measure>[] = [];
  let arm = 0, leaned = 0;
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
    }
    if (Math.abs(tick - close) <= 1) samples.push(structuredClone(measure()));
    for (const r of w.things.happened) if (r.what === "grabbed") rows.push(r.id + ":" + r.on + "@" + tick);
  }
  const events = shop.dispatchedEvents().slice(count).map(e => e.event + "@" + e.dispatchedTick);
  const seen = shop.heardByHands().filter(h => h.tick >= start).map(h => h.what + "@" + h.tick);
  console.log(JSON.stringify({ route, samples, closes, held, rows, events, seen, guards: [...guards],
    arm, armLimit: BOUND.armM, leaned, leanLimit: MOUSE_LEAN.mostM, temper: w.shop.temper,
    money, end: balances(), initialTurn, finalTurn: turn(), ownersChecked: owned.length }));
  expect(held).toEqual([]);
  expect(leaned).toBeLessThanOrEqual(MOUSE_LEAN.mostM);
  expect(arm).toBeLessThanOrEqual(BOUND.armM);
  expect(closes).toEqual(["right@" + close]);
  expect(samples.map(s => s.pinch)).toEqual([0, 1, 1]);
  expect(samples.every(s => s.tracked)).toBe(true);
  const at = samples[1]!;
  expect(at.tick).toBe(close);
  expect(at.wristGap).toBeLessThanOrEqual(HAND_LENGTH_M);
  expect(at.gap).toBeLessThanOrEqual(HAND.grabRadiusM);
  expect(at.other).toEqual([]);
  expect(at.winner).toEqual(blocked ? ["whiskey_bottle"] : []);
  if (blocked) expect(at.bottleGap).toBeLessThan(at.gap);
  expect(rows).toEqual(blocked ? [] : ["glass.Donnie:Donnie@" + close]);
  expect(glass).toMatchObject({ owner: "Donnie", heldBy: null });
  const event = "hands.grab.glass.donnie";
  expect.soft(events).toEqual(blocked ? [] : [event + "@" + close]);
  expect.soft(seen).toEqual(blocked ? [] : ["grab.Donnie@" + close]);
  expect.soft(w.shop.temper).toMatchObject({ Vince: 0, Donnie: blocked ? 0 : 1 });
  expect.soft([...guards.keys()]).toEqual(blocked ? [] : ["glass.donnie"]);
  if (!blocked) {
    const g = guards.get("glass.donnie")!;
    expect(g.event).toBe(event);
    expect(g.first).toBe(g.since! + step);
  }
});
