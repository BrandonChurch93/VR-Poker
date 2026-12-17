// WHAT THE SHOP HOLDS IS GIVEN BACK BY THE GAME ITSELF (the lead's rulings B1365, 2 and 3; B1378, 1; B1379).
//
// "The shop writes on every tick what it holds, world.shop.held (uid, item, stacks: the prices taken for things not
// yet handed over). The game gives them back itself: inside the leave, on the leave's own tick, before player_left
// is said; and inside every other end of the night before night_ended is said. No new kind of happening. player_left
// and night_ended each get one added field for what was given back, and the referee counts from it."
//
// HOW IT IS DONE. The game steps before the shop in a tick, and player_left is said inside the leave, so the game
// cannot be told of a giving back after the leave and still say the right number. So the shop tells BEFORE: the
// list it wrote on the tick before is handed to the game (src/game/system.ts, beside the spends) ahead of the
// game's step, and the game takes those stacks out of the house and puts them in the player's seat at the moment
// the night ends, whichever way it ends. The shop then sees the night's end on that same tick, drops those orders
// and writes an empty list. The shop's card reads the game's count alone: nothing is added by the shop.
//
// THE NIGHT OF ROW B is the one sent to the lead tick by tick (B1365, 7a): seed 1, live, a still player; five things
// for $190 pressed at ticks 200 to 204, the lighter ($10, his last stack) pressed at 1,598, its price taken at 1,600,
// the leave pressed 60 ticks later, in the reach.
import { Quaternion, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandInput, type InputSource, type World } from "../src/core/world";
import { SHOP_CAP_VIEW_DEGREES, standingOrders } from "../src/shop/cap";
import { palmPointLocal } from "../src/hands/skeleton";
import type { ShopEngine } from "../src/shop/engine";
import type { GameEvent } from "../src/game/events";
import { Game, type PlayerInput } from "../src/game/game";
import { gameNumbers } from "../src/game/numbers";
import { Referee } from "../src/game/referee";

const n = gameNumbers();
const LEAVE = 'move:{"do":"leave"}';
const FIVE = { 200: "shop.buy:boombox", 201: "shop.buy:camera", 202: "shop.buy:extinguisher", 203: "shop.buy:clippers", 204: "shop.buy:tonic" };

interface Held {
  uid: string;
  item: string;
  stacks: number;
}
/** What was given back, in dollars, as the happening says it: the field is left out where nothing was. */
const backOf = (e: GameEvent): number | undefined => (e as { givenBack?: number }).givenBack;
const heldOf = (w: World): Held[] | undefined => (w.shop as unknown as { held?: Held[] }).held?.map((h) => ({ ...h }));

/** A head turned `yaw` about the upright axis (positive to the player's left) and then `pitch` up (as tests/shop.cap.test.ts). */
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
/** The stand-in head: at the player's eye, looking down at the table when it faces it; it turns no faster than 8 degrees a tick. */
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const HEAD_DEGREES_A_TICK = 8;
const headAt = (yaw: number) => ({ p: EYE, q: headQ(yaw, -35 * (1 - Math.min(1, Math.abs(yaw) / 170))) });
/** Where a row's head wants to be turned on this tick, in degrees: asked before the tick's step, the world as the tick before left it. */
type HeadWants = (at: { w: World; shop: ShopEngine; yaw: number }) => number;
/** What a row's hands do on this tick, laid over the still hands: asked before the tick's step, the world as the tick before left it. */
type HandsWant = (at: { w: World; shop: ShopEngine }) => Partial<Record<"left" | "right", Partial<HandInput>>>;

