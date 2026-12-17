// B9963: a fold or a show is already in the game when Sal goes to
// collect or read the cards. It mustn't take the purchase out of his hand.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type ManState } from "../src/core/world";
import { SERVE_PUSH_TICKS } from "../src/scenes/sal/built/serve";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem } from "../src/scenes/sal/puppet/system";
import { serveOrder, serveWayOf } from "../src/scenes/table/bought";
import { setTable } from "../src/scenes/table/setup";

const clock = clockNumbers(config);
const k = clock.tickHz / clock.puppetStepHz;
const request = (action: string) => ({ action, args: ["Donnie"], must: true });
const call = { action: "call for the cards", must: true };
const draw = { action: "deal the draw", args: ["You", 3], must: true };

function reaching(clip: boolean, item: string) {
  const w = emptyWorld(config, 3);
  setTable(w.things);
  const ctx = { config, clock, random: createRandom(3), mode: "capture" as const };
  const sys = makeManSystem(CHARACTERS.Sal, {
    places: false, businessMayBegin: () => false,
    clipSteps: clip ? s => ["take a fold", "read a hand"].includes(s.action) ? 15 : null : undefined,
  });
  sys.init(w, ctx);
  const sal = w.men.Sal;
  const step = (t: number, ...requests: ManState["inbox"]) => {
    w.tick = t - 1;
    sal.inbox.push(...requests);
    sys.step(w, stillInputs(w.tick, config), w.tick, ctx);
    w.game.happenings.length = 0;
  };
  const uid = "bought.22", since = 10;
  w.shop.serve = { uid, item, phase: "reaching_under", since: 0 };
  step(k);
  expect(sal.action).toBe("serve");
  return { w, sal, step, uid, item, since };
}

function setup(clip: boolean, slide = true) {
  const { w, sal, step, uid, item, since } = reaching(clip, "dice");
  const [die] = serveOrder(w.things, uid, item, since, since, clock);
  const way = serveWayOf(w.things.list, die)!;
  if (way.byFloor) throw Error("The dice did not go over the table");
  if (slide) w.shop.serve = { uid, item, phase: "sliding", since };
  const push = way.downTick + SERVE_PUSH_TICKS;
  const free = (Math.floor(push / k) + 1) * k;
  expect(free).toBeLessThan(way.restTick);
  return { w, sal, step, free, since, push };
}

for (const action of ["take a fold", "read a hand"]) {
  it.each([false, true])(`${action} waits for the last push, not for the arm's return (clip: %s)`, clip => {
    const { sal, step, free, push } = setup(clip);
    expect(push % k).toBe(0); // exercise the exact contact boundary
    const first = 4 * k;
    const normal = setup(clip, false);
    normal.step(first, request(action));
    expect([normal.sal.action, normal.sal.actionSince]).toEqual([action, first]);
    const due = normal.sal.busyUntil;
    const duration = normal.sal.actionUntil - first;
    step(first, request(action));
    expect(sal.action).toBe("serve");
    expect(sal.busyUntil).toBe(due);
    expect(sal.queue.map(o => o.action)).toEqual([action]);
    for (let t = first + k; t < free; t += k) {
      step(t, { action: "puff his cigar" });
      expect([sal.action, sal.actionSince, sal.busyUntil]).toEqual(["serve", k, due]);
    }
    step(free, call);
    expect([sal.action, sal.args, sal.actionSince, sal.actionUntil]).toEqual([action, ["Donnie"], free, free + duration]);
    expect(sal.busyUntil).toBe(due);
    expect(sal.queue.map(o => o.action)).toEqual([call.action]);
    for (let t = free + k; t < free + duration; t += k) {
      step(t);
      expect([sal.action, sal.actionSince]).toEqual([action, free]);
    }
    step(free + duration);
    expect([sal.action, sal.actionSince, sal.queue]).toEqual([call.action, free + duration, []]);
  });

  it(`${action} on the last push: keeps the unelapsed wait; no fresh order is needed`, () => {
    const { sal, step, free, push } = setup(false);
    const normal = setup(false, false);
    normal.step(push, request(action));
    step(push, request(action));
    expect(sal.action).toBe("serve");
    step(free);
    expect([sal.action, sal.actionSince, sal.busyUntil, sal.queue]).toEqual([action, free, normal.sal.busyUntil, []]);
  });

  it(`${action} after release is immediate even while the dice are moving`, () => {
    const { sal, step, free } = setup(false);
    step(free, request(action));
    expect([sal.action, sal.actionSince, sal.queue]).toEqual([action, free, []]);
  });
}

