// A LAST PURCHASE PAID DURING THE ANTE, IN WHOLE LIVE NIGHTS (the lead's B9978, B9986 and B10011, Dec 17, 2026).
//
// The shop takes a price whenever Sal's hand comes to it. In an ordinary night that can be after the men have put
// their antes in and before the player has put in his: the purchase takes his last dollar, the game offers the keys
// in that very hand, and the men's antes already lie in the pot. The rule (src/game, the lead's 9046a48543): each
// man's ante counts once toward his stake against the keys, so the pot dealt for is three whole stakes.
// MEASURED on 616a2db5c1 (src/game of it under this file): each of the five nights below deals the keys hand for
// the three antes alone, 3 stacks, $30, and no man matches. On 9046a48543: 15 stacks, $150, each man 4 more.
//
// THE NIGHTS: night.later, the made-up player at the cards, the table's own mayTakeOff, the menu pressed round
// every 300 ticks from tick 30 as in tests/shop.nomoney-nights.ts.
//   the hairspray: seed 1, the head still, two presses given another thing (a boombox, then the hairspray) and
//   none after: his last twenty dollars go for the hairspray with three antes in.
//   the four of twenty: of seeds 1 to 10, the head still and looking round, the four nights in which the plain
//   pattern does it by itself (seed 1 looking round; seed 2 still; seed 9 still; seed 9 looking round). In seed 1
//   looking round an earlier, ordinary keys hand comes first and is left to the made-up player, who stakes and
//   wins it; the case is then the hairspray of hand 8 (the lead's own case of B9978).
// No tick of a night, no price and no count of stacks is written here: the stake and the ante are the game's own
// numbers, the price the catalog's. A night that no longer gives the case fails its first line and says so; it is
// then to be found again, not eased.
// THE STAKE: in the hand of the case the keys are staked by a move ten ticks after the offer (as
// tests/engine.keys-endings.test.ts does), so that the hand is played whatever the made-up player would choose.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import * as tableScene from "../src/scenes/table";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

const FIRST = 30;
const EVERY = 300;
const STAKE_AFTER = 10;
const MOST_TICKS = 400_000;
const SEATS = ["Donnie", "You", "Vince", "Sal"] as const;
const MEN = ["Donnie", "Vince", "Sal"] as const;
type Man = (typeof MEN)[number];
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const own = (tableScene as { mayTakeOff?: unknown }).mayTakeOff;

interface Night {
  readonly name: string;
  readonly seed: number;
  readonly round: boolean;
  /** Presses of the pattern given another thing, by the tick of the press. */
  readonly swap?: Readonly<Record<number, string>>;
  /** The last tick the pattern presses on. */
  readonly lastPress?: number;
}
const NIGHTS: readonly Night[] = [
  { name: "the hairspray: seed 1, the head still, a boombox and then the hairspray in the place of two presses, none after", seed: 1, round: false, swap: { 12330: "boombox", 12630: "hairspray" }, lastPress: 12630 },
  { name: "seed 1, the head looking round, the plain pattern", seed: 1, round: true },
  { name: "seed 2, the head still, the plain pattern", seed: 2, round: false },
  { name: "seed 9, the head still, the plain pattern", seed: 9, round: false },
  { name: "seed 9, the head looking round, the plain pattern", seed: 9, round: true },
];

interface Seen {
  real: boolean;
  /** The purchase that took his last dollar with antes in and his own not: null when the night gives none. */
  last: { tick: number; hand: number; item: string; dollars: number; price: number; antes: Record<Man, number>; carried: number; offeredOnTick: boolean; uid: string | null } | null;
  staked: boolean;
  matched: { man: string; stacks: number; dollars: number }[];
  atDeal: { potStacks: number; potDollars: number; putIn: Record<string, number> } | null;
  ended: { potStacks: number; potDollars: number; putIn: Record<string, number>; shared: number; odd: number; keysHand: boolean } | null;
  handedOver: boolean;
  spendsOfIt: number;
  /** Ticks on which the dollars of the four seats and the pot moved by anything but a price to the house or a man's top-up. */
  drift: string[];
  lastTick: number;
}

