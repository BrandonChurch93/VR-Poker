// A THING IS BOUGHT WHEN IT LIES THERE, NOT AT A TICK OF THE TEST'S (the lead's B10183 and B10194, Dec 17, 2026:
// "use the actual delivered marker and prove no premature debit, grab or use before delivery"; "do not mask the
// delay or test at an arbitrary later tick; retain the deadline the kit actually sets").
//
// THE KIT'S OWN DEADLINE (kit/13-SHOP.md, section 4): "Buy takes the price ... Sal reaches over and takes them ...
// reaches under ... and slides the thing across"; "Sal serves at the next gap in the game's own talk (level 1) and
// never while he is dealing". No tick is named. What is set is this, and each line is read here on every tick:
//   1. from the press to his reach, something NAMED keeps him on every tick: the price is being taken (the tick of
//      the shop's debit and the tick of the game's money_spent), or a name of computeServeGate, read from the world
//      alone (he takes money owed him, the table waits on him, a level-1 line is said, he deals or a deal is about
//      to start, a take-off runs, his hand is not home, the night is over). His reach begins on the tick after the
//      first read with nothing named. A tick more with nothing named and no reach is a tick lost: red;
//   2. his reach and slide take shop.reachUnderSeconds + shop.slideAcrossSeconds, plus only the ticks the serve's
//      own row stood (`since` moved on with the phase, his body in another action of the game's): no tick more;
//   3. the thing lies where it was slid to on the tick after the bought row, at the latest.
// The wait itself ends by the guard alone (SHOP_WAIT_LIMIT_SECONDS of ticks with nothing named): past it, red.
//
// AND WHAT A WAIT MAY NOT HIDE, each read on every tick from the press:
//   - one debit: one row of world.shop.spends and one money_spent of the game's for the purchase, each of the
//     price, and the player's money down by the price once;
//   - the money held: one row of world.shop.held of the price from the tick after the press to the tick before
//     the bought row, none from the bought row on; one order's row at the most; one bought row;
//   - nothing of the order before its time: no thing of it in the world before his slide; through the slide it
//     is in no hand and lies nowhere.
// READ AND KEPT APART (`offered`, its own row in tests/shop.drawnhead-asks.test.ts): the ticks before the bought
// row on which the hands' port offers the thing to a hand (tablePort.all).
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { tablePort } from "../src/hands/table-port";
import { SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { priceInStacks, secondsToTicks, type ShopItemId } from "../src/shop/catalog";
import { computeServeGate } from "../src/shop/system";

export interface DeliveredRead {
  item: string;
  uid: string | null;
  /** The tick the order's row was first read, his reach began, his slide began, the bought row came, the thing lay there: -1 while not read. */
  orderTick: number; reachTick: number; slideTick: number; boughtTick: number; lyingTick: number;
  /** Ticks between the order and his reach on which the gate named nothing that keeps him. */
  freeTicks: number[];
  /** What kept him, by name, and for how many ticks. */
  keptBy: Record<string, number>;
  /** Ticks of the serve on which its row stood (`since` moved on in the same phase). */
  stoodTicks: number;
  spends: { tick: number; stacks: number; to: string; what: string }[];
  gameSpends: { tick: number; stacks: number; to: string; what: string }[];
  /** The player's money as the game's view tells it: on the first tick read and after each change. */
  dollars: { tick: number; dollars: number }[];
  /** Ticks on which the rows of world.shop.held for the order were not as they must be. */
  heldWrong: string[];
  mostOrders: number; mostBought: number;
  /** What of the order was there before its time, each with its tick. */
  early: string[];
  /** The ticks before the bought row on which the hands' port offered a thing of the order to the hands. */
  offered: number[];
  /** Why the wait was given up, or null: delivered. */
  gaveUp: string | null;
}

const REACH_TICKS = secondsToTicks(config.shop.reachUnderSeconds, config);
const SLIDE_TICKS = secondsToTicks(config.shop.slideAcrossSeconds, config);
const GUARD_TICKS = secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config);
/** NOT A DEADLINE and never a tick anything is read on: a world that neither serves nor ends cannot spin a run for ever. Reaching it is red. */
const NO_NIGHT_IS_THIS_LONG_TICKS = 3 * 60 * 60 * config.clock.tickHz;

/**
 * Steps the night a tick at a time until the thing of the first order of `item` lies where it was slid to
 * (`lies`: by default asleep and not in the air), reading every tick. `each` is called after each step, before the read.
 * Never throws for the shop's sake: what went wrong is in the read (`gaveUp`), for `deliveredFaults` to say.
 */
