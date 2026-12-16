// A BOWL OF PEANUTS COMES ON THE FELT OR NOT AT ALL (the lead's B9035 and B9051, Dec 16, 2026).
//
// BEFORE (MEASURED on e96f14ac6d, night.first seed 2, the player's first ante left waiting, Buy pressed for the
// peanuts on ticks 3569 and 4180): the first bowl came down on the felt at (0.22, 0.13) on 3853; for the second
// every one of the 6 listed places was blocked (three by the first bowl itself) and the table's own search found
// no place either, so its price was taken on 4217 and it came down by the floor at (0.352, 0.025, 0.860) on 4445,
// where the player takes the bowl and not a peanut.
// NOW (src/shop/cap.ts, SHOP_FELT_ONLY; the lead's B9062 and B9087): no second bowl by the floor while a bought
// bowl stands on the felt. By ticks only:
//   - only the peanuts are such an order
//   - the second bowl with the first standing full: refused on the tick its turn comes, sooner than the guard's
//     limit; no dollar asked of the game, no serve begun, nothing named to go and no thing taken off (the first
//     bowl is not replaced); ORDERED on its plate until then and TABLE'S FULL from that tick; the card's dollars
//     as before the press; a glass pressed behind it is paid for once and handed over (no order waits behind it)
//   - the first bowl moved off its place (written into the world: a fixture, not the hands): the second is paid for
//     once and comes down on the felt at a listed place; two prices, two bowls, none by the floor
//   - the first bowl gone out of the room (a fixture): the second is paid for once and comes on the felt
//   - the first bowl EMPTY (data.peanutsLeft 0 written: a fixture, the bowl builder's field) and the head turned
//     away: the second waits unpaid, Sal takes the empty bowl off by the take-off's own rules, then the second is
//     paid for once and comes on the felt; one bowl stands
//   - no bought bowl on the felt (preset shop.lighter, a lighter, a glass and a whiskey bottle, the peanuts pressed
//     on 960): the bowl is not refused and does not wait for a bowl: paid for once and served as before
// What is NOT here: the hands moving the bowl or eating the last peanut (the table's and the hands' own rows); a
// place lost between the price and the slide (not met); where a first bowl lands with the felt full (the table's
// list; by the floor today); a headset.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { servePlacesOf } from "../src/scenes/table/bought";
import { SHOP_FELT_ONLY, SHOP_WAIT_LIMIT_SECONDS } from "../src/shop/cap";
import { secondsToTicks, SHOP_ITEMS } from "../src/shop/catalog";
import { plateFromWorld, plateText } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";

const ITEM = "peanuts" as const;
const PRICE = SHOP_ITEMS.find((i) => i.id === ITEM)!.price;
const LIMIT = secondsToTicks(SHOP_WAIT_LIMIT_SECONDS, config);
const FIRST_PRESS = 3569;
const SECOND_PRESS = 4180;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];

/** What a row may do to the world after a step: a fixture, never the hands. */
type Fixture = (w: ReturnType<typeof startNight>["engine"]["world"], tick: number) => void;
const bowlOne = (w: ReturnType<typeof startNight>["engine"]["world"]) => w.things.list.find((t) => t.id === "bought.1");
const headQ = (yawDeg: number): number[] => { const h = (yawDeg * Math.PI) / 360; return [0, Math.sin(h), 0, Math.cos(h)]; };