const play = (n: Night): Seen => {
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed: n.seed, autoplay: true });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  let stakeOn = -1;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      if (n.round) {
        const yaw = sweepYaw(now);
        inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      }
      const k = (now - FIRST) / EVERY;
      if (k >= 0 && Number.isInteger(k) && now <= (n.lastPress ?? MOST_TICKS)) inputs.presses.push(`shop.buy:${n.swap?.[now] ?? items[(k + n.seed) % items.length]}`);
      if (now === stakeOn) inputs.presses.push(`move:${JSON.stringify({ do: "stake_keys" })}`);
      return inputs;
    },
  });
  const seen: Seen = { real: shop.mayTakeOff === own, last: null, staked: false, matched: [], atDeal: null, ended: null, handedOver: false, spendsOfIt: 0, drift: [], lastTick: 0 };
  const total = (): number => {
    const v = world.game.view;
    return v ? SEATS.reduce((s, seat) => s + v.seats[seat].dollars, 0) + v.potDollars : 0;
  };
  let before = total();
  let antes: Partial<Record<string, number>> = {};
  let dealt = false;
  let carried = 0;
  let paidBefore = new Set<string>();
  while (!world.game.over && world.tick - night.startTick < MOST_TICKS) {
    night.engine.step(1);
    const tick = world.tick - night.startTick;
    seen.lastTick = tick;
    const v = world.game.view;
    if (!v) continue;
    let explained = 0;
    const kinds = world.game.happenings.map((h) => h.kind);
    for (const h of world.game.happenings) {
      if (h.kind === "hand_started") { antes = {}; dealt = false; carried = v.potStacks; }
      if (h.kind === "ante_paid") antes[h.seat] = h.stacks;
      if (h.kind === "deal_started") dealt = true;
      if (h.kind === "man_tops_up") explained += h.dollars;
      if (h.kind === "money_spent" && h.to === "house") {
        explained -= h.dollars;
        const menIn = MEN.filter((m) => antes[m] !== undefined);
        if (seen.last === null && !dealt && menIn.length > 0 && antes.You === undefined && v.seats.You.dollars === 0) {
          const payer = shop.buying.queue.find((o) => o.itemId === h.what && o.paid && !paidBefore.has(o.orderId));
          seen.last = {
            tick, hand: v.handNumber, item: h.what, dollars: h.dollars, price: SHOP_ITEMS.find((i) => i.id === h.what)?.price ?? -1,
            antes: { Donnie: antes.Donnie ?? 0, Vince: antes.Vince ?? 0, Sal: antes.Sal ?? 0 }, carried, offeredOnTick: kinds.includes("keys_offered"), uid: payer?.uid ?? null,
          };
        }
        if (seen.last && h.what === seen.last.item && tick >= seen.last.tick && seen.ended === null) seen.spendsOfIt++;
      }
      if (seen.last && v.handNumber === seen.last.hand) {
        if (h.kind === "keys_offered") stakeOn = tick + STAKE_AFTER;
        if (h.kind === "keys_staked") seen.staked = true;
        if (h.kind === "keys_matched") seen.matched.push({ man: h.man, stacks: h.stacks, dollars: h.dollars });
        if (h.kind === "deal_done" && seen.atDeal === null) seen.atDeal = { potStacks: v.potStacks, potDollars: v.potDollars, putIn: Object.fromEntries(SEATS.map((s) => [s, v.seats[s].putInThisHandStacks])) };
        if (h.kind === "pot_ended" && seen.ended === null) {
          seen.ended = { potStacks: h.potStacks, potDollars: h.potDollars, putIn: { ...h.putInStacks }, shared: Object.values(h.shares).reduce((a: number, b) => a + (b as number), 0), odd: h.oddStacksLeft, keysHand: h.keysHand };
        }
      }
    }
    const after = total();
    if (after - before !== explained) seen.drift.push(`tick ${tick}: ${before} to ${after}, ${explained} of it a price or a top-up [${[...new Set(kinds)].join(",")}]`);
    before = after;
    paidBefore = new Set(shop.buying.queue.filter((o) => o.paid).map((o) => o.orderId));
    if (seen.last?.uid && shop.buying.purchaseHistory.some((p) => p.uid === seen.last!.uid && p.itemId === seen.last!.item)) seen.handedOver = true;
    if (seen.ended !== null && (seen.handedOver || !shop.buying.queue.some((o) => o.uid === seen.last?.uid))) break;
  }
  return seen;
};

