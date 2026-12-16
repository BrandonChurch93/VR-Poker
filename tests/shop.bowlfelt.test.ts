// A BOWL OF PEANUTS COMES ON THE FELT OR NOT AT ALL (the lead's B9035 and B9051, Dec 16, 2026).
//
// BEFORE (MEASURED on e96f14ac6d, night.first seed 2, the player's first ante left waiting, Buy pressed for the
// peanuts on ticks 3569 and 4180): the first bowl came down on the felt at (0.22, 0.13) on 3853; for the second
// every one of the 6 listed places was blocked (three by the first bowl itself) and the table's own search found
// no place either, so its price was taken on 4217 and it came down by the floor at (0.352, 0.025, 0.860) on 4445,
// where the player takes the bowl and not a peanut.
// NOW (src/shop/cap.ts, SHOP_FELT_ONLY): such an order waits as an order waits for the cap's room. By ticks only:
//   - only the peanuts are such an order
//   - the second bowl with the first standing: it waits unpaid, ORDERED on its plate on every tick of the wait, no
//     dollar asked of the game, no serve begun, nothing named to go and no thing taken off (the first bowl is not
//     replaced), and on the guard's clock it leaves once with TABLE'S FULL; the card's dollars are what they were
//     before the press, one price paid in the night, one bowl, nothing by the floor
//   - the first bowl moved off its place (written into the world: a fixture, not the hands): the second is paid for
//     once and comes down on the felt at a listed place; two prices, two bowls, none by the floor
// What is NOT here: the hands moving the bowl (the table's and the hands' own rows); a place lost between the
// price and the slide (not met); the bowl's peanuts (the bowl builder's); a headset.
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

/** The night of seed 2 with the two presses; `moveOn`: the tick the first bowl is written off its place. */
const play = (upTo: number, moveOn: number | null) => {
  const night = startNight({ preset: "night.first", seed: 2, autoplay: false });
  const w = night.engine.world;
  const shop = night.set.shop.engine();
  night.setSource({ name: "scripted", at: (tick: number) => { const inputs = stillInputs(tick, config); inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never; if (tick === FIRST_PRESS || tick === SECOND_PRESS) inputs.presses.push(`shop.buy:${ITEM}`); return inputs; } } as never);
  const paid: number[] = [];
  const plates = new Map<number, string>();
  const serves = new Map<string, number>();
  const named: string[] = [];
  const full: number[] = [];
  let dollarsBeforeSecond = -1;
  let firstBowlAt: number[] | null = null;
  let firstBowlMovedByGame = false;
  while (w.tick < upTo) {
    if (w.tick === SECOND_PRESS - 1) dollarsBeforeSecond = shop.availableDollars;
    night.engine.step(1);
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house" && h.what === ITEM) paid.push(w.tick);
    if (w.tick > SECOND_PRESS) plates.set(w.tick, plateText(plateFromWorld(w.shop, ITEM)));
    if (w.shop.serve && !serves.has(w.shop.serve.uid)) serves.set(w.shop.serve.uid, w.tick);
    for (const uid of w.shop.gone ?? []) named.push(`gone ${uid}`);
    if (w.shop.takeOff) named.push(`takeOff ${w.shop.takeOff.thing}`);
    for (const f of w.shop.full ?? []) if (f.tick === w.tick) full.push(w.tick);
    const b1 = w.things.list.find((t) => t.id === "bought.1");
    if (b1 && b1.where === "table" && w.tick > SECOND_PRESS) {
      if (moveOn !== null && w.tick === moveOn) b1.p = [-0.168, b1.p[1], 0.044];
      else if (firstBowlAt === null) firstBowlAt = [b1.p[0], b1.p[2]];
      else if (moveOn === null && Math.hypot(b1.p[0] - firstBowlAt[0]!, b1.p[2] - firstBowlAt[1]!) > 1e-6) firstBowlMovedByGame = true;
    }
  }
  const bowls = w.things.list.filter((t) => t.kind === "peanut_bowl" && typeof t.data?.bought === "string").map((t) => ({ id: t.id, where: t.where, at: [Number(t.p[0].toFixed(3)), Number(t.p[2].toFixed(3))] }));
  return { w, shop, paid, plates, serves, named, full, dollarsBeforeSecond, firstBowlMovedByGame, bowls };
};

describe("shop.bowlfelt: a bowl of peanuts comes on the felt or not at all (B9051)", () => {
  vi.setConfig({ testTimeout: 600_000 });
  beforeAll(async () => { await readTheList(); });

  it("only the peanuts are such an order", () => {
    expect([...SHOP_FELT_ONLY]).toEqual([ITEM]);
  });

  it("the second bowl with the first standing: it waits unpaid with ORDERED on its plate, nothing is named to go or taken off, and on the guard's clock it leaves once with TABLE'S FULL; one price paid, one bowl, none by the floor, the card's dollars as before the press", () => {
    const n = play(SECOND_PRESS + LIMIT + 900, null);
    // One price in the night, the first bowl's, before the second press.
    expect(n.paid.length).toBe(1);
    expect(n.paid[0]).toBeLessThan(SECOND_PRESS);
    expect([...n.serves.keys()]).toEqual(["bought.1"]);
    expect(n.named).toEqual([]);
    expect(n.firstBowlMovedByGame).toBe(false);
    // It left once, no sooner than the guard's limit after the press.
    expect(n.full.length).toBe(1);
    const left = n.full[0]!;
    expect(left - SECOND_PRESS).toBeGreaterThanOrEqual(LIMIT);
    // ORDERED on every tick of the wait, TABLE'S FULL from the tick it left, BUY at the end.
    const words = [...n.plates].filter(([tick]) => tick < left).map(([, word]) => word);
    expect([...new Set(words)]).toEqual(["ORDERED"]);
    expect(n.plates.get(left)).toBe("TABLE'S FULL");
    expect([...n.plates.values()].at(-1)).toBe("BUY");
    expect(n.w.shop.orders).toEqual([]);
    // The card's dollars: less the price while it waited, and what they were before the press once it left.
    expect(n.shop.availableDollars).toBe(n.dollarsBeforeSecond);
    expect(n.w.shop.bought.map((b) => b.uid)).toEqual(["bought.1"]);
    expect(n.bowls.map((b) => [b.id, b.where])).toEqual([["bought.1", "table"]]);
  });

  it("the first bowl off its place (a fixture): the second is paid for once and comes down on the felt at a listed place; two prices, two bowls, none by the floor", () => {
    const MOVED = SECOND_PRESS + 420;
    const n = play(MOVED + 600, MOVED);
    expect(n.paid.length).toBe(2);
    expect(n.paid[1]).toBeGreaterThan(MOVED);
    expect([...n.serves.keys()]).toEqual(["bought.1", "bought.2"]);
    expect(n.serves.get("bought.2")).toBeGreaterThan(MOVED);
    expect([n.named, n.full]).toEqual([[], []]);
    expect(n.w.shop.bought.map((b) => b.uid)).toEqual(["bought.1", "bought.2"]);
    expect(n.bowls.map((b) => [b.id, b.where])).toEqual([["bought.1", "table"], ["bought.2", "table"]]);
    const listed = servePlacesOf(ITEM).map((p) => [Number(p.at[0].toFixed(3)), Number(p.at[1].toFixed(3))]);
    expect(listed).toContainEqual(n.bowls[1]!.at);
    expect(n.shop.availableDollars).toBe(n.dollarsBeforeSecond - PRICE);
  });
});