/** Seed 1's live night on the stepped clock, the game's own count read on every tick. With `head`, a head is given on every tick. */
const play = (presses: Record<number, string>, upTo: number, head?: HeadWants, more: { seed?: number; hands?: HandsWant; press?: (w: World) => string | null; tableGivesNoThing?: boolean; stopAfterEnd?: number } = {}) => {
  const night = startNight({ mode: "live", seed: more.seed ?? 1, byHands: true });
  const w: World = night.engine.world;
  // `tableGivesNoThing`: a table on which no thing may be taken off by hand (B1427, 4), so an order that has no
  // room waits on as it did before Sal's take-off.
  if (more.tableGivesNoThing) night.set.shop.engine().mayTakeOff = () => false;
  const waiting: string[] = [];
  let yaw = 0;
  const source: InputSource = {
    name: "keys",
    at: (tick) => {
      const inputs = { ...stillInputs(tick, config), presses: waiting.splice(0) };
      if (head) {
        const to = head({ w, shop: night.set.shop.engine(), yaw });
        yaw += Math.max(-HEAD_DEGREES_A_TICK, Math.min(HEAD_DEGREES_A_TICK, to - yaw));
        inputs.head = headAt(yaw) as typeof inputs.head;
      }
      if (more.hands) {
        const hands = more.hands({ w, shop: night.set.shop.engine() });
        for (const side of ["left", "right"] as const) if (hands[side]) inputs.hands[side] = { ...inputs.hands[side], ...hands[side] };
      }
      const pressed = more.press ? more.press(w) : null;
      if (pressed) inputs.presses.push(pressed);
      return inputs;
    },
  };
  night.setSource(source);
  const game = night.set.game.night()!.game;
  const seen: string[] = [];
  const said: string[] = [];
  const lines: string[] = [];
  /** The tick each line begun ends on (its last word), by the line's id; B1454 (4). */
  const lastWord: Record<string, number> = {};
  const tappedWithMoney: string[] = [];
  const turns: { tick: number; yaw: number }[] = [];
  const held: { tick: number; held: Held[] | undefined }[] = [];
  const apart: string[] = [];
  const unconserved: string[] = [];
  let spent = 0;
  let back = 0;
  let made = 0;
  let endTick: number | null = null;
  let heldBefore = "";
  const start = n.startTotalStacks + 3 * n.menStartStacks;
  while (w.tick < upTo && !w.game.over && !(more.stopAfterEnd !== undefined && endTick !== null && w.tick >= endTick + more.stopAfterEnd)) {
    if (presses[w.tick]) waiting.push(presses[w.tick]);
    night.engine.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent") {
        seen.push(`${w.tick} money_spent ${h.what} ${h.dollars}`);
        if (h.to === "house") spent += h.stacks;
      } else if (h.kind === "player_left") {
        seen.push(`${w.tick} player_left dollars ${h.dollars} givenBack ${backOf(h)}`);
        back += (backOf(h) ?? 0) / n.stackValue;
      } else if (h.kind === "night_ended") {
        seen.push(`${w.tick} night_ended ${h.reason} playerDollars ${h.playerDollars} givenBack ${backOf(h)}`);
        // night_ended carries all that was given back at this night's end; what player_left said is part of it.
        back = (backOf(h) ?? 0) / n.stackValue;
      } else if (h.kind === "man_tops_up") made += h.dollars / n.stackValue;
      else if (h.kind === "out_of_money" || h.kind === "keys_offered" || h.kind === "keys_kept" || h.kind === "keys_staked" || h.kind === "keys_lost" || h.kind === "keys_won") seen.push(`${w.tick} ${h.kind}`);
    }
    for (const l of w.talk.started) if (l.momentId?.startsWith("E9.")) said.push(`${w.tick} ${l.momentId} ${l.lineId} ${l.speaker}`);
    for (const l of w.talk.started) lines.push(`${w.tick} ${l.momentId} ${l.lineId} ${l.speaker}`);
    for (const l of w.talk.started) lastWord[l.lineId] = l.endTick;
    // B1421 (4): the words on a player who cannot pay (B12.m01) begun on a tick he has dollars on the table.
    for (const l of w.talk.started) if (l.momentId === "B12.m01" && w.game.view!.seats.You.dollars > 0) tappedWithMoney.push(`${w.tick} ${l.lineId} ${l.speaker} with ${w.game.view!.seats.You.dollars} dollars`);
    if (head && (turns.length === 0 || turns[turns.length - 1].yaw !== yaw)) turns.push({ tick: w.tick, yaw });
    const now = JSON.stringify(heldOf(w));
    if (now !== heldBefore) held.push({ tick: w.tick, held: heldOf(w) });
    heldBefore = now;
    const v = w.game.view!;
    if (endTick === null && v.nightOver) endTick = w.tick;
    // THE CARD AND THE GAME: the card shows the game's count less the orders not yet paid for; with no order waiting
    // unpaid and no price in the air they are one number.
    if (w.shop.orders.length === 0 && w.shop.serve?.phase !== "taking_payment" && w.shop.card.dollars !== v.seats.You.dollars) apart.push(`tick ${w.tick}: card ${w.shop.card.dollars}, game ${v.seats.You.dollars}`);
    // THE MONEY OF THE NIGHT: the seats, the middle, and what was spent on things less what was given back.
    // The game's own count moves on the tick the night ends; the happening that says it (night_ended) may come
    // later, so the sum is taken from the game itself and, on the ticks a happening has said it, from the view.
    const seats = v.order.reduce((sum, s) => sum + v.seats[s].stacks, 0);
    if (game.totalStacks() !== game.expectedTotalStacks()) unconserved.push(`tick ${w.tick}: the game counts ${game.totalStacks()} stacks, ${game.expectedTotalStacks()} expected`);
    if (game.expectedTotalStacks() !== start + made) unconserved.push(`tick ${w.tick}: ${game.expectedTotalStacks()} expected by the game, ${start + made} by the happenings`);
    if (endTick === null || w.game.over || back > 0) {
      if (seats + v.potStacks + spent - back !== start + made) unconserved.push(`tick ${w.tick}: seats ${seats} + pot ${v.potStacks} + spent ${spent} - given back ${back} is not ${start + made}`);
    }
  }
  return { night, w, game, seen, said, lines, lastWord, tappedWithMoney, turns, held, apart, unconserved, end: () => endTick, shop: night.set.shop.engine() };
};

// THE PRICE BEFORE THE REACH (B9264, B9321). His hand takes each price off the table before he reaches under, so
// the ticks of these nights are read from the night itself, by state: the tick a price is counted, the tick an
// order is handed over, the tick the keys are offered. What is asked of each row is what was asked before.
/** The tick of the first happening seen that reads so. */
const tickOf = (seen: string[], what: RegExp): number => Number((seen.find((s) => what.test(s)) ?? "NaN").split(" ")[0]);
/** The happenings seen, their ticks left out. */
const said = (seen: string[]): string[] => seen.map((s) => s.replace(/^\d+ /, ""));
const BUYS = / money_spent (boombox|camera|extinguisher|clippers|tonic) /;
const KEYS_HOLD = Math.round(n.keysHoldSeconds * config.clock.tickHz);
/** A leave pressed once the order has stood `more` ticks in `phase` ("taking_payment": paid for, his hand not yet under). */
const leaveIn = (uid: string, phase: "taking_payment" | "reaching_under" | "sliding", more: number) => {
  const at = { since: -1, pressed: -1 };
  const press = (w: World): string | null => {
    if (at.pressed >= 0) return null;
    const held = heldOf(w)?.some((h) => h.uid === uid) === true;
    const now = w.shop.serve?.uid === uid ? w.shop.serve.phase : held ? "taking_payment" : null;
    if (now !== phase) return null;
    if (at.since < 0) at.since = w.tick;
    if (w.tick < at.since + more) return null;
    at.pressed = w.tick;
    return LEAVE;
  };
  return { at, press };
};