describe("a last purchase paid during the ante, in whole live nights: the men's antes count once toward the keys and the pot is three whole stakes (B9978, B9986), the list read", () => {
  let said = "";
  beforeAll(async () => {
    said = (await readTheList()).said;
  });

  for (const n of NIGHTS) {
    it(`${n.name}: a price takes his last dollar with antes in and his own not; the keys are offered on that tick; staked, every man is in for the whole stake by the deal, each ante counted once; the pot dealt for and the pot ended are three stakes; the thing is paid for once at its price and handed over; no dollar of the table goes anywhere unexplained`, () => {
      expect(said, "list read").toMatch(/THE LIST READ/);
      const g = config.game;
      const s = play(n);
      console.log(`MEASURED ${n.name}: ${JSON.stringify({ ...s, drift: s.drift.length })}`);
      expect(s.real, "the engine asks the table's own mayTakeOff").toBe(true);
      expect(s.last, "the night gives a purchase that takes his last dollar with antes in and his own ante not paid").not.toBeNull();
      const last = s.last!;
      expect(last.dollars, `the ${last.item}: the dollars taken, against the catalog's price`).toBe(last.price);
      expect(last.offeredOnTick, `the ${last.item}: the keys are offered on the tick its price is taken`).toBe(true);
      expect(s.staked, "the keys were staked").toBe(true);
      // Each man: his ante of this hand and what he matched are one whole stake, no more and no less.
      for (const man of MEN) {
        const more = s.matched.filter((m) => m.man === man);
        expect(more.length, `${man}: times he matched the keys`).toBe(1);
        expect(last.antes[man] + more[0].stacks, `${man}: his ante of the hand (${last.antes[man]}) and his match (${more[0].stacks}), against the stake`).toBe(g.keysMatchStacks);
        expect(more[0].dollars, `${man}: the dollars of his match`).toBe(more[0].stacks * g.stackValue);
      }
      const whole = last.carried + MEN.length * g.keysMatchStacks;
      expect(s.atDeal, "the keys hand was dealt").not.toBeNull();
      expect(s.atDeal!.putIn, "stacks each seat has in the hand at the deal").toEqual({ Donnie: g.keysMatchStacks, You: 0, Vince: g.keysMatchStacks, Sal: g.keysMatchStacks });
      expect([s.atDeal!.potStacks, s.atDeal!.potDollars], `the pot at the deal (${last.carried} stacks lay there before the hand)`).toEqual([whole, whole * g.stackValue]);
      expect(s.ended, "the keys hand ended").not.toBeNull();
      expect(s.ended!.keysHand, "the pot that ended is the keys hand's").toBe(true);
      expect(s.ended!.putIn, "stacks each seat put in, by the pot's end").toEqual({ Donnie: g.keysMatchStacks, You: 0, Vince: g.keysMatchStacks, Sal: g.keysMatchStacks });
      expect([s.ended!.potStacks, s.ended!.potDollars], "the pot that ended").toEqual([whole, whole * g.stackValue]);
      expect(s.ended!.shared + s.ended!.odd, "the stacks shared out and left over, against the pot").toBe(whole);
      // The delivery: paid once, handed over.
      expect(s.spendsOfIt, `the ${last.item}: times its price was taken, from that tick to the pot's end`).toBe(1);
      expect(s.handedOver, `the ${last.item}: handed over (a row of the shop's purchases)`).toBe(true);
      expect(s.drift, "ticks the table's dollars moved by anything but a price or a top-up").toEqual([]);
    }, 240_000);
  }
});
