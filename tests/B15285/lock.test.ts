// Table-output fixtures, NOT a player flight or an aimed timing attempt.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type HandSide, type World } from "../../src/core/world";
import { handFree } from "../../src/scenes/men/gesture";
import { system as sal } from "../../src/scenes/sal";
import { shopSystem } from "../../src/shop/system";
import { CATCH, dartsHeldOf, stuckDartsOf } from "../../src/shop/stuck";
import { readTheList } from "../../src/sound/testing/listread";

const event = "use.darts.hit.sal";
const show = Math.round(config.clock.tickHz * CATCH.salShowSeconds);
const copy = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const receipt = (w: World) => (w.shop as World["shop"] & {
  salDartBounces?: { id: string; hit: number; ordinal?: number }[]
}).salDartBounces;
const darts = (w: World) => w.things.list.filter(d => d.kind === "dart" && typeof d.data.bought === "string");

// The two successive table reports required by recordPaidFlights. No
// changes to any gate, flight tracker, accepted event or shop result.
function sample(w: World, id: string, side: HandSide, tick: number, release: boolean, on = "Sal") {
  const d = w.things.list.find(t => t.id === id)!;
  const grip = release ? tick - 1 : tick;
  Object.assign(w.hands[side], { tracked: true, holds: release ? null : id });
  Object.assign(w.hands.more[side], { recovering: false, recoveryStep: false, grabbedAt: grip,
    lastHeld: id, letGoAt: release ? tick : -1, v: [0, 0, -1] });
  w.things.handWas[side].moved = [[0, 0, -1], [0, 0, -1]];
  Object.assign(d, { asleep: false, heldBy: release ? null : side, owner: "You",
    where: release ? "air" : "hand", v: [0, 0, 0.5], p: [0.12, 1.1, -0.37] });
  d.data.takenTick = grip;
  if (release) w.things.happened.push({ what: "hit", id, on, at: [...d.p], speed: 1 });
}

