// THE LOOSE QUARTERS OF CRACKED ROLLS AND shop.maxLooseOfAKind (kit/13-SHOP.md, section 4: "At most `shop.maxLooseOfAKind`
// of one kind of thing is loose in the room; past that the oldest one that is out of view is gone"; the lead's B11031 and
// B11042, Dec 17, 2026: two rolls cracked and the head turned away left 18 loose quarters for 9).
// The recipe is the lead's probe's (tworoll11020): night.first, seed 1987, the game played by itself; the player's head and
// right hand are given as a headset gives them (a wrist, a pinch); a roll is bought by the buy press, taken by the pinch,
// struck on the rail and let go. No hold, no use press, no field of the world is written here. By ticks, never by seconds.
// Asked of EVERY quarter that leaves the room, on the tick before it leaves: it lay at rest in no hand and the head did not
// see it (src/shop/buying.ts, headSees). The money: one ask and one debit for each roll, whatever is sent away.
//   TWO ROLLS, HEAD AWAY   18 loose; the head turns away for 300 ticks: 9 are left, the second roll's; so at the next deal.
//   ONE ROLL, HEAD AWAY    9 loose, 9 left: none is sent away.
//   TWO ROLLS, HEAD AHEAD  what the head sees stays: no quarter in view goes in 300 ticks.
//   ONE HELD               a quarter of the FIRST roll in the hand, the head away: it stays in the hand and 9 lie loose; it is
//                          still in the hand after the next deal; let go in view it lies there while it is seen (10 loose);
//                          the head away again and it at rest: it goes, the oldest, and 9 are left.
// THE RULE IS THE KIT'S: the oldest of the ones OUT OF VIEW goes. While the head turns, a newer one that leaves the view
// first can go before an older one still seen; asked of every one that went: no older one lay unseen at rest beside it.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { pinchPointLocal } from "../src/hands/skeleton";
import { TABLE } from "../src/scenes/table";
import { headSees } from "../src/shop/buying";

const CAP = config.shop.maxLooseOfAKind;
const rowOf = (t: Thing) => String(t.data.made);
/** The number of a quarter's row of `made` (made.<n>): the lower, the older. */
const madeRow = (t: Thing) => Number(/^made\.(\d+)$/.exec(rowOf(t))?.[1] ?? Number.MAX_SAFE_INTEGER);
const HOME: Vec3 = [0.3, 1.1, 0.75];

