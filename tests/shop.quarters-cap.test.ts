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
//   A TOSS, HEAD AWAY      (B11064) a first roll's quarter thrown unseen: it is not named while it flies or rolls; at rest it goes.
//   LET GO UNSEEN          let go over the felt with the head away: it falls, comes to rest, then goes; never named moving.
//   TAKEN AS THE HEAD GOES the pinch closes on the tick the head snaps away: it is in the hand, not named, and stays.
//   THE RULE ON ITS LIST   madeToRetire on a written list: a handful's marks (the hands' builder's: where "hand", heldBy, and
//                          data.quarterWith; a throw's data.quarterThrow), one on a man, in the air, moving or on a path is
//                          neither counted nor named; oldest row first, then the list's order; only unseen; nothing written.
// THE TICK BETWEEN THE NAMING AND THE TAKING (the lead's B11079, B11085, B11100 and B11105). The shop names the ones past
// the cap on tick N by the world of tick N and holds nothing back for what may come: the rows pin the naming on N itself.
// The table takes a named one on tick N+1; what N+1 itself brings is the table's to honour: a quarter a hand closes on on
// N+1 stays, in that hand; one the head of N+1 sees stays; the others named with it go as before. The shop keeps no memory
// of a naming: one that stayed is named anew on the first later tick it lies at rest, in no hand, unseen, past the cap.
// Conditional cleanup must be a subset of usedUp. Donnie's deliberate gathering is never conditional.
//   CONTROL                    the head away in one tick: the nine oldest named on N, gone on N+1, no hand names one
//   ONE HAND ON N+1            its quarter is in the hand, the eight others go; let go unseen, it goes once at rest
//   BOTH HANDS, ONE EACH, N+1  both in their hands, the seven others go, no hand names a thing gone
//   BOTH HANDS ON ONE, N+1     each hand has what it gets of the same closing in view
//   LEFT ON N, RIGHT ON N+1    the left's is not named at all, the right's stays in its hand
//   THE HEAD BACK ON N+1       none is taken on a tick whose head sees where it lay; the head away again: they go
//   A WHOLE HANDFUL ON N+1     (the hands' fist, data.quarterWith) the fist takes on N+1 what it takes in view: none of
//                              its quarters is taken from under it; the named ones it did not take go
//   DONNIE'S GATHERING IN VIEW (src/shop/coins.ts; not the cap's) a quarter that hit him and lies in his reach in view is
//                              named COINS.gatherTicks after and taken the tick after, SEEN: his row names it; no other goes
//   HIS AND THE CAP'S ON ONE TICK  the head away on the very tick of his gathering, back on the next: his goes all the
//                              same (named only once), the eight the cap named stay while seen; the head away again: they go
// A QUARTER THAT HIT DONNIE AND WAITS FOR HIS REACH (the lead's B11118): his when it lies ON THE FELT in his
// reach (src/shop/coins.ts: not one on the floor, out of reach or taken up again). COINS.gatherTicks after the hit it is his.
//   A FELT HIT, THE HEAD AWAY BEFORE HIS REACH  the cap does not take it before he does: it is in the room until the
//                              tick after his gathering names it, and his row names it; the second roll survives in full
//   TAKEN UP AGAIN BEFORE HIS TOUCH  the player's again: he gathers nothing; in the hand it stays; let go unseen, the cap's
//   HIS TOUCH AND THE PLAYER'S PINCH (in view)  the pinch closing on the tick his gathering names it (G): the player's,
//                              no row of his. Closing on G+1: Donnie's, and the hand never names the missing quarter.
//   A BUSY ARM, A SECOND HIT   wait for a free gesture, or restart the approach after the next coin lands
//   OUT OF HIS REACH           not his: he gathers nothing; unseen at rest it is the cap's
//   ON THE FLOOR               not his: he gathers nothing; unseen at rest it is the cap's (the floor by his seat is unseen)
// THE RULE IS THE KIT'S: the oldest of the ones OUT OF VIEW goes. While the head turns, a newer one that leaves the view
// first can go before an older one still seen; asked of every one that went: no older one lay unseen at rest beside it.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Thing, type Vec3 } from "../src/core/world";
import { pinchPointLocal } from "../src/hands/skeleton";
import { realTablePort } from "../src/hands/table-port";
import { SEATS, TABLE } from "../src/scenes/table";
import { gestureFree } from "../src/scenes/men/gesture";
import { headSees, madeToRetire, type MadeLooseThing } from "../src/shop/buying";
import { COINS } from "../src/shop/coins";

const CAP = config.shop.maxLooseOfAKind;
const rowOf = (t: Thing) => String(t.data.made);
/** The number of a quarter's row of `made` (made.<n>): the lower, the older. */
const madeRow = (t: Thing) => Number(/^made\.(\d+)$/.exec(rowOf(t))?.[1] ?? Number.MAX_SAFE_INTEGER);
const HOME: Vec3 = [0.3, 1.1, 0.75];
type Side = "left" | "right";
const SIDES: readonly Side[] = ["left", "right"];
/** The left hand's place once a row gives it (until then it is as stillInputs has it, as in the rows before B11100). */
const HOME_LEFT: Vec3 = [-0.3, 1.1, 0.75];