describe("what the shop holds is given back by the game itself at the night's end (B1379)", () => {
  for (const row of [
    { phase: "reaching_under", name: "in the reach" },
    { phase: "taking_payment", name: "with the price counted and his hand not yet under" },
  ] as const) {
    it(`row B, the leave ${row.name}: the last stack paid for the lighter, the leave 60 ticks on: player_left says 10 with 10 given back, night_ended says 10, the card and the game read 10 from the leave's own tick, the held list is empty after it, nothing is handed over, and Sal's parting line is the one for a player who leaves with no more than he sat down with`, () => {
      const leave = leaveIn("bought.6", row.phase, 60);
      const b = play({ ...FIVE, 1598: "shop.buy:lighter" }, 12000, undefined, { press: leave.press });
      const paid = tickOf(b.seen, / money_spent lighter 10$/);
      const left = leave.at.pressed + 1;
      console.log(`MEASURED row B, the leave ${row.name}: the lighter's price counted on ${paid}, "${row.phase}" from ${leave.at.since}, the leave pressed on ${leave.at.pressed}; ${b.seen.filter((s) => !BUYS.test(s)).join("; ")}; ${b.said.join("; ")}`);
      expect(leave.at.pressed).toBe(leave.at.since + 60);
      // the five are handed over before the lighter's price is counted: one order at a time, each paid for before its reach
      expect(b.w.shop.bought.map((x) => x.item)).toEqual(["boombox", "camera", "extinguisher", "clippers", "tonic"]);
      expect(paid).toBeGreaterThan(b.w.shop.bought[4].tick);
      expect(leave.at.since).toBeGreaterThanOrEqual(paid);
      // his last stack: the game says he is out and offers the keys on the tick it counts the price; the leave is within the keys' hold
      expect(said(b.seen.filter((s) => !BUYS.test(s)))).toEqual(["money_spent lighter 10", "out_of_money", "keys_offered", "player_left dollars 10 givenBack 10", "night_ended left playerDollars 10 givenBack 10"]);
      expect(tickOf(b.seen, / out_of_money$/)).toBe(paid);
      expect(tickOf(b.seen, / keys_offered$/)).toBe(paid);
      expect(left).toBeLessThan(paid + KEYS_HOLD);
      expect(tickOf(b.seen, / player_left /)).toBe(left);
      expect(tickOf(b.seen, / night_ended /)).toBeGreaterThan(left);
      expect(b.end()).toBe(left);
      // what the shop held, as it wrote it: the lighter from the tick its price was taken, nothing from the leave on
      expect(b.held.filter((h) => h.tick >= paid)).toEqual([
        { tick: paid, held: [{ uid: "bought.6", item: "lighter", stacks: 1 }] },
        { tick: left, held: [] },
      ]);
      // the card and the game are one number on every tick that no order waits unpaid: 0 from the price, 10 from the leave
      expect(b.apart).toEqual([]);
      expect(b.w.shop.card.dollars).toBe(10);
      expect(b.w.game.view!.seats.You.dollars).toBe(10);
      // after the leave the shop hands nothing over: five things bought, the lighter not among them, no serve, no order
      expect(b.w.shop.serve).toBeNull();
      expect(b.w.shop.orders).toEqual([]);
      expect(b.shop.buying.queue).toEqual([]);
      expect(b.shop.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.tick} ${g.phase}`)).toEqual([`bought.6 lighter 1 10 ${left} ${row.phase}`]);
      // the money of the night, on every tick
      expect(b.unconserved).toEqual([]);
      // Sal's parting line: E9.m01 is for a player who leaves with more than game.startMoney; with 10 it is E9.m02
      expect(config.game.startMoney).toBe(200);
      // (script/moments.json: E9.m01 "You leave while ahead" is the one line E9.01; E9.m02 "You leave" is E9.03, E9.04, E9.05)
      expect(b.said.map((s) => s.replace(/^\d+ /, ""))).toEqual(["E9.m02 E9.03 Sal", "E9.m02 E9.04 Donnie", "E9.m02 E9.05 Vince"]);
      const begun = b.said.map((s) => Number(s.split(" ")[0]));
      expect(begun[0]).toBeGreaterThan(left);
      expect(begun[1]).toBeGreaterThan(begun[0]);
      expect(begun[2]).toBeGreaterThan(begun[1]);
      expect(begun[2]).toBeLessThan(tickOf(b.seen, / night_ended /));
    }, 60_000);
  }

  it("the night first measured on the page (the lighter bought at tick 200, the leave at 260 in the reach): player_left says 200 with 10 given back, and the game's count reads 200 from the leave's own tick", () => {
    const p = play({ 200: "shop.buy:lighter", 260: LEAVE }, 264);
    expect(p.seen).toEqual(["243 money_spent lighter 10", "261 player_left dollars 200 givenBack 10"]);
    expect(p.held).toEqual([
      { tick: 1, held: [] },
      { tick: 243, held: [{ uid: "bought.1", item: "lighter", stacks: 1 }] },
      { tick: 261, held: [] },
    ]);
    expect(p.w.tick).toBe(264);
    expect(p.w.game.view!.seats.You.dollars).toBe(200);
    expect(p.w.shop.card.dollars).toBe(200);
    expect(p.apart).toEqual([]);
    expect(p.unconserved).toEqual([]);
  });

  it("an order not yet paid for is not held: a lighter handed over, a second one pressed 10 ticks on and the leave on the next tick, before its price is taken: nothing is given back though the house holds a stack", () => {
    const at = { pressed: -1, left: -1 };
    const press = (w: World): string | null => {
      if (at.pressed < 0 && w.shop.bought.length === 1 && w.tick === w.shop.bought[0].tick + 10) { at.pressed = w.tick; return "shop.buy:lighter"; }
      if (at.pressed >= 0 && at.left < 0 && w.tick === at.pressed + 1) { at.left = w.tick; return LEAVE; }
      return null;
    };
    const u = play({ 200: "shop.buy:lighter" }, 1_000_000, undefined, { press, stopAfterEnd: 30 });
    expect(u.w.shop.bought.map((x) => `${x.uid} ${x.item}`)).toEqual(["bought.1 lighter"]);
    const delivered = u.w.shop.bought[0].tick;
    console.log(`MEASURED an order not yet paid for: the first lighter handed over on ${delivered}, the second pressed on ${at.pressed}, the leave on ${at.left}; ${u.seen.join("; ")}`);
    expect([at.pressed, at.left]).toEqual([delivered + 10, delivered + 11]);
    expect(u.seen).toEqual(["243 money_spent lighter 10", `${delivered + 12} player_left dollars 190 givenBack undefined`]);
    expect(u.held).toEqual([
      { tick: 1, held: [] },
      { tick: 243, held: [{ uid: "bought.1", item: "lighter", stacks: 1 }] },
      { tick: delivered, held: [] },
    ]);
    expect(u.shop.givenBack).toEqual([]);
    expect(u.shop.buying.queue).toEqual([]);
    expect(u.w.game.view!.seats.You.dollars).toBe(190);
    expect(u.w.shop.card.dollars).toBe(190);
    expect(u.unconserved).toEqual([]);
  });

  it("row A, unchanged: no leave, the lighter handed over, the keys kept: the price stays taken, nothing is given back, and the two happenings carry no added field", () => {
    const a = play({ ...FIVE, 1598: "shop.buy:lighter" }, 12000);
    const paid = tickOf(a.seen, / money_spent lighter 10$/);
    const out = tickOf(a.seen, / out_of_money$/);
    const kept = tickOf(a.seen, / keys_kept$/);
    console.log(`MEASURED row A: ${a.seen.join("; ")}; handed over ${a.w.shop.bought.map((x) => `${x.item} ${x.tick}`).join(", ")}`);
    expect(said(a.seen.filter((s) => !BUYS.test(s)))).toEqual(["money_spent lighter 10", "out_of_money", "keys_offered", "keys_kept", "night_ended kept_keys playerDollars 0 givenBack undefined"]);
    // his last stack: out, and the keys offered, on the tick the game counts the price; the keys kept when their hold is out
    expect(out).toBe(paid);
    expect(tickOf(a.seen, / keys_offered$/)).toBe(out);
    expect(kept).toBe(out + KEYS_HOLD);
    expect(tickOf(a.seen, / night_ended /)).toBeGreaterThan(kept);
    console.log(`MEASURED row A: lines begun from the tick he is out on: ${a.lines.filter((l) => Number(l.split(" ")[0]) >= out).join("; ")}`);
    // B1454 (4): the player's time to answer. From the last word of Sal's offer (B12.05) at least 480 ticks of the keys'
    // hold are left; no line is cut for it.
    expect(kept - a.lastWord["B12.05"]).toBeGreaterThanOrEqual(480);
    console.log(`MEASURED row A: B12.05's last word on tick ${a.lastWord["B12.05"]}: ${kept - a.lastWord["B12.05"]} ticks of the keys' hold left`);
    // the lighter is handed over: after its price, within the keys' hold
    expect(a.w.shop.bought.map((x) => x.item)).toEqual(["boombox", "camera", "extinguisher", "clippers", "tonic", "lighter"]);
    const handed = a.w.shop.bought[5].tick;
    expect(handed).toBeGreaterThan(paid);
    expect(handed).toBeLessThan(kept);
    expect(a.held.filter((h) => h.tick >= paid)).toEqual([
      { tick: paid, held: [{ uid: "bought.6", item: "lighter", stacks: 1 }] },
      { tick: handed, held: [] },
    ]);
    expect(a.shop.givenBack).toEqual([]);
    expect(a.w.game.view!.seats.You.dollars).toBe(0);
    expect(a.w.shop.card.dollars).toBe(0);
    expect(a.apart).toEqual([]);
    expect(a.unconserved).toEqual([]);
  }, 60_000);

  // AN END THAT IS NOT A LEAVE, IN THE WHOLE GAME (B1386, c). A price is held to the keys kept when the room is full
  // at the reach (src/shop/cap.ts: the order is then paid for and waits, up to 30 s, longer than the 20 s the keys
  // are on offer). Five orders make eight things ($160); the head sees all eight; a camera ($40, his last four
  // stacks) is pressed at 1,599 and, the five handed over, stands unpaid with no room. The head then turns, 8 degrees
  // a tick, to the first turn at which an order may go: the price is asked on that tick and counted on the
  // next. With the price asked the head turns back to the table, and it sees all eight again long before his hand
  // has taken the price (B9264): at the reach there is no room, and the order waits, paid for.
  it("the keys kept with a price still held, the shop and the game together: the room full, the ninth thing paid for with his last four stacks while the head is turned away, the head back before the reach; at the keys kept the game gives the 40 back, night_ended says 40 with 40 given back, the card and the game read 40, and the thing is never handed over", () => {
    /** The head's turn on the tick the price was asked, and the tick it was seen asked. */
    const turn = { out: 0, asked: -1 };
    const sight: { yaw: number; nearest: Record<string, number>; free: string[] }[] = [];
    const waited: string[] = [];
    const head: HeadWants = ({ w, shop, yaw }) => {
      const sixth = shop.buying.queue.find((o) => o.uid === "bought.6");
      // still, at the table: until the five are handed over, and from the tick the price is seen asked
      if (!sixth || w.shop.bought.length < 5 || turn.asked >= 0) return 0;
      if (sixth.phase === "taking_payment" || sixth.paid) {
        turn.asked = w.tick;
        turn.out = yaw;
        // Independently measure the nearest member of each order in the
        // arrangement at the request. All of a multi-part order must be hidden.
        const things = w.things.list.filter((t) => t.where !== "away" && typeof t.data.bought === "string");
        expect(things).toHaveLength(8);
        for (let deg = 0; deg >= yaw; deg -= HEAD_DEGREES_A_TICK) {
          const head = headAt(deg);
          const front = new Vector3(0, 0, -1).applyQuaternion(new Quaternion(...head.q));
          const nearest: Record<string, number> = {};
          for (const thing of things) {
            const uid = String(thing.data.bought);
            const delta = new Vector3(...thing.p).sub(new Vector3(...head.p));
            const angle = front.angleTo(delta) * 180 / Math.PI;
            nearest[uid] = Math.min(nearest[uid] ?? Infinity, angle);
          }
          const free = standingOrders(things, head).filter((o) => o.mayGo).map((o) => o.uid);
          sight.push({ yaw: deg, nearest, free });
        }
        return 0;
      }
      if (waited.length === 0 || waited[waited.length - 1] !== sixth.phase) waited.push(sixth.phase);
      // the first turn, in steps of the head's own speed, at which the cap would let an order go
      for (let deg = 0; deg >= -168; deg -= HEAD_DEGREES_A_TICK) if (standingOrders(w.things.list as never, headAt(deg)).some((o) => o.mayGo)) return deg;
      return 0;
    };
    const k = play({ 30: "shop.buy:darts", 31: "shop.buy:dice", 32: "shop.buy:boombox", 33: "shop.buy:camera", 34: "shop.buy:extinguisher", 1599: "shop.buy:camera" }, 14000, head);
    console.log(`MEASURED the keys kept with a price held: ${k.seen.join("; ")}; the head ${k.turns.map((t) => `${t.tick}:${t.yaw}`).join(" ")}; the price seen asked on ${turn.asked}; before it the order was ${waited.join(", ")}`);
    expect(said(k.seen)).toEqual([
      "money_spent darts 20",
      "money_spent dice 10",
      "money_spent boombox 50",
      "money_spent camera 40",
      "money_spent extinguisher 40",
      "money_spent camera 40",
      "out_of_money",
      "keys_offered",
      "keys_kept",
      "night_ended kept_keys playerDollars 40 givenBack 40",
    ]);
    const spends = k.seen.filter((s) => / money_spent /.test(s)).map((s) => Number(s.split(" ")[0]));
    const paid = spends[5];
    const gone = tickOf(k.seen, / out_of_money$/);
    const kept = tickOf(k.seen, / keys_kept$/);
    // each price counted after the thing before was handed over; the sixth with no room until the head turned
    expect(k.w.shop.bought.map((x) => x.item)).toEqual(["darts", "dice", "boombox", "camera", "extinguisher"]);
    for (let i = 1; i < 6; i++) expect(spends[i], `the price of order ${i + 1}`).toBeGreaterThan(k.w.shop.bought[i - 1].tick);
    expect(waited).toContain("waiting");
    expect(gone).toBe(paid);
    expect(tickOf(k.seen, / keys_offered$/)).toBe(gone);
    expect(kept).toBe(gone + KEYS_HOLD);
    expect(tickOf(k.seen, / night_ended /)).toBeGreaterThan(kept);
    // the head: still until the five are handed over, then out in steps of 8 to the first turn at which an order may
    // go, the price asked on that tick, and back to the table in steps of 8
    // B10200: the original camera is still 69.39 degrees from the gaze at
    // -32 and reaches 72.82 at -40. Nothing else is out of sight there.
    expect(sight.map((sample) => sample.yaw)).toEqual([0, -8, -16, -24, -32, -40]);
    for (const sample of sight) {
      expect(Object.keys(sample.nearest)).toHaveLength(5);
      const hidden = Object.keys(sample.nearest).filter((id) => sample.nearest[id] > SHOP_CAP_VIEW_DEGREES);
      expect(sample.free).toEqual(hidden);
      if (sample.yaw === turn.out) expect(hidden).toEqual(["bought.4"]);
      else expect(hidden).toEqual([]);
    }
    expect(turn.out).toBe(-40);
    expect(turn.asked).toBe(paid - 1);
    const steps = Math.abs(turn.out) / HEAD_DEGREES_A_TICK;
    const first = paid - steps;
    expect(first).toBeGreaterThan(k.w.shop.bought[4].tick);
    const turns = [`1:0`];
    for (let i = 1; i <= steps; i++) turns.push(`${first + i - 1}:${-i * HEAD_DEGREES_A_TICK}`);
    for (let i = steps - 1; i >= 0; i--) turns.push(`${paid + (steps - i) - 1}:${i === 0 ? 0 : -i * HEAD_DEGREES_A_TICK}`);
    expect(k.turns.map((t) => `${t.tick}:${t.yaw}`)).toEqual(turns);
    // what the shop held: the second camera from the tick its price was taken to the tick the keys were kept
    expect(k.held.filter((h) => h.tick >= paid)).toEqual([
      { tick: paid, held: [{ uid: "bought.6", item: "camera", stacks: 4 }] },
      { tick: kept, held: [] },
    ]);
    expect(k.shop.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.tick} ${g.phase}`)).toEqual([`bought.6 camera 4 40 ${kept} waiting`]);
    // nothing is handed over after it: five orders bought, the second camera not among them, no serve, no order
    expect(k.w.shop.serve).toBeNull();
    expect(k.w.shop.orders).toEqual([]);
    expect(k.shop.buying.queue).toEqual([]);
    // the card and the game: 0 from the price, 40 from the keys kept
    expect(k.apart).toEqual([]);
    expect(k.w.shop.card.dollars).toBe(40);
    expect(k.w.game.view!.seats.You.dollars).toBe(40);
    expect(k.unconserved).toEqual([]);
    // no parting line of a leave is said; the lines said from the keys' offer on are written out for the lead
    expect(k.said).toEqual([]);
    // B1421 (4): "That's it? You're tapped?" (B12.04) is not begun with the 40 back in his hand
    expect(k.tappedWithMoney).toEqual([]);
    // B1427 (2): Sal's offer of the hand for the keys (B12.05) is begun before half of the keys' 1,200 ticks is gone,
    // ahead of the waiting lines on the buys; no line being said is cut for it
    const offer = k.lines.find((l) => / B12\.05 /.test(l));
    expect(offer, "B12.05 is begun").toBeTruthy();
    expect(Number((offer as string).split(" ")[0])).toBeLessThan(gone + 600);
    console.log(`MEASURED the keys kept with a price held: B12.05 begun ${Number((offer as string).split(" ")[0]) - gone} ticks after the player is out`);
    // B1454 (4): from the offer's last word at least 480 ticks of the keys' hold are left to answer in.
    expect(kept - k.lastWord["B12.05"]).toBeGreaterThanOrEqual(480);
    console.log(`MEASURED the keys kept with a price held: B12.05's last word on tick ${k.lastWord["B12.05"]}: ${kept - k.lastWord["B12.05"]} ticks of the keys' hold left`);
    console.log(`MEASURED the keys kept with a price held: lines begun from the tick he is out on: ${k.lines.filter((l) => Number(l.split(" ")[0]) >= gone).join("; ")}`);
  }, 60_000);
});