const night = () => {
  const set = makeSystems();
  const e = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = e.world, hz = config.clock.tickHz;
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) e.step(1);
  for (let i = 0; i < 3000 && (w.men.Sal.action !== "idle" || w.things.waitingDeal !== null || w.things.list.some((t) => (t.kind === "card" || t.kind === "stack") && t.data.path === true)); i++) e.step(1);
  const off = pinchPointLocal("right"), wr: Vec3 = [HOME[0], HOME[1], HOME[2]];
  let yaw = 0, pinch = 0, buy = false;
  e.setSource({ name: "scripted", at: (tick) => {
    const a = stillInputs(tick, config);
    a.head.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
    a.hands.right = { tracked: true, wrist: { p: [wr[0], wr[1], wr[2]], q: [0, 0, 0, 1] }, pinch, curl: [pinch, pinch, 0, 0, 0], joints: null };
    if (buy) { a.presses.push("shop.buy:quarters"); buy = false; }
    return a;
  } });
  const coins = () => w.things.list.filter((t) => t.kind === "quarter");
  const loose = () => coins().filter((t) => t.where === "table" || t.where === "floor");
  let asks = 0, debited = 0, ended = 0, deal = 0, rail = -1;
  /** Every quarter that left the room, as it was on the tick before. */
  const left: { id: string; tick: number; seen: boolean; atRest: boolean; held: boolean; olderUnseen: number }[] = [];
  const step = () => {
    const before = coins().filter((t) => t.where !== "away").map((t) => ({ t, seen: headSees(w.hands.head, t.p), atRest: t.asleep && (t.where === "table" || t.where === "floor"), held: t.heldBy !== null }));
    e.step(1);
    for (const ev of w.game.happenings) {
      if (ev.kind === "money_spent" && ev.what === "quarters") debited++;
      if (ev.kind === "hand_ended") ended = w.tick;
      if (ev.kind === "deal_done" && ended > 0) deal = w.tick;
    }
    asks += w.shop.spends.filter((r) => r.what === "quarters").length;
    for (const b of before) {
      if (b.t.where !== "away") continue;
      // the older ones that lay at rest unseen in no hand on that tick and stayed: by the rule there is none
      const olderUnseen = before.filter((o) => o.t.where !== "away" && !o.seen && o.atRest && !o.held && madeRow(o.t) < madeRow(b.t)).length;
      left.push({ id: b.t.id, tick: w.tick, seen: b.seen, atRest: b.atRest, held: b.held, olderUnseen });
    }
    if (w.things.happened.some((h) => h.what === "struck" && h.on === "rail")) rail = w.tick - 1;
  };
  const steps = (n: number) => { for (let i = 0; i < n; i++) step(); };
  /** The pinch point goes toward `p`, at most `mps` metres a second. */
  const go = (p: Vec3, ticks: number, mps = 1) => {
    for (let i = 0; i < ticks; i++) {
      const d = p.map((x, j) => x - wr[j]! - off[j]!);
      const k = Math.min(1, mps / hz / Math.max(1e-8, Math.hypot(...d)));
      for (let j = 0; j < 3; j++) wr[j] += k * d[j]!;
      step();
    }
  };
  const reach = (p: Vec3) => { go([p[0], p[1] + 0.12, p[2]], 90); go(p, 40, 0.3); steps(6); };
  /** A roll bought, taken by the pinch, struck on the rail, let go; then the quarters come to rest. The row of `made`. */
  const crack = (): string => {
    const had = new Set(coins().map((t) => t.id));
    rail = -1;
    steps(2);
    buy = true;
    let roll: Thing | undefined;
    for (let i = 0; i < 6000 && !roll; i++) { step(); roll = w.things.list.find((t) => t.kind === "quarters" && t.where === "table" && t.asleep && t.data.path !== true); }
    expect(roll, "a roll is served").toBeDefined();
    reach([roll!.p[0], roll!.p[1], roll!.p[2]]);
    pinch = 1;
    for (let i = 0; i < 8 && w.hands.right.holds !== roll!.id; i++) step();
    expect(w.hands.right.holds, "the roll is in the hand").toBe(roll!.id);
    const z = Math.sqrt(((TABLE.feltRadius + TABLE.radius) / 2) ** 2 - 0.04), y = TABLE.feltY + TABLE.railRise;
    go([0.2, y + 0.2, z], 94);
    for (let i = 0; i < 40 && rail < 0; i++) go([0.2, y - 0.02, z], 1, 1.5);
    expect(rail, "the roll struck the rail").toBeGreaterThan(0);
    pinch = 0;
    for (let i = 0; i < 30 && coins().length <= had.size; i++) step();
    go(HOME, 40);
    for (let i = 0; i < 600 && !coins().every((t) => t.asleep || t.where === "away"); i++) step();
    expect(roll!.where, "the cracked roll is gone").toBe("away");
    const mine = coins().filter((t) => !had.has(t.id));
    expect(mine, "the roll's quarters").toHaveLength(CAP);
    return String(mine[0]!.data.made);
  };
  const turn = (to: number, ticks = 120) => { const from = yaw; for (let i = 1; i <= ticks; i++) { yaw = from + ((to - from) * i) / ticks; step(); } };
  const toNextDeal = () => { ended = deal = 0; for (let i = 0; i < 18000 && !deal; i++) step(); return { ended, deal }; };
  return { w, coins, loose, step, steps, go, reach, crack, turn, toNextDeal, left, pinchTo: (v: number) => { pinch = v; }, money: () => ({ asks, debited }) };
};
const AWAY = Math.PI;