/** The night of seed 2 with the two presses; `fixture` after each step; `glassOn`: a glass pressed on that tick; `yawFrom`: the head turned right round from that tick. */
const play = (upTo: number, fixture: Fixture | null = null, glassOn: number | null = null, yawFrom: number | null = null) => {
  const night = startNight({ preset: "night.first", seed: 2, autoplay: false });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({ name: "scripted", at: (tick: number) => {
    const inputs = stillInputs(tick, config);
    inputs.head = { p: EYE, q: yawFrom !== null && tick >= yawFrom ? headQ(170) : [0, 0, 0, 1] } as never;
    if (tick === FIRST_PRESS || tick === SECOND_PRESS) inputs.presses.push(`shop.buy:${ITEM}`);
    if (tick === glassOn) inputs.presses.push("shop.buy:glass");
    return inputs;
  } } as never);
  const paid: number[] = [];
  const paidGlass: number[] = [];
  const plates = new Map<number, string>();
  const serves = new Map<string, number>();
  const named: string[] = [];
  const full: number[] = [];
  let dollarsBeforeSecond = -1;
  while (w.tick < upTo) {
    if (w.tick === SECOND_PRESS - 1) dollarsBeforeSecond = shop.availableDollars;
    night.engine.step(1);
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house") (h.what === ITEM ? paid : h.what === "glass" ? paidGlass : []).push(w.tick);
    if (w.tick > SECOND_PRESS) plates.set(w.tick, plateText(plateFromWorld(w.shop, ITEM)));
    if (w.shop.serve && !serves.has(w.shop.serve.uid)) serves.set(w.shop.serve.uid, w.tick);
    for (const uid of w.shop.gone ?? []) if (!named.includes(`gone ${uid}`)) named.push(`gone ${uid}`);
    if (w.shop.takeOff && !named.includes(`takeOff ${w.shop.takeOff.thing}`)) named.push(`takeOff ${w.shop.takeOff.thing}`);
    for (const f of w.shop.full ?? []) if (f.tick === w.tick) full.push(w.tick);
    if (fixture) fixture(w, w.tick);
  }
  const bowls = w.things.list.filter((t) => t.kind === "peanut_bowl" && typeof t.data?.bought === "string" && t.where !== "away").map((t) => ({ id: t.id, where: t.where, at: [Number(t.p[0].toFixed(3)), Number(t.p[2].toFixed(3))] }));
  const things = w.things.list.filter((t) => typeof t.data?.bought === "string" && t.where !== "away").map((t) => `${t.id} ${t.kind} ${t.where}`);
  return { w, shop, paid, paidGlass, plates, serves, named, full, dollarsBeforeSecond, bowls, things };
};
const LISTED = () => servePlacesOf(ITEM).map((p) => [Number(p.at[0].toFixed(3)), Number(p.at[1].toFixed(3))]);