const night = () => {
  const set = makeSystems();
  const e = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = e.world, hz = config.clock.tickHz;
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) e.step(1);
  for (let i = 0; i < 3000 && (w.men.Sal.action !== "idle" || w.things.waitingDeal !== null || w.things.list.some((t) => (t.kind === "card" || t.kind === "stack") && t.data.path === true)); i++) e.step(1);
  const off = pinchPointLocal("right"), wr: Vec3 = [HOME[0], HOME[1], HOME[2]];
  const offL = pinchPointLocal("left"), wl: Vec3 = [HOME_LEFT[0], HOME_LEFT[1], HOME_LEFT[2]];
  let yaw = 0, pinch = 0, buy = false, pinchL = 0, leftOn = false, grip = 0;
  e.setSource({ name: "scripted", at: (tick) => {
    const a = stillInputs(tick, config);
    a.head.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
    a.hands.right = { tracked: true, wrist: { p: [wr[0], wr[1], wr[2]], q: [0, 0, 0, 1] }, pinch, curl: [pinch, pinch, grip, grip, grip], joints: null };
    if (leftOn) a.hands.left = { tracked: true, wrist: { p: [wl[0], wl[1], wl[2]], q: [0, 0, 0, 1] }, pinch: pinchL, curl: [pinchL, pinchL, 0, 0, 0], joints: null };
    if (buy) { a.presses.push("shop.buy:quarters"); buy = false; }
    return a;
  } });
  const coins = () => w.things.list.filter((t) => t.kind === "quarter");
  const loose = () => coins().filter((t) => t.where === "table" || t.where === "floor");
  let asks = 0, debited = 0, ended = 0, deal = 0, rail = -1;
  /** Every quarter the shop named to the table (world.shop.usedUp), as it was at the end of the tick it was named on. */
  const asked: { id: string; tick: number; seen: boolean; atRest: boolean; held: boolean }[] = [];
  /** Every quarter that left the room, as it was on the tick before. */
  const left: { id: string; tick: number; seen: boolean; atRest: boolean; held: boolean; olderUnseen: number; seenThen: boolean }[] = [];
  /** Every tick on which a hand named a thing of world.things that has left the room. */
  const dangling: { tick: number; side: Side; id: string }[] = [];
  /**
   * Every row of Donnie's (world.shop.coinsTaken) as it first stood, and what is wrong with it: by src/shop/coins.ts a
   * row names only quarters the table said hit him and no hand has had since, each at rest on the felt (not under it),
   * in no hand, within COINS.reachM of his seat on the tick of the row, and each leaves the room on the next tick.
   */
  const receipts: { tick: number; ids: string[]; wrong: string[] }[] = [];
  const hisByHit = new Set<string>();
  let stood = new Map<string, { his: boolean; held: boolean; where: string; asleep: boolean; y: number; far: number }>();
  const step = () => {
    const before = coins().filter((t) => t.where !== "away").map((t) => ({ t, lay: [t.p[0], t.p[1], t.p[2]] as Vec3, seen: headSees(w.hands.head, t.p), atRest: t.asleep && (t.where === "table" || t.where === "floor"), held: t.heldBy !== null }));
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
      // seenThen: whether the head OF THE TICK IT WENT ON sees where it lay
      left.push({ id: b.t.id, tick: w.tick, seen: b.seen, atRest: b.atRest, held: b.held, olderUnseen, seenThen: headSees(w.hands.head, b.lay) });
    }
    for (const s of SIDES) {
      const h = w.hands[s].holds;
      if (h !== null && w.things.list.some((t) => t.id === h && t.where === "away")) dangling.push({ tick: w.tick, side: s, id: h });
    }
    if (w.things.happened.some((h) => h.what === "struck" && h.on === "rail")) rail = w.tick - 1;
    for (const h of w.things.happened) if (h.what === "hit" && h.on === COINS.man) hisByHit.add(h.id);
    for (const c of coins()) if (c.heldBy !== null) hisByHit.delete(c.id);
    const now = new Map(coins().map((c) => [c.id, { his: hisByHit.has(c.id), held: c.heldBy !== null || SIDES.some((sd) => w.hands[sd].holds === c.id), where: c.where, asleep: c.asleep, y: c.p[1], far: Math.hypot(c.p[0] - SEATS.Donnie.at[0], c.p[2] - SEATS.Donnie.at[1]) }]));
    for (const r of w.shop.coinsTaken ?? []) {
      if (r.man !== COINS.man || receipts.some((x) => x.tick === r.tick)) continue;
      // the row stands in the slice on the tick it names or the one after: each quarter as it was at the end of the tick it names
      const then = r.tick === w.tick ? now : r.tick === w.tick - 1 ? stood : undefined, wrong: string[] = [];
      if (!then) wrong.push(`first shown on tick ${w.tick}`);
      for (const id of then ? r.ids : []) {
        const c = then!.get(id);
        if (!c) { wrong.push(`${id} is no quarter of the room`); continue; }
        if (!c.his) wrong.push(`${id} did not hit him, or a hand has had it since`);
        if (c.held) wrong.push(`${id} in a hand`);
        if (!(c.where === "table" && c.asleep)) wrong.push(`${id} not at rest on the table (${c.where})`);
        if (c.y < TABLE.feltY - 0.02) wrong.push(`${id} under the felt`);
        if (c.far > COINS.reachM) wrong.push(`${id} out of his reach`);
      }
      receipts.push({ tick: r.tick, ids: [...r.ids], wrong });
    }
    for (const r of receipts) if (r.tick + 1 === w.tick) for (const id of r.ids) if (now.get(id)?.where !== "away") r.wrong.push(`${id} still in the room on the tick after`);
    stood = now;
    const said = w.shop.usedUp ?? [];
    if (w.shop.retireQuarters) {
      expect(w.shop.retireQuarters.every(id => said.includes(id)), "every cleanup is also named in usedUp").toBe(true);
      expect(new Set(said).size, "no double booking of a quarter").toBe(said.length);
    }
    for (const id of said) {
      const t = coins().find((c) => c.id === id);
      if (t) asked.push({ id, tick: w.tick, seen: headSees(w.hands.head, t.p), atRest: t.asleep && (t.where === "table" || t.where === "floor"), held: t.heldBy !== null });
    }
  };
  const steps = (n: number) => { for (let i = 0; i < n; i++) step(); };
  /** The pinch point goes toward `p`, at most `mps` metres a second. */
  const go = (p: Vec3, ticks: number, mps = 1, side: Side = "right") => {
    if (side === "left") leftOn = true;
    const wrist = side === "left" ? wl : wr, o = side === "left" ? offL : off;
    for (let i = 0; i < ticks; i++) {
      const d = p.map((x, j) => x - wrist[j]! - o[j]!);
      const k = Math.min(1, mps / hz / Math.max(1e-8, Math.hypot(...d)));
      for (let j = 0; j < 3; j++) wrist[j] += k * d[j]!;
      step();
    }
  };
  const reach = (p: Vec3, side: Side = "right") => { go([p[0], p[1] + 0.12, p[2]], 90, 1, side); go(p, 40, 0.3, side); steps(6); };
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
  return { w, coins, loose, step, steps, go, reach, crack, turn, toNextDeal, left, asked, dangling, receipts, pinchTo: (v: number) => { pinch = v; }, pinchOf: (side: Side, v: number) => { if (side === "left") { leftOn = true; pinchL = v; } else pinch = v; },
    /** The right hand's last three fingers: with the pinch at 1 too it is a fist (src/hands/system.ts, isFist). */
    gripTo: (v: number) => { grip = v; }, yawTo: (v: number) => { yaw = v; }, money: () => ({ asks, debited }) };
};
const AWAY = Math.PI;
/** Two rolls cracked and the nearest quarter of the FIRST taken by the pinch; the hand home. */
const oneInHand = () => {
  const n = night();
  const first = n.crack(), second = n.crack();
  const near = n.loose().filter((t) => rowOf(t) === first && t.where === "table").sort((a, b) => Math.hypot(a.p[0] - HOME[0], a.p[2] - HOME[2]) - Math.hypot(b.p[0] - HOME[0], b.p[2] - HOME[2]))[0];
  expect(near, "a quarter of the first roll lies on the table").toBeDefined();
  n.reach([near!.p[0], near!.p[1], near!.p[2]]);
  n.pinchTo(1);
  for (let i = 0; i < 8 && n.w.hands.right.holds === null; i++) n.step();
  const held = n.coins().find((t) => t.id === n.w.hands.right.holds);
  expect(held, "a quarter is in the hand").toBeDefined();
  expect(rowOf(held!), "of the first roll").toBe(first);
  n.go(HOME, 60);
  return { n, first, second, held: held! };
};
/** Where a thing is now (read anew: a step moves it). */
const at = (t: Thing): string => t.where;
const BAD = (l: { seen: boolean; atRest: boolean; held: boolean; olderUnseen?: number }) => l.seen || !l.atRest || l.held || (l.olderUnseen ?? 0) > 0;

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

  it("A TOSS, HEAD AWAY (B11064): thrown unseen it is not named while it flies or rolls; at rest it goes, the oldest", () => {
    const { n, second, held } = oneInHand();
    n.turn(AWAY);
    n.steps(300);
    expect(held.heldBy, "in the hand, the head away").toBe("right");
    expect(n.loose().map(rowOf), "the second roll's lie loose").toEqual(Array(CAP).fill(second));
    const a0 = n.asked.length, g0 = n.left.length;
    const to: Vec3 = [0.1, TABLE.feltY + 0.45, 0.45];
    n.go(to, 8, 2);
    n.pinchTo(0);
    let moving = 0, air = 0;
    for (let i = 0; i < 600 && at(held) !== "away"; i++) {
      if (i < 10) n.go(to, 1, 2); else n.step();
      if (at(held) !== "away" && held.heldBy === null && !held.asleep) moving++;
      if (at(held) === "air") air++;
    }
    expect(air, "ticks in the air").toBeGreaterThan(5);
    expect(moving, "ticks moving after the hand let go").toBeGreaterThan(air);
    expect(held.where, "at rest and unseen, it went").toBe("away");
    expect(n.asked.slice(a0).map((a) => a.id), "named once, and only it").toEqual([held.id]);
    expect(n.asked.slice(a0).filter(BAD), "not named seen, moving or held").toEqual([]);
    expect(n.left.slice(g0).map((l) => l.id)).toEqual([held.id]);
    expect(n.left.filter(BAD), "none went in view, moving, out of a hand, or before an older unseen one").toEqual([]);
    expect(n.loose().map(rowOf), "the second roll's are left").toEqual(Array(CAP).fill(second));
    expect(n.money()).toEqual({ asks: 2, debited: 2 });
  }, 180000);

  it("LET GO UNSEEN (B11064): let go over the felt with the head away, it falls, comes to rest, and goes on the tick after it was named", () => {
    const { n, second, held } = oneInHand();
    n.turn(AWAY);
    n.steps(60);
    n.go([-0.2, TABLE.feltY + 0.3, 0.4], 90);
    const a0 = n.asked.length, g0 = n.left.length;
    n.pinchTo(0);
    let moving = 0;
    for (let i = 0; i < 600 && at(held) !== "away"; i++) { n.step(); if (at(held) !== "away" && held.heldBy === null && !held.asleep) moving++; }
    expect(moving, "ticks it fell and rolled").toBeGreaterThan(5);
    expect(held.where).toBe("away");
    expect(n.asked.slice(a0).map((a) => a.id)).toEqual([held.id]);
    expect(n.asked.slice(a0).filter(BAD), "not named seen, moving or held").toEqual([]);
    expect(n.left.slice(g0).map((l) => [l.id, l.tick]), "gone on the tick after it was named").toEqual([[held.id, n.asked[a0]!.tick + 1]]);
    expect(n.left.filter(BAD)).toEqual([]);
    expect(n.loose().map(rowOf)).toEqual(Array(CAP).fill(second));
    expect(n.money()).toEqual({ asks: 2, debited: 2 });
  }, 180000);

  /** The held one let go in view before him and the pinch brought back over it, open. */
  const backOverIt = () => {
    const o = oneInHand();
    const { n, held } = o;
    // the head away and back: the first roll's other quarters go, the held one stays
    n.turn(AWAY);
    n.steps(60);
    n.turn(0);
    n.go([-0.2, TABLE.feltY + 0.06, 0.4], 90);
    n.pinchTo(0);
    for (let i = 0; i < 600 && !(held.heldBy === null && held.asleep); i++) n.step();
    n.go(HOME, 30);
    n.reach([held.p[0], held.p[1], held.p[2]]);
    expect([held.where, held.asleep, headSees(n.w.hands.head, held.p), n.w.hands.right.holds], "it lies in view, the hand open over it").toEqual(["table", true, true, null]);
    expect(n.loose().length, "one past the cap, all in view").toBe(CAP + 1);
    return o;
  };

  it("TAKEN AS THE HEAD GOES (B11064): the pinch closes on the tick the head snaps away; it is in the hand, never named, and stays", () => {
    const { n, second, held } = backOverIt();
    const a0 = n.asked.length, g0 = n.left.length;
    n.yawTo(-AWAY);
    n.pinchTo(1);
    n.step();
    expect([held.where, held.heldBy, n.w.hands.right.holds], "in the hand on that tick").toEqual(["hand", "right", held.id]);
    n.steps(300);
    expect([held.where, held.heldBy, n.w.hands.right.holds], "and 300 ticks on, the head away").toEqual(["hand", "right", held.id]);
    expect(n.asked.slice(a0), "nothing was named").toEqual([]);
    expect(n.left.slice(g0)).toEqual([]);
    expect(n.loose().map(rowOf)).toEqual(Array(CAP).fill(second));
    expect(n.money()).toEqual({ asks: 2, debited: 2 });
  }, 180000);
});