describe("the loose quarters of cracked rolls: at most shop.maxLooseOfAKind, the oldest unseen ones go", () => {
  it("TWO ROLLS, HEAD AWAY: 18 loose, then 9, the second roll's; so at the next deal; two asks, two debits", () => {
    const n = night();
    const first = n.crack(), second = n.crack();
    expect(second).not.toBe(first);
    expect(n.loose(), "both rolls' quarters lie loose").toHaveLength(2 * CAP);
    n.turn(AWAY);
    n.steps(300);
    expect(n.loose().length, "loose after the head turned away").toBeLessThanOrEqual(CAP);
    expect(n.loose().map(rowOf), "the ones left are the second roll's").toEqual(Array(CAP).fill(second));
    expect(n.left.map((l) => l.id).sort(), "the ones gone are the first roll's").toEqual(n.coins().filter((t) => rowOf(t) === first).map((t) => t.id).sort());
    n.turn(0);
    const d = n.toNextDeal();
    expect(d.deal, "the next deal came").toBeGreaterThan(d.ended);
    expect(n.loose().length, "loose at the next deal").toBeLessThanOrEqual(CAP);
    expect(n.left.filter((l) => l.seen || !l.atRest || l.held || l.olderUnseen > 0), "none went in view, moving, out of a hand, or before an older unseen one").toEqual([]);
    expect(n.money()).toEqual({ asks: 2, debited: 2 });
  }, 120000);

  it("ONE ROLL, HEAD AWAY: 9 loose, none is sent away", () => {
    const n = night();
    n.crack();
    n.turn(AWAY);
    n.steps(300);
    expect(n.loose()).toHaveLength(CAP);
    expect(n.left).toEqual([]);
    expect(n.money()).toEqual({ asks: 1, debited: 1 });
  }, 120000);

  it("TWO ROLLS, HEAD AHEAD: no quarter the head sees goes", () => {
    const n = night();
    n.crack();
    n.crack();
    const seen = n.loose().filter((t) => headSees(n.w.hands.head, t.p)).map((t) => t.id);
    expect(seen.length, "quarters in view").toBeGreaterThan(0);
    n.steps(300);
    expect(n.loose().map((t) => t.id).filter((id) => seen.includes(id)), "every one in view is still there").toEqual(seen);
    expect(n.left.filter((l) => l.seen || !l.atRest || l.held || l.olderUnseen > 0), "none went in view, moving, out of a hand, or before an older unseen one").toEqual([]);
    expect(n.loose().length - Math.max(CAP, seen.length), "past the cap only what is seen is left").toBeLessThanOrEqual(0);
  }, 120000);

  it("ONE HELD: a first roll's quarter in the hand is kept, through the next deal; let go in view it stays while seen; unseen and at rest it goes", () => {
    const n = night();
    const first = n.crack(), second = n.crack();
    const mine = n.loose().filter((t) => rowOf(t) === first && t.where === "table").sort((a, b) => Math.hypot(a.p[0] - HOME[0], a.p[2] - HOME[2]) - Math.hypot(b.p[0] - HOME[0], b.p[2] - HOME[2]))[0];
    expect(mine, "a quarter of the first roll lies on the table").toBeDefined();
    n.reach([mine!.p[0], mine!.p[1], mine!.p[2]]);
    n.pinchTo(1);
    for (let i = 0; i < 8 && n.w.hands.right.holds === null; i++) n.step();
    const heldId = n.w.hands.right.holds;
    const held = n.coins().find((t) => t.id === heldId);
    expect(held, "a quarter is in the hand").toBeDefined();
    expect(rowOf(held!), "of the first roll").toBe(first);
    n.go(HOME, 60);
    n.turn(AWAY);
    n.steps(300);
    expect(held!.heldBy, "the held one is still in the hand, the head away").toBe("right");
    expect(n.loose().length, "loose, the head away").toBeLessThanOrEqual(CAP);
    expect(n.loose().map(rowOf), "the ones left loose are the second roll's").toEqual(Array(CAP).fill(second));
    n.turn(0);
    const d = n.toNextDeal();
    expect(d.deal, "the next deal came").toBeGreaterThan(d.ended);
    expect(held!.heldBy, "still in the hand after the next deal").toBe("right");
    expect(held!.where).toBe("hand");
    // let go in view, over the felt before him
    n.go([-0.2, TABLE.feltY + 0.06, 0.4], 90);
    n.pinchTo(0);
    for (let i = 0; i < 600 && !(held!.heldBy === null && held!.asleep); i++) n.step();
    n.go(HOME, 60);
    expect(held!.where, "it lies on the table").toBe("table");
    expect(headSees(n.w.hands.head, held!.p), "in view").toBe(true);
    n.steps(300);
    expect(held!.where, "seen, it stays: 300 ticks").toBe("table");
    expect(n.loose().length, "loose while it is seen").toBe(CAP + 1);
    const gone = n.left.length;
    // the head turns away to the RIGHT: what lies to the left leaves its view first, and that is the one let go
    n.turn(-AWAY);
    n.steps(300);
    expect(held!.where, "unseen and at rest, the oldest goes").toBe("away");
    expect(n.left.length - gone, "and no other").toBe(1);
    expect(n.loose().map(rowOf), "the second roll's are left").toEqual(Array(CAP).fill(second));
    expect(n.left.filter((l) => l.seen || !l.atRest || l.held || l.olderUnseen > 0), "none went in view, moving, out of a hand, or before an older unseen one").toEqual([]);
    expect(n.money()).toEqual({ asks: 2, debited: 2 });
  }, 180000);
});