describe("the keys lost with a price still held (B1403, 3)", () => {
  // The one road to it read in src/shop/cap.ts: a paid order past the guard still waits when no order that would
  // make the room may go, and an order with a thing in a hand never goes. Two orders of darts stand (six things),
  // one dart of each in a hand, and a third order of darts is paid for: nine over eight, and it waits to the end.
  it("the shop, the game, the table and the hands together: a third order of darts paid for with his last two stacks as the right hand takes a dart of the second, a dart of the first in the left; the keys staked and lost; at the night's end the game gives the 20 back, night_ended says 20 with 20 given back, the card and the game read 20 from that tick, and the darts are never handed over", () => {
    type Row = { id: string; p: number[]; where: string; heldBy: unknown; data?: { bought?: string } };
    const rows = (w: World): Row[] => w.things.list as unknown as Row[];
    const dartOf = (w: World, uid: string) => rows(w).find((t) => t.data?.bought === uid && t.where !== "away");
    /** A wrist that lays the palm on a point (or `up` over it), unturned. */
    const wristAt = (side: "left" | "right", p: number[], up = 0) => {
      const palm = palmPointLocal(side);
      return { p: [p[0] - palm[0], p[1] - palm[1] + up, p[2] - palm[2]], q: [0, 0, 0, 1] };
    };
    const has: Record<"left" | "right", string | null> = { left: null, right: null };
    const took: string[] = [];
    const hands: HandsWant = ({ w, shop }) => {
      const out: Partial<Record<"left" | "right", Partial<HandInput>>> = {};
      // the left hand takes a dart of the first order of darts (bought.4) once it is handed over
      const first = dartOf(w, "bought.4");
      if (has.left === null && first && shop.buying.queue.every((o) => o.uid !== "bought.4" || o.phase === "delivered")) has.left = first.id;
      // the right hand waits open over a dart of the second order (bought.5) and takes it on the tick after the
      // money for the third was asked: the tick the game takes the money
      const second = dartOf(w, "bought.5");
      const third = shop.buying.queue.find((o) => o.uid === "bought.6");
      if (has.right === null && second && third?.phase === "taking_payment") has.right = second.id;
      else if (has.right === null && second && second.where === "table" && w.tick >= 1610) out.right = { wrist: wristAt("right", second.p, 0.03) } as Partial<HandInput>;
      for (const side of ["left", "right"] as const) {
        const id = has[side];
        if (!id) continue;
        const t = rows(w).find((x) => x.id === id);
        const closed = { pinch: 1, curl: [1, 1, 1, 1, 1], holds: id };
        out[side] = (t && w.hands[side].holds !== id ? { ...closed, wrist: wristAt(side, t.p) } : closed) as Partial<HandInput>;
        if (w.hands[side].holds === id && !took.some((x) => x.endsWith(` ${side} ${id}`))) took.push(`${w.tick} ${side} ${id}`);
      }
      return out;
    };
    // the head is turned away from the table all night: the cap may send any order away that no hand holds
    // the table gives no thing (B1427, 4): on the table's own answer Sal takes a thing off for the third darts and
    // they are handed over, so no price is held at the night's end (MEASURED on fc2833d2 + 0e2b90f1 + 1a2f2a5c:
    // night_ended on 6,971 with playerDollars 0 and nothing given back). The row is the price held, so it is read on a
    // table where no thing may be taken off.
    const head: HeadWants = () => -170;
    // his moves: the keys staked when they are offered, a knock at his draw (he keeps all five), his cards shown
    const moves: string[] = [];
    const press = (w: World): string | null => {
      const pending = w.game.pending as { actor?: string; what?: string } | null;
      if (pending?.actor !== "You") return null;
      const move = pending.what === "stake_keys" ? 'move:{"do":"stake_keys"}' : pending.what === "draw" ? 'move:{"do":"knock"}' : pending.what === "show" ? 'move:{"do":"show"}' : null;
      if (move) moves.push(`${w.tick} ${move}`);
      return move;
    };
    const k = play({ 30: "shop.buy:boombox", 31: "shop.buy:boombox", 32: "shop.buy:camera", 33: "shop.buy:darts", 34: "shop.buy:darts", 1650: "shop.buy:darts" }, 14000, head, { hands, press, tableGivesNoThing: true });
    console.log(`MEASURED the keys lost with a price held: ${k.seen.join("; ")}; the hands ${took.join("; ")}; his moves ${moves.join("; ")}; the night over in the game's view at ${k.end()}`);
    expect(said(k.seen)).toEqual([
      "money_spent boombox 50",
      "money_spent boombox 50",
      "money_spent camera 40",
      "money_spent darts 20",
      "money_spent darts 20",
      "money_spent darts 20",
      "out_of_money",
      "keys_offered",
      "keys_staked",
      "keys_lost",
      "night_ended lost_keys_hand playerDollars 20 givenBack 20",
    ]);
    const spends = k.seen.filter((s) => / money_spent /.test(s)).map((s) => Number(s.split(" ")[0]));
    const paid = spends[5];
    const lost = tickOf(k.seen, / keys_lost$/);
    const end = k.end() as number;
    // each price counted after the thing before was handed over; out and the keys offered on the tick of the last, staked on the next
    expect(k.w.shop.bought.map((x) => x.item)).toEqual(["boombox", "boombox", "camera", "darts", "darts"]);
    for (let i = 1; i < 6; i++) expect(spends[i], `the price of order ${i + 1}`).toBeGreaterThan(k.w.shop.bought[i - 1].tick);
    expect(tickOf(k.seen, / out_of_money$/)).toBe(paid);
    expect(tickOf(k.seen, / keys_offered$/)).toBe(paid);
    expect(tickOf(k.seen, / keys_staked$/)).toBe(paid + 1);
    expect(tickOf(k.seen, / night_ended /)).toBeGreaterThan(end);
    // the hands: a dart of the first order in the left, a dart of the second in the right from the tick the money was taken
    expect(took.map((x) => x.split(" ").slice(1).join(" "))).toEqual(["left bought.4", "right bought.5"]);
    expect(took[1]).toBe(`${paid} right bought.5`);
    expect([k.w.hands.left.holds, k.w.hands.right.holds]).toEqual(["bought.4", "bought.5"]);
    // what the shop held: the third order of darts from the tick its price was taken to the night's end, past the
    // guard (its price + 1,800) and past the keys lost
    expect(end).toBeGreaterThan(paid + 1800);
    expect(end).toBeGreaterThan(lost);
    expect(k.held.filter((h) => h.tick >= paid)).toEqual([
      { tick: paid, held: [{ uid: "bought.6", item: "darts", stacks: 2 }] },
      { tick: end, held: [] },
    ]);
    expect(k.shop.givenBack.map((g) => `${g.uid} ${g.item} ${g.stacks} ${g.dollars} ${g.tick} ${g.phase}`)).toEqual([`bought.6 darts 2 20 ${end} waiting`]);
    // why it waited on: with the head's view left out (the guard's question) the two orders that may go are one
    // thing each (eight things and three coming, less two, is nine over eight), and the two orders of darts are held
    const standing = standingOrders(k.w.things.list as never, null, false);
    expect(standing.map((o) => `${o.uid} ${o.things} ${o.mayGo}`)).toEqual(["bought.2 1 true", "bought.3 1 true", "bought.4 3 false", "bought.5 3 false"]);
    // nothing is handed over after it: five orders bought, the third darts not among them, no thing of it in the room
    expect(k.w.shop.bought.map((x) => x.item)).toEqual(["boombox", "boombox", "camera", "darts", "darts"]);
    expect(rows(k.w).filter((t) => t.data?.bought === "bought.6")).toEqual([]);
    expect(k.w.shop.serve).toBeNull();
    expect(k.w.shop.orders).toEqual([]);
    expect(k.shop.buying.queue).toEqual([]);
    // the card and the game: 0 from the price, 20 from the night's end, one number on every tick
    expect(k.apart).toEqual([]);
    expect(k.w.shop.card.dollars).toBe(20);
    expect(k.w.game.view!.seats.You.dollars).toBe(20);
    expect(k.unconserved).toEqual([]);
    expect(k.said).toEqual([]);
    console.log(`MEASURED the keys lost with a price held: lines begun from the tick he is out on: ${k.lines.filter((l) => Number(l.split(" ")[0]) >= paid).join("; ")}`);
  }, 60_000);
});

