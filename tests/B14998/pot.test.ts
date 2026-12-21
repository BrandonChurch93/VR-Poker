import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, lerp3, norm, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { carryPose, graspPose, restPose } from "../../src/hands/poses";
import { shoulderOf } from "../../src/hands/sleeve";
import { GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { LINE } from "../../src/scenes/table/layout";
import { usePieces, USES_LOOK } from "../../src/shop/uses";

// Buy and ante are presses. Only controller samples change from the deal until
// the explicit check after recovery. No edit to any thing or to the game.
it("a held string over the pot edge jolts row, bankroll and pot on one open turn", () => {
  const night = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world, init = stillInputs(0, config);
  const wrist: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean: Vec3 = [0, 0, 0];
  const hand = (s: HandSide) => {
    const { p, q } = wrist[s];
    return { joints: null, grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({ head: { ...init.head, p: add(init.head.p, lean) }, left: hand("left"), right: hand("right") }), init);
  const setup: string[] = ["shop.buy:firecrackers"];
  night.setSource({ name: "scripted", at: (t, world) => ({ ...xr.at(t, world), presses: setup.splice(0) }) });
  const player = () => w.game.view!.seats.You;
  const mine = () => moneyOf(w.things, "You");
  const pot = () => potOf(w.things);
  const row = () => w.things.list.filter(t => t.kind === "card" && t.owner === "You");
  const events = night.set.game.night()!.events;
  const wait = (done: () => boolean) => {
    while (!done() && w.tick < 14000) engine.step(1);
    expect(done(), JSON.stringify([w.tick, w.game.pending, w.shop.bought])).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante" && w.shop.bought.length === 1);
  setup.push('move:{"do":"push_stacks","stacks":1}');
  wait(() => w.game.view?.stage === "before_draw" && w.game.pending?.actor === "You" && row().length === 5);
  night.setSource(xr);
  engine.step(300);
  const string = w.things.list.find(t => t.kind === "firecrackers" && t.id.startsWith("bought"))!;
  const lighter = w.things.list.find(t => t.id === "lighter")!;
  const turn = w.game.stepNumber, start = events.length;
  const snapshot = () => JSON.stringify([w.game.stepNumber, w.game.pending, player().cards, player().dollars, w.game.view!.potDollars]);
  const original = snapshot();
  const jolts: unknown[] = [];
  const step = (n: number) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      if (snapshot() !== original || engine.lastInputs!.presses.length) throw Error(JSON.stringify([w.tick, original, snapshot()]));
      for (const j of w.shop.jolt ?? []) jolts.push([w.tick, j.p, string.heldBy, lighter.heldBy]);
    }
  };
  const move = (s: HandSide, to: Pose, n: number, target = lean) => {
    const from = wrist[s], base = lean;
    for (let i = 1; i <= n; i++) {
      lean = lerp3(base, target, i / n);
      wrist[s] = { p: lerp3(from.p, to.p, i / n), q: qSlerp(from.q, to.q, i / n) };
      step(1);
    }
  };
  const take = (s: HandSide, id: string) => {
    const g = graspPose(s, config, tablePort.shape(w, id)!), shoulder = shoulderOf(s, config);
    const body = scale(norm(sub(g.p, shoulder)), Math.max(0, dist(g.p, shoulder) - 0.5));
    move(s, { ...g, p: add(g.p, [0, 0.11, 0]) }, 45, body);
    move(s, g, 12);
    step(5);
    squeeze[s] = 1;
    step(24);
    expect(w.hands[s].holds, JSON.stringify([s, id, g.p, body, string.p, lighter.p])).toBe(id);
    move(s, { ...g, p: add(g.p, [0, 0.19, 0]) }, 22);
  };
  take("left", string.id);
  take("right", lighter.id);
  const aim: Vec3 = [-0.034, 1.01, 0.233];
  move("left", carryPose("left", config, tablePort.shape(w, string.id)!, aim), 55, [-0.085, 0, -0.34]);
  move("right", carryPose("right", config, tablePort.shape(w, lighter.id)!, add(aim, [0.074, 0, 0])), 48);
  step(10);
  const tracked = [...row(), ...mine(), ...pot()].map(t => ({
    t, id: t.id, spot: t.data.spot, owner: t.owner, p: [...t.p] as Vec3, up: 0, max: 0, flight: -1, settled: -1,
  }));
  expect([row().length, mine().length, pot().length]).toEqual([5, 13, 4]);
  expect([string.heldBy, lighter.heldBy]).toEqual(["left", "right"]);
  expect([player().dollars, w.game.view!.potDollars]).toEqual([170, 40]);
  const flashes = new Map<string, number>();
  console.log(JSON.stringify({ original, turn, at: w.tick, string: string.p, lighter: lighter.p,
    held: [string.heldBy, lighter.heldBy], pieces: tracked.map(b => [b.id, b.spot, b.p]) }));
  trigger.right = 1;
  for (let i = 0; i < 1200; i++) {
    step(1);
    usePieces(w, w.tick, name => {
      if (name.startsWith("shop.firecrackers.pop.") && name.endsWith(".light") && !flashes.has(name)) flashes.set(name, w.tick);
    });
    if (i === 30) trigger.right = 0;
    for (const b of tracked) {
      const { t } = b;
      if (t.owner !== b.owner || t.data.spot !== b.spot || t.where === "away") throw Error(JSON.stringify([w.tick, b]));
      b.max = Math.max(b.max, dist(b.p, t.p));
      if (i < 6) {
        b.up = Math.max(b.up, t.p[1] - b.p[1]);
        if (t.where === "air" && b.flight === -1) b.flight = w.tick;
      }
      if (b.flight !== -1 && t.asleep && t.where === "table" && b.settled === -1 && (b.spot === "pot" || dist(t.p, b.p) <= 0.005)) b.settled = w.tick;
    }
  }
  const jumped = tracked.filter(b => b.flight !== -1);
  const paid = events.filter(e => e.kind === "money_spent");
  const used = events.filter(e => e.kind === "thing_done" && e.name === "use.firecrackers.string");
  console.log(JSON.stringify({ paid, used, jolts, flashes: [...flashes.values()], now: w.tick, original, final: snapshot(),
    jumps: tracked.map(({ t, id, spot, up, max, flight, settled, p }) => [id, spot, flight, up, max, settled, t.where, dist(t.p, p)]) }));
  expect(jolts).toHaveLength(1);
  expect(flashes.size).toBe(USES_LOOK.stringPops);
  expect(used).toHaveLength(1);
  expect(paid).toMatchObject([{ what: "firecrackers", dollars: 20 }]);
  expect(events.slice(start).filter(e => ["move", "move_refused", "money_spent", "ante_paid", "cards_swapped"].includes(e.kind))).toEqual([]);
  for (const spot of ["row", "pile", "pot"]) expect(jumped.some(b => b.spot === spot && b.up > 0), spot).toBe(true);
  expect(new Set(jumped.map(b => b.flight)).size).toBe(1);
  expect(jumped.filter(b => b.settled === -1).map(b => b.id)).toEqual([]);
  for (const b of tracked) {
    expect([b.t.where, b.t.asleep], b.id).toEqual(["table", true]);
    if (b.spot !== "pot") expect(dist(b.t.p, b.p), b.id).toBeLessThanOrEqual(0.005);
    else expect(Math.hypot(b.t.p[0], b.t.p[2]), b.id).toBeLessThan(LINE.potDiscRadius);
  }
  expect(worthOf(mine())).toBe(player().stacks);
  expect(worthOf(pot())).toBe(w.game.view!.potStacks);
  expect(w.game.pending?.actor).toBe("You");
  expect(w.game.stepNumber).toBe(turn);
  const check = w.tick;
  night.setSource({ name: "scripted", at: (t, world) => ({ ...xr.at(t, world), presses: ['move:{"do":"knock"}'] }) });
  engine.step(1);
  console.log(JSON.stringify({ check, result: w.game.happenings.map(e => e.kind === "move" ? [e.tick, e.seat, e.move, e.dollars] : e.kind) }));
  expect(w.game.happenings.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([{ tick: check, move: "check", dollars: 0 }]);
}, 45000);