export const stepToDelivered = (world: World, step: () => void, item: ShopItemId, each?: () => void, lies: (t: World["things"]["list"][number]) => boolean = (t) => t.asleep === true && t.where !== "air" && t.where !== "away"): DeliveredRead => {
  const r: DeliveredRead = { item, uid: null, orderTick: -1, reachTick: -1, slideTick: -1, boughtTick: -1, lyingTick: -1, freeTicks: [], keptBy: {}, stoodTicks: 0, spends: [], gameSpends: [], dollars: [], heldWrong: [], mostOrders: 0, mostBought: 0, early: [], offered: [], gaveUp: null };
  const price = priceInStacks(item, config);
  const first = world.tick;
  let was: { phase: string; since: number } | null = null;
  for (;;) {
    step();
    each?.();
    const tick = world.tick;
    const shop = world.shop;
    const orders = shop.orders.filter((o) => o.item === item);
    const bought = shop.bought.filter((b) => b.item === item);
    r.mostOrders = Math.max(r.mostOrders, orders.length);
    r.mostBought = Math.max(r.mostBought, bought.length);
    if (r.uid === null && orders.length > 0) { r.uid = orders[0]!.uid; r.orderTick = tick; }
    let priceTaken = false;
    for (const s of shop.spends) { r.spends.push({ tick, stacks: s.stacks, to: String(s.to), what: s.what }); if (s.to === "house") priceTaken = true; }
    for (const h of world.game.happenings) if (h.kind === "money_spent") { r.gameSpends.push({ tick, stacks: h.stacks, to: String(h.to), what: h.what }); if (h.to === "house") priceTaken = true; }
    const dollars = world.game.view?.seats?.You?.dollars;
    if (typeof dollars === "number" && (r.dollars.length === 0 || r.dollars[r.dollars.length - 1]!.dollars !== dollars)) r.dollars.push({ tick, dollars });
    if (r.uid === null) {
      if (tick - first >= NO_NIGHT_IS_THIS_LONG_TICKS) { r.gaveUp = `no order of ${item} by tick ${tick}`; return r; }
      continue;
    }
    const uid = r.uid;
    const serve = shop.serve && shop.serve.uid === uid ? shop.serve : null;
    const row = bought.find((b) => b.uid === uid);
    if (row && r.boughtTick < 0) r.boughtTick = tick;
    if (serve?.phase === "reaching_under" && r.reachTick < 0) r.reachTick = tick;
    if (serve?.phase === "sliding" && r.slideTick < 0) r.slideTick = tick;
    if (serve && was && serve.phase === was.phase && serve.since > was.since) r.stoodTicks += 1;
    was = serve ? { phase: serve.phase, since: serve.since } : null;
    // The money held.
    const held = shop.held.filter((h) => h.uid === uid);
    if (r.boughtTick < 0 && tick > r.orderTick && !(held.length === 1 && held[0]!.item === item && held[0]!.stacks === price)) r.heldWrong.push(`tick ${tick}: ${JSON.stringify(held)} before the bought row`);
    if (r.boughtTick >= 0 && held.length > 0) r.heldWrong.push(`tick ${tick}: ${JSON.stringify(held)} with the thing bought`);
    // Nothing of the order before its time.
    const things = world.things.list.filter((t) => t && t.data?.bought === uid);
    if (r.boughtTick < 0) {
      if (things.length > 0 && r.slideTick < 0) r.early.push(`tick ${tick}: ${things.map((t) => `${t.id} ${t.where}`).join(", ")} in the world before his slide`);
      const offered = new Set(tablePort.all(world).map((s) => s.id));
      for (const t of things) {
        if (t.heldBy !== null) r.early.push(`tick ${tick}: ${t.id} in the ${t.heldBy} hand before the bought row`);
        if (offered.has(t.id) && r.offered[r.offered.length - 1] !== tick) r.offered.push(tick);
        if (t.where !== "air" && t.where !== "away") r.early.push(`tick ${tick}: ${t.id} lies (${t.where}) before the bought row`);
      }
    }
    // What keeps him, before his reach.
    if (r.reachTick < 0 && r.boughtTick < 0) {
      const g = computeServeGate(world, config);
      const names: string[] = [];
      if (priceTaken) names.push("the price is being taken");
      if (g.salTakesMoney) names.push("he takes money owed him");
      if (g.tableWaitsOnSal) names.push("the table waits on him");
      if (g.level1TalkActive) names.push("a level-1 line is said");
      if (g.salDealing) names.push("he deals");
      if (g.dealImminent) names.push("a deal is about to start");
      if (shop.takeOff) names.push("a take-off runs");
      if (typeof g.salServes === "string") names.push("his hand is not home");
      if (g.nightOver) names.push("the night is over");
      if (names.length === 0) r.freeTicks.push(tick);
      for (const name of names) r.keptBy[name] = (r.keptBy[name] ?? 0) + 1;
      if (g.nightOver) { r.gaveUp = `the night ended on tick ${tick} with the order not begun`; return r; }
      if (r.freeTicks.length >= GUARD_TICKS) { r.gaveUp = `${r.freeTicks.length} ticks with nothing named keeping him and no reach: the guard's ${SHOP_WAIT_LIMIT_SECONDS} s, by tick ${tick}`; return r; }
      if (orders.length === 0 && held.length === 0) { r.gaveUp = `the order left the queue on tick ${tick} with nothing bought`; return r; }
    }
    if (r.reachTick >= 0 && r.boughtTick < 0 && tick - r.reachTick - r.stoodTicks > REACH_TICKS + SLIDE_TICKS) { r.gaveUp = `his reach and slide ran past ${REACH_TICKS} + ${SLIDE_TICKS} ticks (begun on ${r.reachTick}, stood ${r.stoodTicks}) by tick ${tick}`; return r; }
    if (row && things.length > 0 && things.every(lies)) { r.lyingTick = tick; return r; }
    if (r.boughtTick >= 0 && tick - r.boughtTick > 1) { r.gaveUp = `the bought row came on tick ${r.boughtTick} and its thing does not lie there on tick ${tick}`; return r; }
    if (tick - first >= NO_NIGHT_IS_THIS_LONG_TICKS) { r.gaveUp = `not delivered and not ended by tick ${tick}`; return r; }
  }
};