/** Where a quarter of the first roll is laid apart, in view (the second roll's fall on the first's where they lie). */
const SPOTS: readonly Vec3[] = [[-0.2, TABLE.feltY + 0.06, 0.4], [-0.05, TABLE.feltY + 0.06, 0.45]];
/**
 * Two rolls cracked in view: eighteen loose, nine past the cap, all seen. Before the second, `pick` quarters of the
 * FIRST are carried by the right pinch to SPOTS and let go there: they lie apart from every other quarter.
 */
const twoRolls = (pick: number) => {
  const n = night();
  const first = n.crack();
  const picked: Thing[] = [];
  for (let k = 0; k < pick; k++) {
    const t = n.loose().filter((c) => !picked.includes(c)).sort((a, b) => b.p[0] - a.p[0])[0]!;
    n.reach([t.p[0], t.p[1], t.p[2]]);
    n.pinchOf("right", 1);
    for (let i = 0; i < 8 && n.w.hands.right.holds === null; i++) n.step();
    const got = n.coins().find((c) => c.id === n.w.hands.right.holds);
    expect(got, "a quarter of the first roll is in the hand").toBeDefined();
    n.go(SPOTS[k]!, 90);
    n.pinchOf("right", 0);
    for (let i = 0; i < 600 && !(got!.heldBy === null && got!.asleep); i++) n.step();
    n.go(HOME, 60);
    picked.push(got!);
  }
  const second = n.crack();
  expect(n.loose().length, "eighteen loose in view").toBe(2 * CAP);
  for (const t of picked) {
    const near = n.coins().filter((o) => o !== t && Math.hypot(o.p[0] - t.p[0], o.p[1] - t.p[1], o.p[2] - t.p[2]) <= 0.12).map((o) => o.id);
    expect([t.where, t.asleep, near], `${t.id} lies on the table at rest, apart`).toEqual(["table", true, []]);
  }
  const firstIds = n.coins().filter((t) => rowOf(t) === first).map((t) => t.id).sort();
  return { n, first, second, firstIds, picked };
};
/** THE THROWS AT DONNIE (three of tests/table.quarterthrow's, MEASURED in this night; where the quarter then lies). */
const THROWS = {
  /** "level at his chest, 4.5": it comes to rest on the felt 0.54 m from his seat, in his reach. */
  felt: { mps: 4.5, fromY: 1.0, towardY: 1.0 },
  /** "level at his chest, 3.0": it drops to the floor 0.49 m from his seat (level): not his, he does not reach through the table. */
  floor: { mps: 3.0, fromY: 1.0, towardY: 1.0 },
  /** "up at his head, 6.0": it comes back over the felt and rests 1.31 m from his seat: out of his reach. */
  far: { mps: 6.0, fromY: 0.95, towardY: 1.25 },
} as const;
const seatDist = (t: Thing) => Math.hypot(t.p[0] - SEATS.Donnie.at[0], t.p[2] - SEATS.Donnie.at[1]);
/**
 * A quarter pinched up and thrown at Donnie (the throw of tests/table.quarterthrow: a run-in of 10 ticks at `mps`,
 * then the pinch opens; the hand goes on 8 ticks, then toward home until `after` ticks from the opening).
 * The tick the table said it hit him.
 */
const throwAtDonnie = (n: ReturnType<typeof night>, c: Thing, th: { mps: number; fromY: number; towardY: number } = THROWS.felt, after = 60): number => {
  const mps = th.mps, from: Vec3 = [0.35, th.fromY, 0.55], d = [SEATS.Donnie.at[0] - from[0], th.towardY - from[1], SEATS.Donnie.at[1] - from[2]], len = Math.hypot(d[0]!, d[1]!, d[2]!);
  const u = d.map((x) => x / len), hz = config.clock.tickHz;
  const back = from.map((x, k) => x - (u[k]! * mps * 10) / hz) as Vec3, on = from.map((x, k) => x + u[k]!) as Vec3;
  n.reach([c.p[0], c.p[1], c.p[2]]);
  n.pinchOf("right", 1);
  for (let i = 0; i < 8 && n.w.hands.right.holds !== c.id; i++) n.step();
  expect(n.w.hands.right.holds, "the quarter is in the hand").toBe(c.id);
  n.go(back, 90, 0.8);
  n.steps(8);
  n.go(on, 10, mps);
  n.pinchOf("right", 0);
  let hit = -1;
  for (let i = 0; i < after; i++) {
    if (i < 8) n.go(on, 1, mps); else n.go(HOME, 1);
    if (hit < 0 && n.w.things.happened.some((h) => h.what === "hit" && h.id === c.id && (h as { on?: string }).on === COINS.man)) hit = n.w.tick;
  }
  expect(hit, "the table said it hit Donnie").toBeGreaterThan(0);
  return hit;
};
/** Whether Donnie's arm is on its way to quarters now (world.shop.coinReach). */
const reaching = (n: ReturnType<typeof night>): boolean => n.w.shop.coinReach !== undefined;
/** Donnie's arm as the shop has it this tick (world.shop.coinReach: the quarters it goes to, when it set out, when it touches). */
const hisArm = (n: ReturnType<typeof night>) => n.w.shop.coinReach;
/** Whether Donnie is at no gesture of his own and counts no money now (the men's own state, src/scenes/men/gesture). */
const donnieFree = (n: ReturnType<typeof night>): boolean => {
  const d = n.w.men[COINS.man];
  return !d.counter && gestureFree(d, n.w.tick);
};
/** After a throw: the quarter has come to rest. Where it lies, as the rows below tell the cases apart. */
const comeToRest = (n: ReturnType<typeof night>, c: Thing) => {
  for (let i = 0; i < 120 && !(c.heldBy === null && c.asleep); i++) n.step();
  return { where: at(c), asleep: c.asleep, onFelt: c.p[1] >= TABLE.feltY - 0.02, inReach: seatDist(c) <= COINS.reachM, seen: headSees(n.w.hands.head, c.p) };
};
/** The quarters of Donnie's rows as they stand now (world.shop.coinsTaken). */
const takenByDonnie = (n: ReturnType<typeof night>): string[][] =>
  (n.w.shop.coinsTaken ?? []).filter((r) => r.man === COINS.man).map((r) => [...r.ids]);
