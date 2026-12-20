import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { InputSource, Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, clamp01, dist, lerp3, qSlerp, sub } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { grabNear, homeOf } from "../../src/scenes/table/queries";
import { isFree, SIM } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

const hz = config.clock.tickHz;
const deadline = Math.round(hz * config.shop.returnSeconds);
const id = "house_card";
const live = () => startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
beforeAll(async () => { await readTheList(); });

it("returns the same menu from first exit before, during and after the draw in a live hand (§7)", () => {
  const { engine, setSource, set } = live();
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let stroke: { tick: number; start: Vec3; wind: Vec3 } | undefined;
  setSource({
    name: "scripted",
    at(tick, world) {
      const v = hands.at(tick, world);
      if (stroke) {
        // After the draw send a hard forward throw, not a target, velocity or release
        // on the thing. Open on the eighth 50 mm step; follow through and withdraw.
        const k = tick - stroke.tick;
        const h = v.hands.left;
        const p = k < 30 ? lerp3(stroke.start, stroke.wind, (k + 1) / 30)
          : k < 40 ? add(stroke.wind, [0, 0, -(k - 29) * 0.05])
          : lerp3(add(stroke.wind, [0, 0, -0.5]), h.wrist.p, Math.min(1, (k - 39) / 30));
        h.wrist = { p, q: h.wrist.q };
        if (k >= 37) {
          h.holds = null;
          h.pinch = 0;
          h.curl = [0, 0, 0, 0, 0];
        }
      }
      return v;
    },
  });
  const menu = () => w.things.list.find(t => t.id === id)!;
  const events: GameEvent[] = [];
  const step = () => {
    engine.step(1);
    events.push(...w.game.happenings);
  };
  const view = () => w.game.view!;
  const myCards = () => w.things.list.filter(t => t.kind === "card" && t.owner === "You");
  const pieces = () => ({
    cards: myCards().map(t => [t.id, t.data.rank, t.data.suit, t.data.slot, t.heldBy, t.where]),
    pot: potOf(w.things).map(t => t.id).sort(),
    dollars: view().seats.You.dollars, middle: view().potDollars,
    dealt: view().seats.You.cards.map(c => c.rank + c.suit),
  });
  const total = () => Object.values(view().seats).reduce((s, seat) => s + seat.dollars, view().potDollars);
  const thrown: string[] = [];
  const toss = (stage: string) => {
    const card = menu();
    const [x, z] = homeOf(w.things, card)!.at;
    const before = pieces();
    expect(before.cards).toHaveLength(5);
    expect(before.cards.map(([, rank, suit]) => `${rank}${suit}`).sort()).toEqual([...before.dealt].sort());
    expect(before.middle).toBeGreaterThan(0);
    const hard = stage === "after_draw";
    hands.add([{ do: "take", hand: "left", thing: id }]);
    if (!hard) hands.add([{ do: "toss", hand: "left", toward: [-1.4, 1.1] }, { do: "rest", hand: "left" }]);
    let held = -1, release = -1, edge = -1, reach = -1, home = -1, speed = 0;
    const returns: [number, string | undefined | null][] = [];
    const start = w.tick;
    for (let k = 0; k < 600; k++) {
      const wrist = w.hands.left.wrist.p;
      step();
      const t = menu();
      if (t !== card || w.things.list.filter(g => g.id === id || g.kind === id).length !== 1)
        throw Error(`${stage} tick ${w.tick}: lost, replaced or duplicated house card`);
      if (w.game.pending?.actor !== "You" || view().stage !== stage || JSON.stringify(pieces()) !== JSON.stringify(before))
        throw Error(`${stage} tick ${w.tick}: interrupted player prompt or changed cards, pot or funds`);
      if (held < 0 && t.heldBy === "left") held = w.tick;
      if (held < 0) continue;
      if (hard && !stroke && hands.idle() && release < 0) {
        const at = hands.at(w.tick, w).hands.left.wrist.p;
        stroke = { tick: w.tick, start: at, wind: add(at, sub([-0.095, 0.94, 0.295], t.p)) };
      }
      // Count even a crossing while still held. Never start at sleep or at came_back.
      if (edge < 0 && Math.hypot(t.p[0], t.p[2]) > TABLE.radius) edge = w.tick;
      if (reach < 0 && !insideReach([t.p[0], t.p[2]])) reach = w.tick;
      if (release < 0 && !t.heldBy) {
        release = w.tick;
        speed = dist(wrist, w.hands.left.wrist.p) * hz;
      }
      for (const e of w.things.happened) if (e.id === id && e.what === "came_back") returns.push([w.tick, e.on]);
      if (stroke && w.tick >= stroke.tick + 75) {
        stroke = undefined;
        hands.add([{ do: "drop", hand: "left" }, { do: "rest", hand: "left" }]);
      }
      if (release >= 0 && t.asleep && isFree(t) && t.where === "table" && Math.hypot(t.p[0] - x, t.p[2] - z) <= 0.001 &&
          insideReach([t.p[0], t.p[2]]) && grabNear(w.things, t.p) === id) {
        if (home < 0) home = w.tick;
      } else home = -1;
      if (!stroke && hands.idle() && home >= 0 && w.tick - home >= 10) break;
    }
    const first = Math.min(...[edge, reach].filter(t => t >= 0));
    console.log({ stage, start, held, edge, reach, release, speed, returns, rule: card.data.letGoRule, home, elapsed: home - first, deadline });
    expect(held).toBeGreaterThan(start);
    expect(release).toBeGreaterThan(held);
    expect(Number.isFinite(first)).toBe(true);
    if (hard) {
      expect(reach).toBeGreaterThan(held);
      expect(speed).toBeGreaterThan(2.5);
      expect(speed).toBeLessThanOrEqual(SIM.letGoSpeed);
    } else expect(edge).toBeGreaterThan(held);
    expect(home).toBeGreaterThan(release);
    expect.soft(home - first, stage).toBeLessThanOrEqual(deadline);
    expect(card.owner).toBe("You");
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
    expect(worthOf(moneyOf(w.things, "You"))).toBe(view().seats.You.stacks);
    expect(set.shop.engine().recovery.displaced.filter(d => d.id === id)).toEqual([]);
    thrown.push(stage);
  };
  let answered = -1;
  let startingDollars = -1;
  while (w.tick < 16_000 && !events.some(e => e.kind === "hand_ended")) {
    step();
    const pending = w.game.pending;
    if (!hands.idle() || pending?.actor !== "You" || answered === w.game.stepNumber) continue;
    const stage = view().stage;
    if (pending.what === "ante") startingDollars = total();
    if (["before_draw", "draw", "after_draw"].includes(stage) && !thrown.includes(stage)) toss(stage);
    const stacks = pending.what === "ante" ? config.game.anteStacks : pending.what === "turn" ? view().toCallStacks : 0;
    const steps = scriptFor(config, tablePort, w, stacks ? { do: "push_stacks", stacks }
      : pending.what === "show" ? { do: "show" } : { do: "knock" }, w.hands.right.holds === "fan.You");
    answered = w.game.stepNumber;
    hands.add(steps!);
  }
  expect(thrown).toEqual(["before_draw", "draw", "after_draw"]);
  expect(events.filter(e => ["money_spent", "move_refused"].includes(e.kind))).toEqual([]);
  expect(w.shop.bought).toHaveLength(0);
  expect(events.filter(e => ["pot_ended", "pot_pushed", "hand_ended"].includes(e.kind)).map(e => e.kind))
    .toEqual(["pot_ended", "pot_pushed", "hand_ended"]);
  const end = events.find(e => e.kind === "hand_ended")!;
  expect(Object.values(end.dollarsAfter).reduce((a, b) => a + b, 0)).toBe(startingDollars);
  console.log("hand ended", end.tick, end.dollarsAfter);
}, 120_000);