describe("shop.bowlfelt: no second bowl by the floor while one stands on the felt (B9051, B9062, B9087)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });

  it("only the peanuts are such an order", () => {
    expect([...SHOP_FELT_ONLY]).toEqual([ITEM]);
  });

  it("the second bowl with the first standing full: refused on the tick its turn comes, sooner than the guard's limit, with TABLE'S FULL; no price, no serve, nothing named or taken off, the card's dollars as before the press; the glass pressed behind it is paid for once and handed over", () => {
    const GLASS = SECOND_PRESS + 10;
    const n = play(SECOND_PRESS + 900, null, GLASS);
    // One price for peanuts in the night, the first bowl's, before the second press.
    expect(n.paid.length).toBe(1);
    expect(n.paid[0]).toBeLessThan(SECOND_PRESS);
    expect(n.named).toEqual([]);
    // It left once, and sooner than the guard's limit: no order stood behind it to the limit.
    expect(n.full.length).toBe(1);
    const left = n.full[0]!;
    expect(left).toBeGreaterThan(SECOND_PRESS);
    expect(left - SECOND_PRESS).toBeLessThan(LIMIT);
    // ORDERED on every tick until it left, TABLE'S FULL from that tick, BUY at the end.
    const words = [...n.plates].filter(([tick]) => tick < left).map(([, word]) => word);
    expect([...new Set(words)]).toEqual(["ORDERED"]);
    expect(n.plates.get(left)).toBe("TABLE'S FULL");
    expect([...n.plates.values()].at(-1)).toBe("BUY");
    // The glass behind it: its price once, its serve begun, handed over; the bowl was never served.
    expect(n.paidGlass.length).toBe(1);
    expect([...n.serves.keys()]).toEqual(["bought.1", "bought.3"]);
    expect(n.w.shop.orders).toEqual([]);
    expect(n.w.shop.bought.map((b) => b.uid)).toEqual(["bought.1", "bought.3"]);
    expect(n.things).toEqual(["bought.1 peanut_bowl table", "bought.3 glass table"]);
    expect(n.shop.availableDollars).toBe(n.dollarsBeforeSecond - SHOP_ITEMS.find((i) => i.id === "glass")!.price);
    console.log(`MEASURED shop.bowlfelt, the second bowl refused: pressed on ${SECOND_PRESS}, left on ${left} (${left - SECOND_PRESS} ticks; the guard's limit ${LIMIT}); the glass pressed on ${GLASS}, its price on ${n.paidGlass[0]}, its serve begun on ${n.serves.get("bought.3")}`);
  });

  it("the first bowl off its place (a fixture): the second is paid for once and comes down on the felt at a listed place; two prices, two bowls, none by the floor", () => {
    // Moved before the second order's turn comes: written on the tick of the press.
    const n = play(SECOND_PRESS + 900, (w, tick) => { const b = bowlOne(w); if (b && tick === SECOND_PRESS) b.p = [-0.168, b.p[1], 0.044]; });
    expect(n.paid.length).toBe(2);
    expect(n.paid[1]).toBeGreaterThan(SECOND_PRESS);
    expect([...n.serves.keys()]).toEqual(["bought.1", "bought.2"]);
    expect([n.named, n.full]).toEqual([[], []]);
    expect(n.w.shop.bought.map((b) => b.uid)).toEqual(["bought.1", "bought.2"]);
    expect(n.bowls.map((b) => [b.id, b.where])).toEqual([["bought.1", "table"], ["bought.2", "table"]]);
    expect(LISTED()).toContainEqual(n.bowls[1]!.at);
    expect(n.shop.availableDollars).toBe(n.dollarsBeforeSecond - PRICE);
  });

  it("the first bowl gone out of the room (a fixture): the second is paid for once and comes down on the felt at a listed place; nothing refused", () => {
    const n = play(SECOND_PRESS + 900, (w, tick) => { const b = bowlOne(w); if (b && tick === SECOND_PRESS) b.where = "away"; });
    expect(n.paid.length).toBe(2);
    expect([...n.serves.keys()]).toEqual(["bought.1", "bought.2"]);
    expect([n.named, n.full]).toEqual([[], []]);
    expect(n.bowls.map((b) => [b.id, b.where])).toEqual([["bought.2", "table"]]);
    expect(LISTED()).toContainEqual(n.bowls[0]!.at);
    expect(n.shop.availableDollars).toBe(n.dollarsBeforeSecond - PRICE);
  });

  it("the first bowl EMPTY (peanutsLeft 0, a fixture) and the head turned away: the second waits unpaid, Sal takes the empty bowl off, then the second is paid for once and comes on the felt; one bowl stands", () => {
    const n = play(SECOND_PRESS + 2400, (w, tick) => { const b = bowlOne(w); if (b && tick === SECOND_PRESS - 1) b.data = { ...b.data, peanutsLeft: 0 }; }, null, SECOND_PRESS + 60);
    expect(n.named).toEqual(["takeOff bought.1"]);
    expect(n.full).toEqual([]);
    expect(n.paid.length).toBe(2);
    // The price after the empty bowl was named to go, never before.
    const tookOff = n.w.shop.takeOff;
    expect(tookOff ?? null).toBeNull();
    expect([...n.serves.keys()]).toEqual(["bought.1", "bought.2"]);
    expect(n.bowls.map((b) => [b.id, b.where])).toEqual([["bought.2", "table"]]);
    expect(LISTED()).toContainEqual(n.bowls[0]!.at);
    expect(n.shop.availableDollars).toBe(n.dollarsBeforeSecond - PRICE);
    console.log(`MEASURED shop.bowlfelt, the empty bowl: the second pressed on ${SECOND_PRESS}, its price on ${n.paid[1]}, its serve begun on ${n.serves.get("bought.2")} (${n.serves.get("bought.2")! - SECOND_PRESS} ticks from the press)`);
  });

  it("no bought bowl on the felt (preset shop.lighter, a lighter, a glass and a whiskey bottle bought, the peanuts pressed on 960): not refused, paid for once and served", () => {
    const night = startNight({ preset: "shop.lighter", seed: config.seed });
    const w = night.engine.world;
    const buys = ["glass", "whiskey_bottle", ITEM];
    night.setSource({ name: "scripted", at: (tick: number) => { const inputs = stillInputs(tick, config); inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never; buys.forEach((item, i) => { if (tick === night.startTick + 300 + i * 330) inputs.presses.push(`shop.buy:${item}`); }); return inputs; } } as never);
    const paid: number[] = [];
    let full = 0;
    let served = -1;
    for (let i = 0; i < 2600; i++) {
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house" && h.what === ITEM) paid.push(w.tick - night.startTick);
      full += (w.shop.full ?? []).filter((f) => f.tick === w.tick).length;
      if (served < 0 && w.shop.serve && w.things.list.some((t) => t.kind === "peanut_bowl" && t.data?.bought === w.shop.serve!.uid)) served = w.tick - night.startTick;
    }
    expect(full).toBe(0);
    expect(paid.length).toBe(1);
    expect(served).toBeGreaterThan(960);
    const bowl = w.things.list.find((t) => t.kind === "peanut_bowl" && typeof t.data?.bought === "string")!;
    console.log(`MEASURED shop.bowlfelt, no bought bowl on the felt (shop.lighter): the peanuts pressed on 960, the price on ${paid[0]}, the bowl ${bowl.where} at (${bowl.p.map((v) => v.toFixed(3)).join(", ")})`);
  });
});