/** A hand brought open over a quarter; the quarter has not stirred. */
const over = (n: ReturnType<typeof night>, s: Side, t: Thing) => {
  n.reach([t.p[0], t.p[1], t.p[2]], s);
  expect([t.where, t.asleep, t.heldBy, n.w.hands[s].holds], `the ${s} hand is open over ${t.id}, which lies at rest`).toEqual(["table", true, null, null]);
};
/** The head turns right round in one tick: tick N. The nine of the first roll are named on it, none held back. */
const headAway = (o: ReturnType<typeof twoRolls>, but: readonly string[] = []): number => {
  const a0 = o.n.asked.length;
  o.n.yawTo(AWAY);
  o.n.step();
  const named = o.n.asked.slice(a0);
  expect(named.map((a) => a.id).sort(), "named on N: the first roll's, the oldest").toEqual(o.firstIds.filter((id) => !but.includes(id)));
  expect(named.filter((a) => a.seen || !a.atRest || a.held), "each named one lay at rest, in no hand, unseen").toEqual([]);
  expect(o.n.coins().filter((t) => t.where === "away"), "none is gone on the tick it is named").toEqual([]);
  return o.n.w.tick;
};
const where = (ts: readonly Thing[]) => ts.map((t) => [t.where, t.heldBy]);
const TWO = { asks: 2, debited: 2 };