it("a committed deal returns the paid dart to play, not an empty catch after unlocking", async () => {
  await readTheList();
  const n = startNight({ preset: "night.later", autoplay: true, script: [{ tick: 30, presses: ["shop.buy:darts"] }] });
  const { engine: e, set: { shop } } = n;
  const w = e.world, s = w.men.Sal;
  const lines: [string, number][] = [], game: number[][] = [], money: number[] = [];
  const step = () => {
    e.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent" && h.what === "darts") money.push(h.dollars);
      if (h.kind === "thing_done" && h.name === event) game.push([h.happenedTick!, h.tick]);
    }
    for (const l of w.talk.started) if (l.lineId.startsWith("G3.")) lines.push([l.lineId, w.tick - 1]);
  };
  while (w.tick < 14000 && !(w.tick % (config.clock.tickHz / config.clock.puppetStepHz) === 1 &&
    s.action === "deal" && (s.busyUntil ?? 0) > w.tick + 2 * show &&
    darts(w).length === 3 && darts(w).every(d => d.asleep) && lines.some(([id]) => id === "G3.01"))) step();
  expect(money).toEqual([20]);
  expect(s.action).toBe("deal");
  expect(handFree(s, "R")).toBe(true); // not carrying anything; the deal itself commits the hand
  const hit = w.tick + 1, unlock = s.busyUntil!, id = darts(w)[0]!.id;
  expect(Math.min(unlock, s.actionUntil)).toBeGreaterThan(hit + 1 + show);
  const before = w.shop.temper.Sal;
  const initial = { since: s.actionSince, actionUntil: s.actionUntil, unlock, hit, id, stage: w.game.view?.stage };
  const base = copy(w);
  const loose = copy(shop.engine().buying.looseItems);
  const give = shop.gives.step.bind(shop.gives);
  shop.gives.step = (world, inputs, tick, ctx) => {
    give(world, inputs, tick, ctx);
    if (tick === hit - 1 || tick === hit) sample(world, id, "left", tick, tick === hit);
  };
  const asks: number[] = [], held: number[] = [], away: number[] = [], answers: number[] = [], motion: number[] = [];
  const tempers: number[][] = [], saved: unknown[] = [];
  let last = before, free = 0;
  while (w.tick < unlock + 720) {
    const t = w.tick;
    step();
    if (t < hit) continue;
    if (t === hit) {
      expect(s.startledAt).toBe(t);
      expect(s.action).toBe("deal");
      expect(s.busyUntil).toBe(unlock);
    }
    if (t === hit || t === hit + 1) {
      // Replace the saved shop slice at BOTH boundaries. Other systems
      // (including the game's private queue) stay live, not a cold boot.
      w.shop = copy(w.shop);
      saved.push(copy(receipt(w) ?? null));
    }
    if (w.shop.usedUp?.includes(id)) asks.push(t);
    if (dartsHeldOf(w).some(h => h.id === id)) held.push(t);
    if (w.things.list.find(d => d.id === id)?.where === "away") away.push(t);
    if (s.action === "answer" && s.args?.[0] === event) answers.push(t);
    if (s.catchMotion?.id === id) motion.push(t);
    if (w.shop.temper.Sal !== last) tempers.push([t, last = w.shop.temper.Sal]);
    if (t > unlock && s.action === "idle" && !s.awaits.length && !s.queue.length) free++;
  }
  const d = w.things.list.find(d => d.id === id)!;
  const uses = shop.dispatchedEvents().filter(r => r.event === event);
  const sounds = shop.engine().sounds.filter(r => r.id === "catch.palm" || r.id.startsWith("darts."));
  const span = (a: number[]) => [a.length, a[0], a.at(-1)];
  console.log("dealer fixture", JSON.stringify({ initial, saved, money, free, uses, game, lines, sounds, tempers,
    asks, held: span(held), away: span(away), answers: span(answers), motion: span(motion), end: [d.where, d.asleep, d.p] }));
  expect.soft(saved).toEqual([[{ id, hit }], [{ id, hit, ordinal: 0 }]]);
  expect.soft(receipt(w)).toBeUndefined();
  expect.soft(uses).toMatchObject([{ man: "Sal", moment: "G3.m03", raisedTick: hit + 1, dispatchedTick: hit + 1, givenTick: hit + 2 }]);
  expect.soft(game).toEqual([[hit + 1, hit + 2]]);
  expect.soft(lines.map(l => l[0])).toEqual(["G3.01", "G3.04"]);
  expect.soft(lines[1]?.[1]).toBeGreaterThan(hit + 1);
  expect.soft(tempers).toEqual([[hit + 1, before + 1]]);
  expect.soft(sounds).toMatchObject([{ id: "darts.bounce", source: "Sal", tick: hit + 1 }]);
  expect.soft([asks.length, held.length, away.length, answers.length, motion.length]).toEqual([0, 0, 0, 0, 0]);
  expect.soft(free).toBeGreaterThan(0);
  expect.soft(stuckDartsOf(w).some(row => row.id === id)).toBe(false);
  expect.soft(["table", "floor"]).toContain(d.where);
  expect.soft(d.asleep && d.heldBy === null && d.p[1] < 1.1).toBe(true);

  // Independent table→shop boundary cases. No more night starts.
  const ctx = e.ctx;
  for (const [action, busy, end, bounce] of [
    ["deal", 1, 1, true], ["deal", 0, 0, false], ["deal", -1, -1, false],
    ["deal", 1, -1, false], ["deal", -1, 1, false], ["idle", 100, 100, false],
    ["take the money", 100, 100, false],
  ] as const) {
    const f = copy(base), branch = shopSystem(), actor = f.men.Sal;
    branch.init(f, ctx);
    branch.engine().buying.looseItems.push(...copy(loose));
    Object.assign(actor, { action, busyUntil: hit + 1 + show + busy, actionUntil: hit + 1 + show + end, cards: "none", carried: [] });
    const other = darts(f)[1]!.id;
    for (const t of [hit - 1, hit]) {
      f.tick = t;
      f.things.happened = [];
      sample(f, id, "left", t, t === hit);
      sample(f, other, "right", t, t === hit, "Vince");
      branch.step(f, stillInputs(t, config), t, ctx);
    }
    const asked = f.shop.usedUp ?? [];
    console.log("seam", JSON.stringify({ action, busy, end, id, other, asked, receipt: receipt(f) }));
    expect.soft(asked.includes(id), action + "/" + busy + "/" + end).toBe(!bounce);
    expect.soft(asked.includes(other)).toBe(true);
    if (!bounce) continue;
    expect.soft(receipt(f)).toEqual([{ id, hit }]);
    f.things.happened = [];
    f.things.list.find(t => t.id === other)!.where = "away";
    for (let t = hit + 1; t <= hit + 1 + Math.round((CATCH.holdSeconds + CATCH.flySeconds) * config.clock.tickHz); ++t) {
      f.tick = t;
      branch.step(f, stillInputs(t, config), t, ctx);
      if (t === hit + 1) {
        expect.soft(dartsHeldOf(f).map(row => row.id)).toEqual([other]);
        // Independent, unstamped same-name request must still get its answer.
        const next = copy(f);
        next.men.Sal.inbox = [];
        next.game.happenings = [hit + 1, undefined].map(happenedTick => ({
          kind: "thing_done" as const, name: event, man: "Sal" as const, happenedTick, tick: t + 1, hand: 1,
        }));
        expect((t + 2) % (config.clock.tickHz / config.clock.puppetStepHz)).not.toBe(0);
        sal.step(next, stillInputs(t + 1, config), t + 1, ctx);
        expect.soft(next.men.Sal.inbox.filter(r => r.action === "answer" && r.args?.[0] === event)).toHaveLength(1);
      }
    }
    expect.soft(stuckDartsOf(f)).toMatchObject([{ id: other, by: "Vince" }]);
    expect.soft(branch.dispatchedEvents().filter(r => r.event === "use.darts.bull")).toHaveLength(0);
    expect.soft(receipt(f)).toBeUndefined();
  }
});