/** Everything of a read that is not as the kit sets it, in words; empty when the delivery was the kit's. */
export const deliveredFaults = (r: DeliveredRead): string[] => {
  const out: string[] = [];
  const price = priceInStacks(r.item as ShopItemId, config);
  if (r.gaveUp) out.push(r.gaveUp);
  if (r.freeTicks.length > 1 || (r.freeTicks.length === 1 && r.reachTick >= 0 && r.freeTicks[0] !== r.reachTick - 1)) out.push(`ticks lost before his reach (nothing named kept him): ${r.freeTicks.join(", ")}; his reach began on ${r.reachTick}`);
  if (r.boughtTick >= 0 && r.boughtTick - r.reachTick - r.stoodTicks !== REACH_TICKS + SLIDE_TICKS) out.push(`his reach and slide took ${r.boughtTick - r.reachTick} ticks with ${r.stoodTicks} stood, not ${REACH_TICKS} + ${SLIDE_TICKS}`);
  if (r.boughtTick >= 0 && r.slideTick - r.reachTick - r.stoodTicks > REACH_TICKS) out.push(`his slide began ${r.slideTick - r.reachTick} ticks after his reach with ${r.stoodTicks} stood: later than ${REACH_TICKS}`);
  if (r.lyingTick >= 0 && r.lyingTick - r.boughtTick > 1) out.push(`the thing lay there ${r.lyingTick - r.boughtTick} ticks after the bought row`);
  const bySpends = r.spends.filter((s) => s.to === "house");
  if (!(bySpends.length === 1 && bySpends[0]!.stacks === price && bySpends[0]!.tick === r.orderTick)) out.push(`the shop's debits: ${JSON.stringify(r.spends)}, not one of ${price} stacks on the order's tick ${r.orderTick}`);
  const byGame = r.gameSpends.filter((s) => s.to === "house");
  if (!(byGame.length === 1 && byGame[0]!.stacks === price)) out.push(`the game's money_spent to the house: ${JSON.stringify(r.gameSpends)}, not one of ${price} stacks`);
  if (r.dollars.length >= 1) {
    const drops = r.dollars.slice(1).map((d, i) => r.dollars[i]!.dollars - d.dollars);
    if (!(drops.length === 1 && drops[0] === price * config.game.stackValue)) out.push(`the player's money: ${JSON.stringify(r.dollars)}, not down once by $${price * config.game.stackValue}`);
  } else out.push("the player's money was not read");
  if (r.heldWrong.length > 0) out.push(`the price held: ${r.heldWrong.length} ticks wrong, the first ${r.heldWrong[0]}`);
  if (r.mostOrders > 1) out.push(`${r.mostOrders} orders' rows at once`);
  if (r.mostBought !== 1) out.push(`${r.mostBought} bought rows`);
  if (r.early.length > 0) out.push(`before its time: ${r.early.length} reads, the first ${r.early[0]}`);
  return out;
};

/** The read in a line, for the rows' own words. */
export const deliveredTold = (r: DeliveredRead): string =>
  `the order ${r.uid} of ${r.item} on tick ${r.orderTick}; kept from it ${Object.entries(r.keptBy).map(([k, n]) => `${k} ${n}`).join(", ") || "by nothing"}; ticks with nothing named: ${r.freeTicks.join(", ") || "none"}; his reach from ${r.reachTick}, stood ${r.stoodTicks}, his slide from ${r.slideTick}, the bought row on ${r.boughtTick}, lying on ${r.lyingTick}; debits ${JSON.stringify(r.spends)}, the game's ${JSON.stringify(r.gameSpends)}; the player's money ${r.dollars.map((d) => `$${d.dollars} from ${d.tick}`).join(", ")}`;