describe("a loose quarter named to go, on the tick the table takes it (B11100, B11105)", () => {
  it("CONTROL: the head away in one tick; the nine oldest are named on N and gone on N+1, no hand names one", () => {
    const o = twoRolls(0), { n } = o;
    const N = headAway(o);
    n.step();
    expect(n.left.map((l) => [l.id, l.tick, l.seenThen]).sort(), "all nine on N+1, unseen").toEqual(o.firstIds.map((id) => [id, N + 1, false]));
    n.steps(120);
    expect([n.loose().length, n.loose().every((t) => rowOf(t) === o.second), n.dangling, n.left.length, n.money()]).toEqual([CAP, true, [], CAP, TWO]);
  }, 180000);

  it("ONE HAND ON N+1: its quarter is in the hand and the eight others go; let go unseen, it goes once it is at rest", () => {
    const o = twoRolls(1), { n } = o, [mine] = o.picked;
    over(n, "right", mine!);
    const N = headAway(o);
    n.pinchOf("right", 1);
    n.step();
    expect.soft(n.w.hands.right.holds, "the hand closed on it on N+1").toBe(mine!.id);
    n.steps(3);
    expect.soft(n.dangling, "ticks on which a hand names a thing gone").toEqual([]);
    expect.soft(where([mine!]), "the quarter the hand closed on").toEqual([["hand", "right"]]);
    expect.soft(n.left.map((l) => [l.id, l.tick]).sort(), "the eight others went on N+1").toEqual(o.firstIds.filter((id) => id !== mine!.id).map((id) => [id, N + 1]));
    // held through 120 ticks unseen: ten in the room, one of them in the hand; never named while held
    const a1 = n.asked.length;
    n.steps(120);
    expect.soft([n.loose().length, n.asked.slice(a1)], "nine loose and one held; nothing named").toEqual([CAP, []]);
    // let go unseen: in flight it is not named; at rest it is, and the tick after it is gone
    n.pinchOf("right", 0);
    let rest = -1;
    for (let i = 0; i < 600 && at(mine!) !== "away"; i++) { n.step(); if (rest < 0 && mine!.heldBy === null && mine!.asleep && at(mine!) !== "away") rest = n.w.tick; }
    expect.soft(n.asked.slice(a1), "named once, at rest, in no hand, unseen").toEqual([{ id: mine!.id, tick: rest, seen: false, atRest: true, held: false }]);
    expect.soft([at(mine!), n.w.tick], "gone the tick after").toEqual(["away", rest + 1]);
    expect([n.loose().length, n.dangling, n.money()]).toEqual([CAP, [], TWO]);
  }, 180000);

  it("BOTH HANDS, A QUARTER EACH, BOTH ON N+1: both are in their hands, the seven others go, no hold of a thing gone", () => {
    const o = twoRolls(2), { n } = o, [a, b] = o.picked;
    over(n, "right", a!);
    over(n, "left", b!);
    const N = headAway(o);
    n.pinchOf("right", 1);
    n.pinchOf("left", 1);
    n.step();
    expect.soft([n.w.hands.right.holds, n.w.hands.left.holds], "both hands closed on N+1").toEqual([a!.id, b!.id]);
    n.steps(3);
    expect.soft(n.dangling, "ticks on which a hand names a thing gone").toEqual([]);
    expect.soft(where([a!, b!]), "the two quarters").toEqual([["hand", "right"], ["hand", "left"]]);
    expect.soft(n.left.map((l) => [l.id, l.tick]).sort(), "the seven others went on N+1").toEqual(o.firstIds.filter((id) => id !== a!.id && id !== b!.id).map((id) => [id, N + 1]));
    n.steps(120);
    expect([n.loose().length, n.coins().filter((t) => t.where === "hand").length, n.dangling, n.money()]).toEqual([CAP, 2, [], TWO]);
  }, 180000);

  it("BOTH HANDS ON ONE QUARTER, BOTH ON N+1: each hand has what it gets of the same closing in view", () => {
    const both = (away: boolean) => {
      const o = twoRolls(1), { n } = o, [one] = o.picked;
      over(n, "right", one!);
      over(n, "left", one!);
      if (away) headAway(o);
      n.pinchOf("right", 1);
      n.pinchOf("left", 1);
      n.step();
      const first = [n.w.hands.right.holds, n.w.hands.left.holds];
      n.steps(3);
      return { n, one: one!, first, after: [n.w.hands.right.holds, n.w.hands.left.holds] };
    };
    const seen = both(false);
    expect(seen.first.filter((h) => h === seen.one.id), "in view, one hand has it").toHaveLength(1);
    expect([seen.one.where, seen.n.dangling, seen.n.left], "in view: in a hand, nothing gone").toEqual(["hand", [], []]);
    const race = both(true);
    expect.soft([race.first, race.after], "on N+1: as in view").toEqual([seen.first, seen.after]);
    expect.soft(race.n.dangling, "ticks on which a hand names a thing gone").toEqual([]);
    expect.soft([race.one.where, race.one.heldBy], "it is in the same hand").toEqual(["hand", seen.one.heldBy]);
    expect([race.n.left.length, race.n.money()]).toEqual([CAP - 1, TWO]);
  }, 180000);

  it("THE LEFT CLOSES ON N, THE RIGHT ON N+1: the left's is not named at all, the right's stays in its hand", () => {
    const o = twoRolls(2), { n } = o, [a, b] = o.picked;
    over(n, "right", a!);
    over(n, "left", b!);
    n.pinchOf("left", 1);
    const N = headAway(o, [b!.id]);
    expect(n.w.hands.left.holds, "the left closed on N").toBe(b!.id);
    n.pinchOf("right", 1);
    n.step();
    expect.soft(n.w.hands.right.holds, "the right closed on N+1").toBe(a!.id);
    n.steps(3);
    expect.soft(n.dangling, "ticks on which a hand names a thing gone").toEqual([]);
    expect.soft(where([a!, b!]), "the two quarters").toEqual([["hand", "right"], ["hand", "left"]]);
    expect.soft(n.left.map((l) => [l.id, l.tick]).sort(), "the seven others went on N+1").toEqual(o.firstIds.filter((id) => id !== a!.id && id !== b!.id).map((id) => [id, N + 1]));
    expect(n.money()).toEqual(TWO);
  }, 180000);

  it("THE HEAD BACK ON N+1: none is taken on a tick whose head sees where it lay; the head away again, they go", () => {
    const o = twoRolls(0), { n } = o;
    headAway(o);
    n.yawTo(0);
    n.step();
    expect.soft(n.left.filter((l) => l.seenThen).map((l) => l.id).sort(), "taken on a tick whose head saw where they lay").toEqual([]);
    n.steps(120);
    expect.soft(n.left.filter((l) => l.seenThen).length, "none while the head looks on").toBe(0);
    // the head away again and staying away: named anew (the shop kept nothing of the first naming), gone the tick after
    const N2 = headAway(o, n.left.map((l) => l.id));
    n.step();
    expect.soft(n.left.filter((l) => !l.seenThen).map((l) => [l.id, l.tick]).sort(), "unseen, on the tick after the second naming").toEqual(o.firstIds.map((id) => [id, N2 + 1]));
    n.steps(60);
    expect([n.loose().length, n.loose().every((t) => rowOf(t) === o.second), n.dangling, n.money()]).toEqual([CAP, true, [], TWO]);
  }, 180000);

  it("DONNIE'S GATHERING IN VIEW: a quarter that hit him is named and taken while seen, his row names it, and no other quarter goes", () => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    const G = throwAtDonnie(n, c!) + COINS.gatherTicks;
    for (let i = 0; i < 200 && n.w.tick < G - 1; i++) n.step();
    expect([n.w.tick, at(c!), c!.asleep, headSees(n.w.hands.head, c!.p), n.left, n.asked.filter((a) => a.tick > G - COINS.gatherTicks)], "the tick before: it lies at rest in view, nothing named, nothing gone").toEqual([G - 1, "table", true, true, [], []]);
    n.step();
    expect(n.asked.filter((a) => a.tick === G), "named on the tick of the gathering, in view").toEqual([{ id: c!.id, tick: G, seen: true, atRest: true, held: false }]);
    n.step();
    expect(n.left.map((l) => [l.id, l.tick, l.seenThen]), "taken the tick after, while the head sees where it lay").toEqual([[c!.id, G + 1, true]]);
    n.step();
    expect(takenByDonnie(n), "his row names it").toEqual([[c!.id]]);
    n.steps(120);
    expect([n.left.length, n.loose().length, n.dangling, n.money()]).toEqual([1, 2 * CAP - 1, [], TWO]);
  }, 180000);

  it("HIS AND THE CAP'S ON ONE TICK: the head away on the tick of his gathering and back on the next; his goes, the cap's eight stay while seen", () => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    const G = throwAtDonnie(n, c!) + COINS.gatherTicks;
    for (let i = 0; i < 200 && n.w.tick < G - 1; i++) n.step();
    expect([n.w.tick, at(c!), c!.asleep, n.left], "the tick before: it lies at rest, nothing gone").toEqual([G - 1, "table", true, []]);
    // Tick G: his gathering names one; the cap names the other eight, never counting his.
    n.yawTo(AWAY);
    n.step();
    expect(n.asked.filter((a) => a.tick === G).map((a) => a.id).sort(), "named on G: the first roll's nine").toEqual(o.firstIds);
    expect(n.w.shop.retireQuarters?.slice().sort(), "only his eight neighbours are conditional").toEqual(o.firstIds.filter(id => id !== c!.id));
    expect(n.left, "none gone on G").toEqual([]);
    // While all nine are still on the felt, the mouse, both grips and a
    // named target must agree on exactly which eight the player may save.
    const port = realTablePort();
    const eligible = o.firstIds.filter(id => id !== c!.id);
    const firstRoll = (targets: { id: string }[]) => targets.map(t => t.id).filter(id => o.firstIds.includes(id)).sort();
    expect(firstRoll(port.all(n.w)), "mouse").toEqual(eligible);
    for (const side of SIDES) expect(firstRoll(port.near(n.w, c!.p, 3, side)), side).toEqual(eligible);
    expect(o.firstIds.filter(id => port.shape(n.w, id) !== null), "named target").toEqual(eligible);
    // tick G+1: the head back
    n.yawTo(0);
    n.step();
    expect.soft(n.left.map((l) => [l.id, l.tick, l.seenThen]), "on G+1 only his goes, seen as a gathering is").toEqual([[c!.id, G + 1, true]]);
    n.step();
    expect.soft(takenByDonnie(n), "his row names it").toEqual([[c!.id]]);
    n.steps(120);
    expect.soft([n.left.length, n.loose().length], "while the head looks on, no other goes").toEqual([1, 2 * CAP - 1]);
    // the head away again and staying away: the eight are named anew and go
    const a1 = n.asked.length;
    n.yawTo(AWAY);
    n.steps(2);
    expect.soft(n.asked.slice(a1).map((a) => a.id).sort(), "named anew").toEqual(o.firstIds.filter((id) => id !== c!.id));
    n.steps(60);
    expect([n.loose().length, n.loose().every((t) => rowOf(t) === o.second), n.dangling, n.money()]).toEqual([CAP, true, [], TWO]);
  }, 180000);

  it("PENDING REACH: turning away before Donnie touches a hit clears only its neighbours, never the coin he is reaching for", () => {
    const {n, picked, firstIds, second} = twoRolls(1), coin = picked[0]!;
    const survivors = n.coins().filter(t => rowOf(t) === second).map(t => t.id).sort();
    expect(survivors).toHaveLength(CAP);
    const G = throwAtDonnie(n, coin) + COINS.gatherTicks;
    while (n.w.tick < G - 4) n.step();
    expect([coin.where, coin.asleep, n.w.shop.coinReach?.ids]).toEqual(["table", true, [coin.id]]);
    n.yawTo(AWAY);
    n.step();
    expect(n.w.shop.reservedQuarters).toEqual([coin.id]);
    expect(realTablePort().shape(n.w, coin.id)?.id, "a reach alone is not a completed pickup").toBe(coin.id);
    expect(n.w.shop.retireQuarters?.slice().sort()).toEqual(firstIds.filter(id => id !== coin.id));
    n.step();
    expect.soft(n.left.map(r => r.id).sort(), "eight neighbours clear during the reach").toEqual(firstIds.filter(id => id !== coin.id));
    expect.soft([coin.where, n.w.shop.coinReach?.ids]).toEqual(["table", [coin.id]]);
    while (n.w.tick < G + 1) n.step();
    expect.soft(n.asked.filter(r => r.id === coin.id).map(r => r.tick), "only the gather requests this id").toEqual([G]);
    expect.soft(n.left.find(r => r.id === coin.id)?.tick).toBe(G + 1);
    // Some of the second roll is dropping off the first roll. Count identities, including any still in the air.
    expect(n.coins().filter(t => t.where !== "away").map(t => t.id).sort()).toEqual(survivors);
    expect([takenByDonnie(n), n.w.shop.coinCount?.gathered, n.w.shop.reservedQuarters]).toEqual([[[coin.id]], 1, undefined]);
    n.steps(120);
    expect(n.loose().filter(t => t.asleep).map(t => t.id).sort()).toEqual(survivors);
    expect([n.left.map(r => r.id).sort(), n.dangling, n.money()]).toEqual([firstIds, [], TWO]);
  }, 180000);

  it("A FELT HIT IN HIS REACH, THE HEAD AWAY BEFORE HIS REACH: the cap does not take it before Donnie does; his row names it", () => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    const G = throwAtDonnie(n, c!, THROWS.felt, 30) + COINS.gatherTicks;
    expect(comeToRest(n, c!), "it lies at rest on the felt in his reach, in view").toEqual({ where: "table", asleep: true, onFelt: true, inReach: true, seen: true });
    expect([n.w.tick < G - 40, n.left], "well before his reach; nothing gone").toEqual([true, []]);
    // the head right round, and it stays so past his gathering
    n.yawTo(AWAY);
    for (let i = 0; i < 200 && n.w.tick < G + 2; i++) n.step();
    expect.soft(n.left.filter((l) => l.id === c!.id).map((l) => l.tick), "his quarter goes on the tick after his gathering, not before").toEqual([G + 1]);
    expect.soft(n.asked.filter((a) => a.id === c!.id).map((a) => a.tick).includes(G), "it is named on the tick of his gathering").toBe(true);
    expect.soft(takenByDonnie(n), "his row names it").toEqual([[c!.id]]);
    expect.soft(n.receipts, "his one receipt, on G, names that quarter and no other; nothing wrong with it").toEqual([{ tick: G, ids: [c!.id], wrong: [] }]);
    expect.soft(n.left.filter((l) => l.id !== c!.id && (l.seen || !l.atRest || l.held)), "the others that went lay at rest, in no hand, unseen").toEqual([]);
    n.steps(60);
    expect(n.loose().map(t => t.id).sort(), "exactly the second roll survives").toEqual(n.coins().filter(t => rowOf(t) === o.second).map(t => t.id).sort());
    expect([n.left.length, n.loose().length]).toEqual([CAP, CAP]);
    expect([n.dangling, n.money()]).toEqual([[], TWO]);
  }, 180000);

  it("TAKEN UP AGAIN BEFORE HIS TOUCH: the player's again; Donnie gathers nothing; it stays in the hand; let go unseen it is the cap's", () => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    const G = throwAtDonnie(n, c!, THROWS.felt, 30) + COINS.gatherTicks;
    expect(comeToRest(n, c!), "it lies at rest on the felt in his reach, in view").toEqual({ where: "table", asleep: true, onFelt: true, inReach: true, seen: true });
    n.go([c!.p[0], c!.p[1] + 0.12, c!.p[2]], 30, 1.5);
    n.go([c!.p[0], c!.p[1], c!.p[2]], 15, 0.6);
    expect(reaching(n), "his arm is on its way").toBe(true);
    n.pinchOf("right", 1);
    for (let i = 0; i < 8 && n.w.hands.right.holds !== c!.id; i++) n.step();
    expect([n.w.hands.right.holds, n.w.tick < G, reaching(n)], "taken up again before his touch; his arm is called off on that tick").toEqual([c!.id, true, false]);
    n.yawTo(AWAY);
    n.go(HOME, 60);
    for (let i = 0; i < 200 && n.w.tick < G + 60; i++) n.step();
    expect([at(c!), c!.heldBy, takenByDonnie(n), n.asked.filter((a) => a.id === c!.id), n.loose().length], "in the hand past his reach: not named, not his, nine loose").toEqual(["hand", "right", [], [], CAP]);
    expect(n.left.filter((l) => l.seen || !l.atRest || l.held), "the eight that went lay at rest, in no hand, unseen").toEqual([]);
    // let go unseen: at rest it is the cap's
    n.pinchOf("right", 0);
    let rest = -1;
    for (let i = 0; i < 600 && at(c!) !== "away"; i++) { n.step(); if (rest < 0 && c!.heldBy === null && c!.asleep && at(c!) !== "away") rest = n.w.tick; }
    expect(n.asked.filter((a) => a.id === c!.id), "named once, at rest, in no hand, unseen").toEqual([{ id: c!.id, tick: rest, seen: false, atRest: true, held: false }]);
    n.steps(130);
    expect([at(c!), takenByDonnie(n), n.receipts, n.loose().length, n.dangling, n.money()]).toEqual(["away", [], [], CAP, [], TWO]);
  }, 180000);

  it.each([["ON THE TICK HIS GATHERING NAMES IT (G)", 0], ["ON THE TICK THE TABLE TAKES IT (G+1)", 1]] as const)(
    "HIS TOUCH AND THE PLAYER'S PINCH, IN VIEW, %s: one of them has it; the hand never names a quarter that has left the room", (_name, late) => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    const G = throwAtDonnie(n, c!, THROWS.felt, 30) + COINS.gatherTicks;
    expect(comeToRest(n, c!), "it lies at rest on the felt in his reach, in view").toEqual({ where: "table", asleep: true, onFelt: true, inReach: true, seen: true });
    // the open hand over it, waiting, while his arm comes
    n.go([c!.p[0], c!.p[1] + 0.12, c!.p[2]], 30, 1.5);
    n.go([c!.p[0], c!.p[1], c!.p[2]], 15, 0.6);
    for (let i = 0; i < 200 && n.w.tick < G + late - 1; i++) n.step();
    expect([n.w.tick, n.w.hands.right.holds, reaching(n) || late === 1], "the tick before the pinch closes: the hand open, his arm on its way").toEqual([G + late - 1, null, true]);
    if (late === 1) expect([at(c!), n.asked.filter((a) => a.id === c!.id).map((a) => a.tick)], "named on G, still on the felt").toEqual(["table", [G]]);
    n.pinchOf("right", 1);
    const named: (string | null)[] = [], rows: string[][][] = [];
    for (let i = 0; i < 8; i++) { n.step(); named.push(n.w.hands.right.holds); const r = takenByDonnie(n); if (r.length > 0) rows.push(r); }
    expect.soft(n.dangling, "ticks on which the hand names a thing that has left the room").toEqual([]);
    const players = at(c!) === "hand";
    if (players) expect.soft([c!.heldBy, n.w.hands.right.holds, rows], "the player's: in the hand, no row of Donnie's").toEqual(["right", c!.id, []]);
    else expect.soft([at(c!), named.includes(c!.id), rows.length > 0 && rows.every((r) => r.length === 1 && r[0]!.length === 1 && r[0]![0] === c!.id)], "Donnie's: gone, the hand never named it, his row names it").toEqual(["away", false, true]);
    expect.soft(n.receipts, "his receipts: none if the player's, else the one on G naming that quarter; nothing wrong with it").toEqual(players ? [] : [{ tick: G, ids: [c!.id], wrong: [] }]);
    expect.soft(players, "the player wins on G; Donnie has already committed the coin on G+1").toBe(late === 0);
    expect.soft(n.left.filter((l) => l.id === c!.id).map((l) => l.tick)).toEqual(late === 0 ? [] : [G + 1]);
    expect([n.left.filter((l) => l.id !== c!.id), n.money()]).toEqual([[], TWO]);
  }, 180000);

  it("HE IS AT A GESTURE OF HIS OWN WHEN IT COMES TO REST: no arm while he is busy; free, one whole approach; his one receipt names it", () => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    // (762 ticks on: there he leans back at the hit, 24 ticks after it, and is busy past the tick his arm would set out)
    n.steps(762);
    const hit = throwAtDonnie(n, c!, THROWS.felt, 30);
    expect(comeToRest(n, c!), "it lies at rest on the felt in his reach, in view").toEqual({ where: "table", asleep: true, onFelt: true, inReach: true, seen: true });
    expect([donnieFree(n), reaching(n), n.w.tick >= hit + COINS.gatherTicks - COINS.approachTicks], "at rest, past the tick his arm sets out when free: he is busy, no arm").toEqual([false, false, true]);
    let armed = 0;
    for (let i = 0; i < 300 && !donnieFree(n); i++) { n.step(); if (!donnieFree(n) && reaching(n)) armed++; }
    expect([armed, at(c!), c!.asleep, n.receipts, n.left], "while he is busy: no arm, it lies there, no receipt, nothing gone").toEqual([0, "table", true, [], []]);
    const free = n.w.tick;
    for (let i = 0; i < 8 && !reaching(n); i++) n.step();
    const arm = hisArm(n)!;
    expect([arm.ids, arm.touch - arm.since, arm.since >= free - 1, arm.touch + 1 > hit + COINS.gatherTicks], "free: his arm sets out to it, one whole approach, later than a free man's gathering").toEqual([[c!.id], COINS.approachTicks, true, true]);
    for (let i = 0; i < 300 && n.w.tick < arm.touch + 2; i++) n.step();
    expect.soft(n.receipts, "his one receipt, on the tick after his touch, names that quarter and no other; nothing wrong with it").toEqual([{ tick: arm.touch + 1, ids: [c!.id], wrong: [] }]);
    expect([n.left.map((l) => [l.id, l.tick]), n.loose().length, n.dangling, n.money()]).toEqual([[[c!.id, arm.touch + 2]], 2 * CAP - 1, [], TWO]);
  }, 180000);

  it("A SECOND QUARTER HITS HIM WHILE HIS ARM IS ON ITS WAY, AND DROPS TO THE FLOOR: the arm is called off that tick; then one whole approach to the first; his one receipt names the first only", () => {
    const o = twoRolls(2), { n } = o, [a, b] = o.picked;
    // the left hand takes the second up and waits with it where a throw at him begins
    const th = THROWS.felt, from: Vec3 = [0.35, th.fromY, 0.55], d = [SEATS.Donnie.at[0] - from[0], th.towardY - from[1], SEATS.Donnie.at[1] - from[2]], len = Math.hypot(d[0]!, d[1]!, d[2]!);
    const u = d.map((x) => x / len), back = from.map((x, k) => x - (u[k]! * th.mps * 10) / config.clock.tickHz) as Vec3, on = from.map((x, k) => x + u[k]!) as Vec3;
    n.reach([b!.p[0], b!.p[1], b!.p[2]], "left");
    n.pinchOf("left", 1);
    for (let i = 0; i < 8 && n.w.hands.left.holds !== b!.id; i++) n.step();
    expect(n.w.hands.left.holds, "the second is in the left hand").toBe(b!.id);
    n.go(back, 90, 0.8, "left");
    // the right hand throws the first; it rests on the felt in his reach; his arm sets out
    const hitA = throwAtDonnie(n, a!, THROWS.felt, 30);
    expect(comeToRest(n, a!), "the first lies at rest on the felt in his reach, in view").toEqual({ where: "table", asleep: true, onFelt: true, inReach: true, seen: true });
    while (n.w.tick < hitA + 45) n.step();
    const first = hisArm(n)!;
    expect([first?.ids, n.w.tick < first?.touch, n.w.hands.left.holds], "his arm is on its way to the first; the second still in the left hand").toEqual([[a!.id], true, b!.id]);
    // the left hand throws the second at him
    n.go(on, 10, th.mps, "left");
    n.pinchOf("left", 0);
    let hitB = -1, offOnHit = false, armedInAir = 0, restB = "";
    for (let i = 0; i < 300 && n.w.tick < first.touch + 3; i++) {
      if (i < 8) n.go(on, 1, th.mps, "left"); else n.go(HOME_LEFT, 1, 1, "left");
      if (hitB < 0 && n.w.things.happened.some((h) => h.what === "hit" && h.id === b!.id && h.on === COINS.man)) { hitB = n.w.tick; offOnHit = !reaching(n); }
      if (restB === "" && hitB > 0 && at(b!) !== "air" && at(b!) !== "hand") restB = at(b!);
      if (hitB > 0 && restB === "" && reaching(n)) armedInAir++;
    }
    expect([hitB > 0 && hitB < first.touch, offOnHit, armedInAir, restB], "it hits him before his touch: the arm is off on that tick and until it first comes down; it comes down on the floor").toEqual([true, true, 0, "floor"]);
    expect([at(a!), a!.asleep, n.receipts, n.left.filter((l) => l.id === a!.id)], "past the tick his first touch would have been: the first lies there, no receipt, not gone").toEqual(["table", true, [], []]);
    const again = hisArm(n)!;
    expect([again?.ids, again?.touch - again?.since, again?.since > hitB], "his arm has set out anew, to the first only, one whole approach").toEqual([[a!.id], COINS.approachTicks, true]);
    for (let i = 0; i < 300 && n.w.tick < again.touch + 2; i++) n.go(HOME_LEFT, 1, 1, "left");
    expect.soft(n.receipts, "his one receipt, on the tick after his touch, names the first and no other; nothing wrong with it").toEqual([{ tick: again.touch + 1, ids: [a!.id], wrong: [] }]);
    expect.soft(n.left.filter((l) => l.id === a!.id).map((l) => l.tick), "the first goes on the tick after that").toEqual([again.touch + 2]);
    // the second: on the floor by his seat, out of view: the cap's, never Donnie's
    n.steps(130);
    expect.soft(n.left.filter((l) => l.id === b!.id).map((l) => [l.seen, l.atRest, l.held]), "the second went as the cap's do: at rest, in no hand, unseen").toEqual([[false, true, false]]);
    expect([n.receipts.length, n.left.filter((l) => l.id !== a!.id && l.id !== b!.id), n.loose().length, n.dangling, n.money()]).toEqual([1, [], 2 * CAP - 2, [], TWO]);
  }, 180000);

  it.each([["OUT OF HIS REACH", "far", { where: "table", asleep: true, onFelt: true, inReach: false, seen: true }], ["ON THE FLOOR", "floor", { where: "floor", asleep: true, onFelt: false, inReach: true, seen: false }]] as const)(
    "%s: a quarter that hit Donnie and is not his to gather; he gathers nothing; unseen at rest it is the cap's", (_name, which, lies) => {
    const o = twoRolls(1), { n } = o, [c] = o.picked;
    const G = throwAtDonnie(n, c!, THROWS[which], 30) + COINS.gatherTicks;
    const rows: string[][][] = [];
    const watch = () => { n.step(); const r = takenByDonnie(n); if (r.length > 0) rows.push(r); };
    for (let i = 0; i < 120 && !(c!.heldBy === null && c!.asleep) && at(c!) !== "away"; i++) watch();
    // (the floor by his seat is out of view with the head ahead: there the cap may take it on the tick after it rests)
    if (at(c!) !== "away") expect({ where: at(c!), asleep: c!.asleep, onFelt: c!.p[1] >= TABLE.feltY - 0.02, inReach: seatDist(c!) <= COINS.reachM, seen: headSees(n.w.hands.head, c!.p) }, "where it lies").toEqual(lies);
    expect(n.w.tick < G - 20, "well before the tick his gathering would be").toBe(true);
    n.yawTo(AWAY);
    for (let i = 0; i < 300 && n.w.tick < G + 130; i++) watch();
    expect([rows, n.receipts], "no row of Donnie's at any tick").toEqual([[], []]);
    expect(n.left.filter((l) => l.id === c!.id).map((l) => [l.seen, l.atRest, l.held]), "it went by the cap: at rest, in no hand, unseen").toEqual([[false, true, false]]);
    expect([n.left.length, n.left.filter((l) => l.seen || !l.atRest || l.held), n.loose().length, n.dangling, n.money()]).toEqual([CAP, [], CAP, [], TWO]);
  }, 180000);

  it("A WHOLE HANDFUL ON N+1: the fist closing on the pile on N+1 takes what the same fist takes in view; the named ones it did not take go", () => {
    const fist = (away: boolean) => {
      const o = twoRolls(0), { n } = o;
      // the middle one of the first roll's row, under the second's
      const mid = n.loose().filter((t) => rowOf(t) === o.first).sort((a, b) => a.p[0] - b.p[0])[4]!;
      n.reach([mid.p[0], mid.p[1], mid.p[2]]);
      expect([n.loose().length, n.loose().every((t) => t.asleep), n.w.hands.right.holds], "the open hand over the pile stirs nothing").toEqual([2 * CAP, true, null]);
      const N = away ? headAway(o) : -1;
      n.pinchOf("right", 1);
      n.gripTo(1);
      const inHand = () => n.coins().filter((t) => t.where === "hand" && t.heldBy === "right").map((t) => t.id).sort();
      n.step();
      const first = inHand();
      n.steps(3);
      return { n, o, N, first, after: inHand(), holds: n.w.hands.right.holds };
    };
    const seen = fist(false);
    expect(seen.after.length, "in view the fist takes a handful").toBeGreaterThan(1);
    expect(seen.after.some((id) => seen.o.firstIds.includes(id)), "with quarters of the first roll in it").toBe(true);
    expect([seen.first, seen.n.dangling, seen.n.left], "in view: all on the tick it closes, nothing gone").toEqual([seen.after, [], []]);
    const race = fist(true);
    expect.soft([race.first, race.after, race.holds], "on N+1: the same handful, the same one named").toEqual([seen.first, seen.after, seen.holds]);
    expect.soft(race.n.dangling, "ticks on which a hand names a thing gone").toEqual([]);
    expect.soft(race.n.left.map((l) => [l.id, l.tick]).sort(), "the named ones outside the handful went on N+1").toEqual(race.o.firstIds.filter((id) => !seen.after.includes(id)).map((id) => [id, race.N + 1]));
    race.n.steps(120);
    expect.soft(race.n.coins().filter((t) => t.where === "hand").length, "held 120 ticks unseen: all still in the hand").toBe(seen.after.length);
    expect(race.n.money()).toEqual(TWO);
  }, 180000);
});