it("a missed grip beyond reach gets one named handback, timed from the first crossing, not pickup", () => {
  // Same open-hand sweep as shop.section7-joined. Here also require the identical
  // menu to be available to a new grip and measure the lift separately.
  const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let sweep = -1;
  const input: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const inputs = hands.at(tick, world);
      const k = tick - sweep;
      if (sweep < 0 || k >= 55) return inputs;
      const h = inputs.hands.left;
      const f = clamp01((k - 16) / 12);
      const u = Math.min(clamp01(k / 16), clamp01((55 - k) / 21));
      h.wrist = {
        p: lerp3(h.wrist.p, [-0.004 + 0.192 * f, 0.759, 0.502 - 0.387 * f], u),
        q: qSlerp(h.wrist.q, [0, 0, 0, 1], u),
      };
      h.curl = [0, 0, 0, 0, 0];
      h.pinch = 0;
      delete h.holds;
      return inputs;
    },
  };
  setSource(input);
  const thing = (name: string) => w.things.list.find(t => t.id === name)!;
  const step = () => {
    engine.step(1);
    if (w.game.happenings.some(e => e.kind === "money_spent")) throw Error("unexpected debit");
  };
  for (let k = 0; k < 20; k++) step();
  hands.add([{ do: "take", hand: "right", thing: "dice.0" }, { do: "put", hand: "right", at: [0.31, 0.338] }, { do: "rest", hand: "right" }]);
  let lifted = false;
  for (let k = 0; k < 370; k++) {
    step();
    const die = thing("dice.0");
    if (die.heldBy === "right") lifted = true;
    if (lifted && hands.idle() && die.asleep) break;
  }
  expect(lifted && hands.idle() && thing("dice.0").asleep).toBe(true);
  hands.add([{ do: "take", hand: "right", thing: "ranking_card" }]);
  for (let k = 0; k < 400; k++) {
    step();
    if (hands.idle() && thing("ranking_card").heldBy === "right") break;
  }
  expect(thing("ranking_card").heldBy).toBe("right");
  const card = thing(id);
  const [x, z] = homeOf(w.things, card)!.at;
  expect(card.asleep && insideReach([card.p[0], card.p[2]])).toBe(true);
  sweep = w.tick;
  let outside = -1, back = -1;
  const pickups: { tick: number; man: string | undefined | null }[] = [];
  for (let i = 0; i < 300 + deadline; i++) {
    step();
    expect(card.heldBy).toBeNull();
    expect(thing(id)).toBe(card);
    if (outside < 0 && (Math.hypot(card.p[0], card.p[2]) > TABLE.radius || !insideReach([card.p[0], card.p[2]]))) outside = w.tick;
    for (const e of w.things.happened) if (e.id === id && e.what === "came_back") {
      expect(insideReach([e.at[0], e.at[2]])).toBe(false);
      pickups.push({ tick: w.tick, man: e.on });
    }
    if (outside >= 0 && card.where === "table" && card.asleep && isFree(card) &&
        Math.hypot(card.p[0] - x, card.p[2] - z) < 0.001 && grabNear(w.things, card.p) === id) {
      if (back < 0) back = w.tick;
    } else back = -1;
    if (back >= 0 && w.tick - back >= 10) break;
  }
  console.log({ sweep, outside, pickups, back, elapsed: back - outside, deadline });
  expect(outside).toBeGreaterThan(sweep);
  expect(pickups).toHaveLength(1);
  expect(["Vince", "Sal", "Donnie"]).toContain(pickups[0].man);
  expect(pickups[0].tick).toBeGreaterThanOrEqual(outside);
  expect(back).toBeGreaterThan(pickups[0].tick);
  expect(back - outside).toBeLessThanOrEqual(deadline);
  expect(w.things.list.filter(t => t.kind === id || t.id === id)).toEqual([card]);
  expect(card.owner).toBe("You");
}, 30_000);

it("synthetic no-man recovery waits for the first hidden-home tick; this is not a physical displacement", () => {
  const { engine, set } = live();
  const shop = set.shop.engine();
  const key = "synthetic.house";
  const row = shop.displaceObject(key, "house card", { manCanReach: false, homeInView: true })!;
  for (let k = 0; k < deadline + 5; k++) {
    engine.step(1);
    expect(row.returned).toBe(false);
    expect(row.returnedAtTick).toBeNull();
    expect(shop.recovery.displaced).toContain(row);
    expect(shop.recovery.returnedLog.some(d => d.id === key)).toBe(false);
  }
  const hidden = shop.tick;
  shop.setProtectedHomeInView(key, false);
  expect(row.returned).toBe(false);
  engine.step(1);
  const returned = shop.recovery.returnedLog.filter(d => d.id === key);
  console.log({ deadline, hidden, returned });
  // ShopEngine.step advances its tick before evaluating recovery.
  expect(shop.tick).toBe(hidden + 1);
  expect(returned).toEqual([expect.objectContaining({ returnedAtTick: hidden + 1, returnedBy: "out_of_view" })]);
  expect(shop.recovery.displaced).not.toContain(row);
});