// ---- the game alone, told by hand what the shop holds ----

type Told = Game & { shopHolds?: (stacks: number) => void };
const alone = (seed: number) => {
  const referee = new Referee(n);
  const events: GameEvent[] = [];
  const game: Told = new Game({
    seed,
    onEvent: (e) => {
      events.push(e);
      referee.see(e);
    },
  });
  game.startNight();
  const tell = (stacks: number) => game.shopHolds?.(stacks);
  /** The men's and the dealer's steps, until the player is asked or the night is said to be over. */
  const on = (until: (g: Game) => boolean = () => false) => {
    for (let i = 0; i < 100000 && !game.over && !until(game); i++) {
      game.tick++;
      const step = game.pending();
      if (!step) break;
      if (step.actor === "You") break;
      game.advance();
    }
  };
  const you = () => game.view().seats.You.stacks;
  const whole = () => ({ game: game.totalStacks() - game.expectedTotalStacks(), referee: referee.total() - referee.expectedTotal(), referees: referee.stacksOf("You") - you(), problems: referee.problems });
  const of = <K extends GameEvent["kind"]>(kind: K) => events.filter((e): e is Extract<GameEvent, { kind: K }> => e.kind === kind);
  return { game, referee, events, tell, on, you, whole, of };
};
const SOUND = { game: 0, referee: 0, referees: 0, problems: [] };