describe("the rule on its own list (madeToRetire): what is counted, what may go, in what order", () => {
  const head = { p: [0, 1.2, 1], q: [0, 0, 0, 1] };
  const FRONT = (i: number): number[] => [0.02 * i, 0.74, 0], BACK = (i: number): number[] => [0.02 * i, 0.74, 2];
  const coin = (id: string, row: number, p: number[], more: Partial<MadeLooseThing> = {}, data: Record<string, unknown> = {}): MadeLooseThing =>
    ({ id, kind: "quarter", where: "table", heldBy: null, asleep: true, p, ...more, data: { made: "made." + row, ...data } });
  /** `k` of row 2 at rest behind the head: the newest, all unseen. */
  const behind = (k: number) => Array.from({ length: k }, (_, i) => coin("new." + i, 2, BACK(i)));

  it("the view of this list: before the head is seen, behind it is not", () => {
    expect([headSees(head, FRONT(0)), headSees(head, BACK(0))]).toEqual([true, false]);
  });

  it("past the cap the oldest unseen go: the lower row first, then the list's order; the newest stay; none while at the cap", () => {
    const list = [coin("b", 2, BACK(1)), coin("a2", 1, BACK(2)), coin("a1", 1, BACK(3)), ...behind(CAP - 1)];
    expect(madeToRetire(list, head, "quarter", CAP), "two past the cap").toEqual(["a2", "a1"]);
    expect(madeToRetire(list.slice(1), head, "quarter", CAP), "one past").toEqual(["a2"]);
    expect(madeToRetire(list.slice(2), head, "quarter", CAP), "at the cap").toEqual([]);
    expect(madeToRetire(list, head, "die", CAP), "another kind").toEqual([]);
  });

  it("only the unseen: an older one in view stays and a newer unseen one goes; with none unseen, or no head, none", () => {
    const list = [coin("old.seen", 1, FRONT(0)), ...behind(CAP)];
    expect(madeToRetire(list, head, "quarter", CAP)).toEqual(["new.0"]);
    expect(madeToRetire([...Array.from({ length: CAP + 3 }, (_, i) => coin("s." + i, 1, FRONT(i)))], head, "quarter", CAP), "all in view").toEqual([]);
    expect(madeToRetire([...behind(CAP + 3)], null, "quarter", CAP), "no head: every one is seen").toEqual([]);
  });

  it("a pending hit is not loose before the arm moves, and does not cost a different quarter its place", () => {
    const hits = new Map([["hit", 100]]);
    const list = [coin("hit", 1, BACK(0)), ...behind(CAP)];
    expect(madeToRetire(list, head, "quarter", CAP, hits)).toEqual([]);
    expect(madeToRetire([...list, coin("extra", 3, BACK(1))], head, "quarter", CAP, hits)).toEqual(["new.0"]);
    hits.clear();
    expect(madeToRetire(list, head, "quarter", CAP, hits)).toEqual(["hit"]);
  });

  it("a handful and a throw (the hands' marks), a held one, one on a man, in the air, moving or on a path: not counted and not named", () => {
    const out: MadeLooseThing[] = [
      coin("fist.primary", 1, BACK(0), { where: "hand", heldBy: "right", asleep: false }),
      coin("fist.mate", 1, BACK(1), { where: "hand", heldBy: "right", asleep: false }, { quarterWith: "fist.primary" }),
      coin("mark.with", 1, BACK(2), {}, { quarterWith: "fist.primary" }),
      coin("thrown.fly", 1, BACK(3), { where: "air", asleep: false }, { quarterThrow: "fist.primary", quarterAt: 77 }),
      coin("thrown.roll", 1, BACK(4), { asleep: false }, { quarterThrow: "fist.primary", quarterAt: 77 }),
      coin("mark.throw", 1, BACK(5), {}, { quarterThrow: "fist.primary", quarterAt: 77 }),
      coin("held.left", 1, BACK(6), { where: "hand", heldBy: "left" }),
      coin("claimed", 1, BACK(7), { heldBy: "right" }),
      coin("on.man", 1, BACK(8), { where: "man" }),
      coin("in.air", 1, BACK(9), { where: "air" }),
      coin("moving", 1, BACK(10), { asleep: false }),
      coin("no.sleep.word", 1, BACK(11), { asleep: undefined }),
      coin("on.path", 1, BACK(12), {}, { path: true }),
      coin("away", 1, BACK(13), { where: "away" }),
      coin("shards", 1, BACK(14), { where: "shards" }),
    ];
    expect(madeToRetire([...out, ...behind(CAP)], head, "quarter", CAP), "15 that are not loose and 9 that are: none past the cap").toEqual([]);
    expect(madeToRetire([...out, ...behind(CAP + 2)], head, "quarter", CAP), "with 11 loose the two that go are loose ones, never an older one above").toEqual(["new.0", "new.1"]);
    // the marks cleared and the quarterAt of an idle one (-1) left: it counts again, the oldest
    const rested = coin("mark.cleared", 1, BACK(5), {}, { quarterAt: -1 });
    expect(madeToRetire([rested, ...behind(CAP)], head, "quarter", CAP)).toEqual(["mark.cleared"]);
  });

  it("only what a use made counts: a quarter with no row of `made` is not the shop's to send", () => {
    const stray: MadeLooseThing = { id: "stray", kind: "quarter", where: "table", heldBy: null, asleep: true, p: BACK(0), data: {} };
    expect(madeToRetire([stray, ...behind(CAP)], head, "quarter", CAP)).toEqual([]);
  });

  it("nothing is written and the same list gives the same ids", () => {
    const list = [coin("a", 1, BACK(0)), coin("b", 1, BACK(1)), ...behind(CAP)];
    const was = JSON.stringify(list);
    const one = madeToRetire(list, head, "quarter", CAP), two = madeToRetire(list, head, "quarter", CAP);
    expect(one).toEqual(["a", "b"]);
    expect(two).toEqual(one);
    expect(JSON.stringify(list)).toBe(was);
    expect(madeToRetire(null, head, "quarter", CAP)).toEqual([]);
    expect(madeToRetire(list, head, "quarter", Number.NaN)).toEqual([]);
  });
});
