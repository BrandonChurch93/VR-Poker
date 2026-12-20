// The dealer finishes collecting a purchase just as the game orders his
// wager. The new idle action is not the action that should move the stacks.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { TAKE_ACTION } from "../../src/scenes/sal/built/fine";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { stepsOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const own: Record<string, string> = { ante: "ante", call: "call", bet: "push a bet", raise: "raise", fold: "fold" };
const buy = (item: string, tick: number) => ({ tick, presses: ["shop.buy:" + item] });
const nights = [
  { kind: "ante", seed: 7, item: "ball", to: 1100,
    script: [{ tick: 150, presses: ["shop.card.pick"] }, buy("ball", 480)] },
  { kind: "call", seed: 1987, item: "darts", to: 2830,
    script: [buy("ball", 30), buy("darts", 2150)] },
  { kind: "raise", seed: 16, item: "dice", to: 3000,
    script: [buy("ball", 622), buy("darts", 1530), buy("dice", 2438)] },
];

beforeAll(async () => {
  console.log((await readTheList()).said);
  const seats = await seatThree("rough", true);
  const off = registerSalHandSteps(seats.men.Sal as unknown as BuiltSal, config);
  return () => { off(); seats.leave(); };
});

it.each(nights)("Sal: the unread $kind as he finishes taking the price of $item", ({ kind, seed, script, item, to }) => {
  const { engine, set } = startNight({ preset: "night.later", mode: "capture", autoplay: true, seed, script });
  const w = engine.world;
  const count = kind === "raise" ? 2 : 1;
  const debits: number[] = [];
  const targets = new Set<string>();
  const stamps = new Map<string, { since?: number; stepsNeeded: boolean }>();
  let take = -1, end = -1, ordered = -1;
  while (w.tick < to) {
    engine.step(1);
    const sal = w.men.Sal;
    // The puppet selects idle before the game orders the wager. Observe
    // the paid order while still in his hand, not just the idle pose.
    if (sal.action === TAKE_ACTION && sal.args[0] === "purchase" &&
        set.shop.engine().buying.queue.some(q => q.itemId === item && q.paid && q.phase === "taking_payment")) {
      take = sal.actionSince;
      end = sal.actionUntil;
    }
    for (const e of w.game.happenings) {
      if (e.kind === "money_spent" && e.to === "house" && e.what === item) debits.push(e.tick);
      if (e.kind !== "ante_paid" && e.kind !== "move") continue;
      if (e.seat !== "Sal" || (e.kind === "ante_paid" ? "ante" : e.move) !== kind) continue;
      expect(ordered).toBe(-1);
      ordered = e.tick;
      console.log({ item, debits, take, end, ordered, previous: sal.before });
      expect(e.stacks).toBe(count);
      expect(debits).toHaveLength(1);
      expect(debits[0]).toBeLessThanOrEqual(take);
      expect(take).toBeLessThan(end);
      expect(end).toBe(ordered);
      expect(sal.before).toMatchObject({ action: TAKE_ACTION, since: take });
      expect(w.tick).toBe(ordered + 1);
      expect(sal).toMatchObject({ action: "idle", actionSince: ordered });
      expect(sal.inbox.filter(q => q.action === kind)).toHaveLength(1);
    }

    for (const t of w.things.list) {
      const d = t.data;
      const action = own[String(d.mvKind)];
      if (!action || typeof d.mvSeat !== "string") continue;
      const key = t.id + "@" + d.mvFirst;
      const first = Number(d.mvFirst);
      let row = stamps.get(key);
      if (!row) {
        const stack = d.mvSeat === "Sal" && t.kind === "stack" && d.mvFromHand !== true;
        stamps.set(key, row = { stepsNeeded: stack });
        if (d.mvSeat === "Sal" && d.mvKind === kind) {
          expect(stack, key).toBe(true);
          expect(first).toBe(ordered + 1);
          expect(w.tick).toBe(first);
          expect(d.mvSince, key + " must wait for the unread order").toBeUndefined();
          targets.add(key);
        }
      }
      // Read every man's ante, bet, call, raise and fold, not just the target.
      if (typeof d.mvSince !== "number") continue;
      if (d.mvAction !== action || d.mvSince < first - 1 || d.mvSince >= first + K)
        throw Error(key + ": expected " + action + ", saw " + d.mvAction + " since " + d.mvSince);
      if (row.since === undefined) {
        row.since = d.mvSince;
        if (targets.has(key)) {
          expect(row.since).toBeGreaterThan(ordered);
          expect(sal).toMatchObject({ action: kind, actionSince: row.since });
          expect(sal.inbox.some(q => q.action === kind)).toBe(false);
        }
      }
      if (row.stepsNeeded) {
        const motion = stepsOnMove(w.things.list, t);
        if (motion && !motion.alone) row.stepsNeeded = false;
      }
    }
  }
  expect(ordered).toBeGreaterThan(take);
  expect(targets.size).toBe(count);
  expect([...stamps].filter(([, r]) => r.since === undefined || r.stepsNeeded)).toEqual([]);
  console.log(JSON.stringify({ seed, script, item, debits, take, idleAndUnreadOrder: ordered, kind,
    stacksWithHandSteps: [...targets].map(key => [key, stamps.get(key)!.since]), checked: stamps.size }));
});
