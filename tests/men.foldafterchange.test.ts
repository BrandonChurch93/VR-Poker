// A dealer who is already on his feet making change cannot take Donnie's
// fold until he sits down. That must not charge the game a second wait.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type ManState } from "../src/core/world";
import { fineRollArgs } from "../src/scenes/sal/built/fine";
import { ROLL_BREAK_ACTION } from "../src/scenes/sal/built/rollbreak";
import { CHARACTERS } from "../src/scenes/sal/puppet/api";
import { makeManSystem } from "../src/scenes/sal/puppet/system";

const clock = clockNumbers(config);
const K = clock.tickHz / clock.puppetStepHz;
const order = 30096;
const departs = 30200;

const seat = (until?: number, busy: number | null = 29852, clips = false) => {
  const sys = makeManSystem(CHARACTERS.Sal, {
    places: false,
    clipSteps: clips ? s => s.action === "take a fold" ? 15 : null : undefined,
  });
  const w = emptyWorld(config, 3);
  const ctx = { config, clock, random: createRandom(3), mode: "capture" as const };
  sys.init(w, ctx);
  const sal = w.men.Sal;
  if (until !== undefined) Object.assign(sal, {
    action: ROLL_BREAK_ACTION, actionSince: 29800, actionUntil: until, busyUntil: busy,
    args: fineRollArgs(5, [-0.165, 0.767, 0.292], [0, 0.94, -0.499], [-0.3, 0.88, 0.3], [-0.3, 0.8, 0.3]),
  });
  const step = (T: number, ...asks: ManState["inbox"]) => {
    sal.inbox.push(...asks);
    w.tick = T - 1;
    sys.step(w, stillInputs(w.tick, config), w.tick, ctx);
  };
  step(order, { action: "take a fold", args: ["Donnie"], must: true });
  return { sal, step };
};

it.each([false, true])("takes the late fold once, at full length, with the on-time wait (clip steps: %s)", clips => {
  const normal = seat(undefined, null, clips).sal;
  expect(normal.busyUntil).toBe(30148);
  const { sal, step } = seat(departs, 29852, clips);
  expect(sal.queue.map(q => q.action)).toEqual(["take a fold"]);
  for (let T = order + K; T < departs; T += K) {
    step(T);
    expect([sal.action, sal.actionUntil]).toEqual([ROLL_BREAK_ACTION, departs]);
  }
  step(departs);
  const end = departs + (normal.actionUntil - order);
  expect([sal.action, sal.actionSince, sal.actionUntil]).toEqual(["take a fold", departs, end]);
  expect(sal.busyUntil).toBe(normal.busyUntil);
  // The voice ends part way through the fold. Do not cut the hands for
  // the next action, or let an optional reaction replace that action.
  step(30224, { action: "call for the cards", must: true });
  expect(sal.queue.map(q => q.action)).toEqual(["call for the cards"]);
  for (let T = 30224 + K; T < end; T += K) {
    step(T, { action: "puff his cigar" });
    expect([sal.action, sal.actionSince]).toEqual(["take a fold", departs]);
  }
  step(end);
  expect([sal.action, sal.actionSince, sal.queue]).toEqual(["call for the cards", end, []]);
  expect(sal.foldOrderedAt).toBeUndefined();
  expect(sal.busyUntil).toBe(end + 52);
});

it("charges only the unelapsed part if the roll finishes early, including a new order on that step", () => {
  const { sal, step } = seat(order + K);
  expect(sal.busyUntil).toBe(30148);
  step(order + K, { action: "call for the cards", must: true });
  expect([sal.action, sal.busyUntil, sal.actionUntil]).toEqual(["take a fold", 30148, 30148 + K]);
  expect(sal.queue.map(q => q.action)).toEqual(["call for the cards"]);
});

it.each([null, departs])("does not backdate a fold after an unrelated or paid reach (busy until %s)", busy => {
  const { sal, step } = seat(departs, busy);
  expect(sal.busyUntil).toBe(busy);
  step(departs);
  expect([sal.action, sal.busyUntil]).toEqual(["take a fold", departs + 52]);
});

it("keeps orders in sequence when another arrives on the pickup's last step", () => {
  const { sal, step } = seat(departs);
  step(departs);
  const end = sal.actionUntil;
  step(departs + K, { action: "call for the cards", must: true });
  step(end, { action: "read a hand", args: ["Vince"], must: true });
  expect([sal.action, sal.busyUntil]).toEqual(["call for the cards", end + 52]);
  expect(sal.queue.map(q => [q.action, q.args])).toEqual([["read a hand", ["Vince"]]]);
  step(sal.actionUntil);
  expect([sal.action, sal.queue, sal.foldOrderedAt]).toEqual(["read a hand", [], undefined]);
});

it("does not clear the separate wait for Sal's own cards or cut the pickup for a look", () => {
  const { sal, step } = seat(departs);
  step(order + K, { action: "look at his cards", when: "cards", must: true });
  step(departs);
  const end = sal.actionUntil;
  expect([sal.action, sal.awaits.length, sal.busyUntil]).toEqual(["take a fold", 1, departs + K]);
  for (let T = departs + K; T < end; T += K) {
    step(T);
    expect([sal.action, sal.busyUntil]).toEqual(["take a fold", T + K]);
  }
  step(end, { cards: "none" });
  expect(sal.awaits).toEqual([]);
  expect(sal.foldOrderedAt).toBeUndefined();
});