describe("the game alone: what it is told the shop holds", () => {
  it("a leave: the stacks held are in the seat before player_left is said, the house has them no longer, and the referee's count is the table's", () => {
    const g = alone(7);
    expect(g.game.player({ do: "spend", stacks: 3, to: "house", what: "camera" })).toBe(true);
    expect(g.you()).toBe(n.startTotalStacks - 3);
    g.tell(3);
    expect(g.game.player({ do: "leave" })).toBe(true);
    const left = g.of("player_left")[0];
    expect(left.dollars).toBe(n.startTotalStacks * n.stackValue);
    expect(backOf(left)).toBe(3 * n.stackValue);
    expect(g.you()).toBe(n.startTotalStacks);
    expect(g.whole()).toEqual(SOUND);
    g.on();
    const ended = g.of("night_ended")[0];
    expect(ended.reason).toBe("left");
    expect(ended.playerDollars).toBe(n.startTotalStacks * n.stackValue);
    expect(backOf(ended)).toBe(3 * n.stackValue);
    expect(g.whole()).toEqual(SOUND);
  });

  it("the keys kept: the stacks held are his on the step the night ends, before night_ended is said, and night_ended says them", () => {
    const g = alone(7);
    expect(g.game.player({ do: "spend", stacks: n.startTotalStacks, to: "house", what: "everything" })).toBe(true);
    g.on((game) => game.view().stage === "keys_offer");
    expect(g.game.view().stage).toBe("keys_offer");
    expect(g.you()).toBe(0);
    g.tell(2);
    g.game.keysHoldRanOut();
    expect(g.game.view().nightOver).toBe(true);
    expect(g.of("night_ended")).toEqual([]);
    expect(g.you(), "his stacks on the step the night ended").toBe(2);
    expect(g.game.totalStacks()).toBe(g.game.expectedTotalStacks());
    g.on();
    const ended = g.of("night_ended")[0];
    expect(ended.reason).toBe("kept_keys");
    expect(ended.playerDollars).toBe(2 * n.stackValue);
    expect(backOf(ended)).toBe(2 * n.stackValue);
    expect(g.whole()).toEqual(SOUND);
  });

  it("a price taken after the shop last told is held too: the shop cannot have handed the thing over yet", () => {
    const g = alone(7);
    g.tell(0);
    expect(g.game.player({ do: "spend", stacks: 2, to: "house", what: "darts" })).toBe(true);
    expect(g.game.player({ do: "spend", stacks: 1, to: "Vince", what: "thrown" })).toBe(true);
    expect(g.game.player({ do: "leave" })).toBe(true);
    expect(backOf(g.of("player_left")[0])).toBe(2 * n.stackValue);
    expect(g.you()).toBe(n.startTotalStacks - 1);
    expect(g.whole()).toEqual(SOUND);
  });

  it("nothing held, nothing given: the telling of 0 after a thing was handed over leaves the price taken, and a game no shop ever told gives nothing back; the two happenings then carry no added field", () => {
    const handed = alone(7);
    handed.game.player({ do: "spend", stacks: 3, to: "house", what: "camera" });
    handed.tell(3);
    handed.tell(0);
    handed.game.player({ do: "leave" });
    handed.on();
    expect(handed.you()).toBe(n.startTotalStacks - 3);
    expect("givenBack" in handed.of("player_left")[0]).toBe(false);
    expect("givenBack" in handed.of("night_ended")[0]).toBe(false);
    expect(handed.whole()).toEqual(SOUND);
    const untold = alone(7);
    untold.game.player({ do: "spend", stacks: 3, to: "house", what: "camera" });
    untold.game.player({ do: "leave" });
    untold.on();
    expect(untold.you()).toBe(n.startTotalStacks - 3);
    expect(untold.of("night_ended")[0].playerDollars).toBe((n.startTotalStacks - 3) * n.stackValue);
    expect(untold.whole()).toEqual(SOUND);
  });

  it("no money is made: told of more than the house took, the game gives back what the house took and no more; told a number that is no count, it gives nothing; told after the night's end, nothing moves", () => {
    const more = alone(7);
    more.game.player({ do: "spend", stacks: 2, to: "house", what: "darts" });
    more.tell(9);
    more.game.player({ do: "leave" });
    expect(more.you()).toBe(n.startTotalStacks);
    expect(backOf(more.of("player_left")[0])).toBe(2 * n.stackValue);
    more.tell(5);
    more.on();
    expect(more.you()).toBe(n.startTotalStacks);
    expect(more.whole()).toEqual(SOUND);
    for (const bad of [Number.NaN, -3, 1.5, Number.POSITIVE_INFINITY]) {
      const g = alone(7);
      g.game.player({ do: "spend", stacks: 2, to: "house", what: "darts" });
      g.tell(bad);
      g.game.player({ do: "leave" });
      expect(g.you(), `told ${bad}`).toBe(n.startTotalStacks - 2);
      expect(g.whole()).toEqual(SOUND);
    }
  });
});