it("keeps a prior draw in front of a later fold and an order at release", () => {
  const { sal, step, free } = setup(false);
  step(4 * k, draw);
  step(5 * k, request("take a fold"));
  expect(sal.action).toBe("serve");
  step(free, call);
  expect([sal.action, sal.args, sal.actionSince]).toEqual([draw.action, draw.args, free]);
  expect(sal.queue.map(o => o.action)).toEqual(["take a fold", call.action]);
});

it("a cancelled delivery lets the already ordered reaction go on the next step", () => {
  const { sal, step, w } = setup(false);
  step(4 * k, request("read a hand"));
  expect(sal.action).toBe("serve");
  w.shop.serve = null;
  step(5 * k);
  expect([sal.action, sal.actionSince, sal.queue]).toEqual(["read a hand", 5 * k, []]);
});

it("a show just before the table creates the path waits with a subsequent order, once", () => {
  const { w, sal, step, item, uid, since } = reaching(false, "dice");
  w.shop.serve = { uid, item, phase: "sliding", since };
  w.game.happenings.push({ kind: "hand_shown", tick: since, hand: 1, seat: "Donnie",
    handKind: "pair", name: "pair of nines", cards: [] });
  step(since + 1);
  const heard = 3 * k;
  step(heard);
  expect(sal.action).toBe("serve");
  expect(sal.queue).toMatchObject([{ action: "read a hand", args: ["Donnie"], cardOrderedAt: heard }]);
  const [die] = serveOrder(w.things, uid, item, since, heard, clock);
  const release = serveWayOf(w.things.list, die)!.downTick + SERVE_PUSH_TICKS;
  step(heard + k, call);
  for (let t = heard + 2 * k; t <= release; t += k) {
    step(t);
    expect(sal.action).toBe("serve");
    expect(sal.queue.map(q => q.action)).toEqual(["read a hand", call.action]);
  }
  step((Math.floor(release / k) + 1) * k);
  expect([sal.action, sal.args, sal.queue.map(q => q.action)]).toEqual(["read a hand", ["Donnie"], [call.action]]);
  step(sal.actionUntil);
  expect([sal.action, sal.queue]).toEqual([call.action, []]);
});

it("a real fold during a push under the table waits until the shop ends that push", () => {
  const { w, sal, step, item, uid, since } = reaching(true, "boombox");
  const [box] = serveOrder(w.things, uid, item, since, since, clock);
  const way = serveWayOf(w.things.list, box)!;
  expect(way.byFloor).toBe(true);
  w.shop.serve = { uid, item, phase: "sliding", since };
  w.game.happenings.push({ kind: "move", tick: since, hand: 1, seat: "Vince", round: "before_draw", move: "fold",
    stacks: 0, dollars: 0, lastRaiseAllowed: false, allIn: false, raisedWhose: null,
    foldedWhenCheckWasFree: false, stacksSlidBack: 0, why: null });
  const first = 3 * k;
  const normal = setup(true, false);
  normal.step(first, { ...request("take a fold"), args: ["Vince"] });
  let t = first;
  for (; t < way.restTick; t += k) {
    step(t);
    expect([sal.action, sal.busyUntil]).toEqual(["serve", normal.sal.busyUntil]);
    expect(sal.queue).toMatchObject([{ action: "take a fold", args: ["Vince"], cardOrderedAt: first }]);
  }
  expect(t).toBeGreaterThan(way.downTick + SERVE_PUSH_TICKS);
  w.shop.serve = null;
  step(t);
  expect([sal.action, sal.actionSince, sal.args, sal.queue]).toEqual(["take a fold", t, ["Vince"], []]);
  expect(sal.busyUntil).toBe(normal.sal.busyUntil);
});

it("on leaving the hand, cancel only the player's pending replacements", () => {
  const { w, step, sal, free } = setup(false);
  step(4 * k, draw);
  step(5 * k, request("take a fold"));
  w.game.view = { order: [], seats: { You: { inHand: false, folded: true } } } as never;
  step(6 * k);
  expect(sal.queue.map(q => q.action)).toEqual(["take a fold"]);
  step(free);
  expect([sal.action, sal.args, sal.queue]).toEqual(["take a fold", ["Donnie"], []]);
});