// ---- a storm of whole nights with a made-up shop ----

/**
 * The storm of tests/game.sim.test.ts in small, with a shop of its own: every price the house takes is an order
 * held until a number of steps have passed (one serve at a time), and what is held is told to the game before each
 * step, as src/game/system.ts tells it before each tick. The player tries anything, leaves at any point of a hand,
 * stakes the keys or keeps them. After every happening the game's sum and the referee's are held to what was sat
 * down with, and the referee's count of every seat to the table's.
 */
const storm = (seed: number, handsWanted: number) => {
  const r = createRandom(seed).stream("test.heldback");
  const t = { hands: 0, nights: 0, happenings: 0, spends: 0, handedOver: 0, givings: 0, stacksBack: 0, ends: {} as Record<string, number>, backBy: {} as Record<string, number>, problems: [] as string[] };
  const MEN = ["Donnie", "Vince", "Sal"] as const;
  for (let night = 0; t.hands < handsWanted && t.problems.length < 20; night++) {
    const referee = new Referee(n);
    let paid: number[] = [];
    let said = 0;
    let ended: Extract<GameEvent, { kind: "night_ended" }> | null = null;
    /** Between the step the night ends on and night_ended, the game has given back and no happening has yet said so. */
    let owed = 0;
    const game: Told = new Game({
      seed: seed * 100000 + night,
      onEvent: (e, g) => {
        referee.see(e);
        t.happenings++;
        if (e.kind === "money_spent" && e.to === "house") paid.push(e.stacks);
        if (e.kind === "player_left") said += (backOf(e) ?? 0) / n.stackValue;
        if (e.kind === "night_ended") {
          ended = e;
          said = (backOf(e) ?? 0) / n.stackValue;
          owed = 0;
        }
        const v = g.view();
        if (g.totalStacks() !== g.expectedTotalStacks() || referee.total() !== referee.expectedTotal()) t.problems.push(`night ${night}, tick ${e.tick}, ${e.kind}: money was made or lost`);
        for (const s of v.order) if (referee.stacksOf(s) + (s === "You" ? owed : 0) !== v.seats[s].stacks) t.problems.push(`night ${night}, tick ${e.tick}, ${e.kind}: the referee counts ${referee.stacksOf(s)} stacks for ${s}, the table ${v.seats[s].stacks}`);
      },
    });
    /** The made-up shop: the orders paid for and not handed over, oldest first, each with the steps its serve still takes. */
    let held: { stacks: number; left: number }[] = [];
    let heldAtEnd: number | null = null;
    const shopSteps = () => {
      if (game.view().nightOver) {
        if (heldAtEnd === null) {
          heldAtEnd = held.reduce((sum, h) => sum + h.stacks, 0) + paid.reduce((sum, s) => sum + s, 0);
          owed = heldAtEnd - said;
        }
        held = [];
        paid = [];
        return;
      }
      for (const stacks of paid.splice(0)) {
        held.push({ stacks, left: 1 + r.int(60) });
        t.spends++;
      }
      if (held.length > 0 && --held[0].left <= 0) {
        held.shift();
        t.handedOver++;
      }
    };
    const anyInput = (): PlayerInput => {
      const roll = r.int(24);
      if (roll < 7) return { do: "push_stacks", stacks: 1 + r.int(roll === 0 ? 30 : 4) };
      if (roll < 10) return { do: "knock" };
      if (roll < 14) return { do: "cards_past_line", cards: [...new Set(Array.from({ length: r.int(5) }, () => r.int(5)))] };
      if (roll < 16) return { do: "show" };
      if (roll < 17) return { do: "stake_keys" };
      if (roll < 18) return { do: "spend", stacks: 1, to: MEN[r.int(3)], what: "thrown" };
      return { do: "spend", stacks: 1 + r.int(4), to: "house", what: "a thing" };
    };
    game.startNight();
    const leaveAfter = 3 + r.int(40);
    for (let steps = 0; !game.over; steps++) {
      if (steps > 400000) {
        t.problems.push(`night ${night}: did not end`);
        break;
      }
      game.tick++;
      game.shopHolds?.(held.reduce((sum, h) => sum + h.stacks, 0));
      const v = game.view();
      const step = game.pending()!;
      if (step.what === "end_night") game.advance();
      // he gets up at any point of a hand, a serve under way or not
      else if (v.handNumber >= leaveAfter && r.chance(0.02)) game.player({ do: "leave" });
      else if (step.actor !== "You") {
        if (r.chance(0.2)) game.player(anyInput());
        if (!game.over && game.pending() && game.pending()!.actor !== "You") game.advance();
      } else if (step.what === "stake_keys") {
        if (r.chance(0.5)) game.player(anyInput());
        else if (r.chance(0.8)) game.player({ do: "stake_keys" });
        else game.keysHoldRanOut();
      } else game.player(anyInput());
      shopSteps();
    }
    t.nights++;
    t.hands += referee.handsFinished;
    for (const p of referee.problems) t.problems.push(`night ${night}: ${p}`);
    const end = ended as Extract<GameEvent, { kind: "night_ended" }> | null;
    if (!end) t.problems.push(`night ${night}: night_ended was never said`);
    else {
      t.ends[end.reason] = (t.ends[end.reason] ?? 0) + 1;
      if (said !== (heldAtEnd ?? 0)) t.problems.push(`night ${night} (${end.reason}): the shop held ${heldAtEnd} stacks at the night's end, the happenings say ${said} were given back`);
      if (end.playerDollars !== game.view().seats.You.dollars) t.problems.push(`night ${night}: night_ended says ${end.playerDollars}, the table ${game.view().seats.You.dollars}`);
      if (said > 0) {
        t.givings++;
        t.stacksBack += said;
        t.backBy[end.reason] = (t.backBy[end.reason] ?? 0) + 1;
      }
    }
  }
  return t;
};

describe("a storm of 10,000 hands with a shop that holds prices: the money of every night is whole", () => {
  const t = storm(1987, 10000);
  it("plays at least 10,000 hands; the game's sum and the referee's are whole after every happening; at every night's end what was given back is what the shop held", () => {
    console.log(
      `MEASURED: ${t.hands} hands in ${t.nights} nights; ${t.happenings} happenings; ${t.spends} prices taken by the house, ${t.handedOver} things handed over; ` +
        `${t.givings} nights ended with a giving back (${JSON.stringify(t.backBy)}), ${t.stacksBack} stacks given back in all; nights ended ${JSON.stringify(t.ends)}; problems ${t.problems.length}`,
    );
    expect(t.problems.slice(0, 10)).toEqual([]);
    expect(t.hands).toBeGreaterThanOrEqual(10000);
  });
  it("the storm reached the corners: a giving back at a leave and at the keys kept, and nights with none", () => {
    expect(t.backBy.left ?? 0).toBeGreaterThan(0);
    expect(t.backBy.kept_keys ?? 0).toBeGreaterThan(0);
    expect(t.givings).toBeLessThan(t.nights);
    expect(Object.keys(t.ends).sort()).toEqual(["kept_keys", "left", "lost_keys_hand"]);
  });
});
