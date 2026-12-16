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
//   - no bought bowl on the felt and no place for one (preset shop.lighter, a lighter, a glass and a whiskey bottle,
//     the peanuts pressed on 960): refused unpaid at its turn, TABLE'S FULL, no bowl by the floor (B9140)
//   - a lighter, then the peanuts (night.first seed 1987): refused unpaid at its turn, the glass behind it served;
//     with the lighter and the glass gone (a fixture) the peanuts pressed again are paid for once, on the felt
//   - the same by the mouse alone (the tile and Buy clicked on the held card): the card's dollars unchanged by the
//     refused peanuts, the glass paid for and on the felt, the lighter seen from the seat and taken
// What is NOT here: the hands moving the bowl or eating the last peanut (the table's and the hands' own rows); a
// place lost between the price and the slide (not met); a headset.
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs } from "../src/core/world";
import { servePlacesOf } from "../src/scenes/table/bought";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { HandSide, Vec3 } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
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

  it("no bought bowl on the felt and no place for one (preset shop.lighter, a lighter, a glass and a whiskey bottle bought, the peanuts pressed on 960): refused unpaid at its turn, TABLE'S FULL, no bowl by the floor (B9140)", () => {
    const night = startNight({ preset: "shop.lighter", seed: config.seed });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    const buys = ["glass", "whiskey_bottle", ITEM];
    night.setSource({ name: "scripted", at: (tick: number) => { const inputs = stillInputs(tick, config); inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never; buys.forEach((item, i) => { if (tick === night.startTick + 300 + i * 330) inputs.presses.push(`shop.buy:${item}`); }); return inputs; } } as never);
    const paid: number[] = [];
    const spent: string[] = [];
    const full: number[] = [];
    let before = -1;
    for (let i = 0; i < 2600; i++) {
      if (w.tick - night.startTick === 959) before = shop.availableDollars;
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house") { spent.push(String(h.what)); if (h.what === ITEM) paid.push(w.tick - night.startTick); }
      for (const f of w.shop.full ?? []) if (f.tick === w.tick) full.push(w.tick - night.startTick);
    }
    const bowls = w.things.list.filter((t) => t.kind === "peanut_bowl" && typeof t.data?.bought === "string" && t.where !== "away");
    const after = shop.availableDollars;
    console.log(`MEASURED shop.bowlfelt, no bought bowl on the felt (shop.lighter): the peanuts pressed on 960; prices asked in the night: ${spent.join(", ") || "none"}; the peanuts' price ${paid.length} times; TABLE'S FULL on ${full.join(", ") || "no tick"}; bought bowls in the room ${bowls.length}; dollars ${before} before the press, ${after} at the end; orders left ${w.shop.orders.length}`);
    expect(paid).toEqual([]);
    expect(bowls).toEqual([]);
    expect(full.length).toBe(1);
    expect(full[0]!).toBeGreaterThan(960);
    expect(full[0]! - 960).toBeLessThan(LIMIT);
    expect(w.shop.orders).toEqual([]);
    expect(plateText(plateFromWorld(w.shop, ITEM))).toBe("BUY");
  });

  it("a lighter, then the peanuts (night.first seed 1987, presses on 3569 and 4300, a glass on 4310): the bowl has no place on the felt and is refused unpaid at its turn; the glass behind it is paid for once and comes on the felt; with the lighter and the glass gone out of the room (a fixture) the peanuts pressed again are paid for once and come on the felt at a listed place (B9140)", () => {
    const night = startNight({ preset: "night.first", seed: 1987, autoplay: false });
    const w = night.engine.world;
    const shop = night.set.shop.engine();
    const AGAIN = 5400;
    const presses: Record<number, string> = { 3569: "lighter", 4300: ITEM, 4310: "glass", [AGAIN]: ITEM };
    night.setSource({ name: "scripted", at: (tick: number) => { const inputs = stillInputs(tick, config); inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never; if (presses[tick]) inputs.presses.push(`shop.buy:${presses[tick]}`); return inputs; } } as never);
    const spent: { tick: number; what: string }[] = [];
    const full: number[] = [];
    let before = -1;
    let lighterAt: number[] = [];
    let glassAt: number[] = [];
    let glassWhere = "";
    while (w.tick < 6600) {
      if (w.tick === 4299) before = shop.availableDollars;
      night.engine.step(1);
      for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string }[]) if (h.kind === "money_spent" && h.to === "house") spent.push({ tick: w.tick, what: String(h.what) });
      for (const f of w.shop.full ?? []) if (f.tick === w.tick) full.push(w.tick);
      if (w.tick === AGAIN - 100) {
        // A fixture, not the hands: the lighter and the glass gone out of the room, as the row of the first bowl
        // gone has it. MEASURED with only the lighter moved: the glass at (0.18, 0.10) holds the bowl's places
        // and the peanuts pressed again are refused again, unpaid.
        const lighter = w.things.list.find((t) => t.kind === "lighter" && typeof t.data?.bought === "string")!;
        const glass = w.things.list.find((t) => t.kind === "glass" && typeof t.data?.bought === "string")!;
        lighterAt = [Number(lighter.p[0].toFixed(3)), Number(lighter.p[2].toFixed(3))];
        glassAt = [Number(glass.p[0].toFixed(3)), Number(glass.p[2].toFixed(3))];
        glassWhere = glass.where;
        lighter.where = "away";
        glass.where = "away";
      }
    }
    const things = w.things.list.filter((t) => typeof t.data?.bought === "string" && t.where !== "away").map((t) => `${t.kind} ${t.where} (${t.p[0].toFixed(3)}, ${t.p[2].toFixed(3)})`);
    console.log(`MEASURED shop.bowlfelt, a lighter then the peanuts (seed 1987): prices ${spent.map((x) => `${x.what} ${x.tick}`).join(", ")}; TABLE'S FULL on ${full.join(", ")}; dollars ${before} before the peanuts' press, ${shop.availableDollars} at the end; the lighter lay at (${lighterAt.join(", ")}), the glass ${glassWhere} at (${glassAt.join(", ")}); things: ${things.join("; ")}`);
    expect(lighterAt).toEqual([0.23, 0.13]);
    expect(full.length).toBe(1);
    expect(full[0]!).toBeGreaterThan(4300);
    expect(full[0]! - 4300).toBeLessThan(LIMIT);
    expect(spent.map((x) => x.what)).toEqual(["lighter", "glass", ITEM]);
    // Nothing asked for the peanuts before the second press of them.
    expect(spent.find((x) => x.what === ITEM)!.tick).toBeGreaterThan(AGAIN);
    const bowls = w.things.list.filter((t) => t.kind === "peanut_bowl" && typeof t.data?.bought === "string" && t.where !== "away");
    expect(bowls.length).toBe(1);
    expect(bowls[0]!.where).toBe("table");
    expect(LISTED()).toContainEqual([Number(bowls[0]!.p[0].toFixed(3)), Number(bowls[0]!.p[2].toFixed(3))]);
    expect(glassWhere).toBe("table");
    expect(w.shop.orders).toEqual([]);
    const price = (id: string) => SHOP_ITEMS.find((i) => i.id === id)!.price;
    expect(shop.availableDollars).toBe(before - price("glass") - price(ITEM));
  });

  it("by the mouse alone (seed 1987, the tile and Buy clicked on the held card): a lighter, then the peanuts, then a glass: the lighter rests at (0.23, 0.13); the peanuts are refused, the card's dollars unchanged and no bowl in the room; the glass is paid for and rests on the felt; the lighter is seen from the seat and taken with the card held (B9140)", () => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 1987, systems });
    const world = engine.world;
    const mouse = mouseHands(config, tablePort);
    engine.setSource(mouse);
    for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
    let x = 0, y = -0.2;
    const push = (e: MouseEvent) => mouse.push(world.tick, e);
    const move = (to: Vec3, n = 20) => { const at = mouse.screenOf(to)!; const x0 = x, y0 = y; for (let i = 1; i <= n; i++) { x = x0 + ((at[0] - x0) * i) / n; y = y0 + ((at[1] - y0) * i) / n; push({ type: "move", x, y }); engine.step(1); } };
    const key = (code: string) => { push({ type: "key", code, down: true }); engine.step(1); push({ type: "key", code, down: false }); engine.step(1); };
    const card = world.things.list.find((t) => t.kind === "house_card")!;
    move(card.p as Vec3); engine.step(20); push({ type: "down" }); engine.step(60); key("KeyF"); engine.step(60);
    const holder: HandSide = world.hands.left.holds === card.id ? "left" : "right";
    if (mouse.active() === holder) key("Tab");
    engine.step(10); push({ type: "up" }); engine.step(30);
    expect(world.hands[holder].holds).toBe(card.id);
    const regions = () => getHouseCardLayout(cardStateOfWorld(world), config).regions;
    const has = (press: string) => regions().some((r) => r.press === press);
    const click = (press: string): void => {
      const region = regions().find((r) => r.press === press)!;
      expect(region, press).toBeDefined();
      const [u0, v0, u1, v1] = region.uv;
      move(cardPointOfUv(cardPoseOfWorld(world)!, (u0 + u1) / 2, (v0 + v1) / 2));
      engine.step(10);
      push({ type: "down" });
      for (let i = 0; i < 98; i++) { if (i === 8) push({ type: "up" }); engine.step(1); }
    };
    const buy = (item: string): void => {
      if (!has(`shop.tile:${item}`)) {
        if (has("shop.back")) click("shop.back");
        for (const c of regions().filter((r) => r.press.startsWith("shop.category:")).map((r) => r.press)) { if (has(`shop.tile:${item}`)) break; if (has(c)) click(c); }
      }
      click(`shop.tile:${item}`);
      click("shop.buy");
    };
    const dollars = () => Number(world.shop!.card!.dollars);
    const boughtOf = (kind: string) => world.things.list.filter((t) => t.kind === kind && typeof t.data?.bought === "string" && t.where !== "away");
    const rest = (kind: string): number => { for (let i = 0; i < 3000; i++) { engine.step(1); const t = boughtOf(kind)[0]; if (t && t.asleep && t.data.path !== true && world.shop!.serve === null) return world.tick; } return -1; };
    const start = dollars();
    buy("lighter");
    const lighterRests = rest("lighter");
    const lighter = boughtOf("lighter")[0]!;
    const lighterAt = [...lighter.p];
    const afterLighter = dollars();
    const fullBefore = (world.shop!.full ?? []).length;
    buy(ITEM);
    const pressedBy = world.tick;
    let refusedOn = -1;
    for (let i = 0; i < 600; i++) { engine.step(1); if (refusedOn < 0 && (world.shop!.full ?? []).length > fullBefore) refusedOn = world.tick; }
    const afterPeanuts = dollars();
    const bowls = boughtOf("peanut_bowl").length;
    const ordersAfterPeanuts = world.shop!.orders.length;
    buy("glass");
    const glassRests = rest("glass");
    const glass = boughtOf("glass")[0]!;
    const afterGlass = dollars();
    // Seen from the seat: on the screen and not under the held card's outline.
    const at = mouse.screenOf(lighter.p as Vec3)!;
    const pose = cardPoseOfWorld(world)!;
    const quad = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([u, v]) => mouse.screenOf(cardPointOfUv(pose, u, v)) ?? ([9, 9] as [number, number]));
    let under = false;
    for (let i = 0, j = quad.length - 1; i < quad.length; j = i++) { const a = quad[i]!, b = quad[j]!; if (a[1] > at[1] !== b[1] > at[1] && at[0] < ((b[0] - a[0]) * (at[1] - a[1])) / (b[1] - a[1]) + a[0]) under = !under; }
    // E, the pointer on it, a press: the kind the hand then holds.
    move(lighter.p as Vec3, 24); engine.step(10);
    push({ type: "key", code: "KeyE", down: true }); engine.step(60);
    move(lighter.p as Vec3, 18); engine.step(10); move(lighter.p as Vec3, 6); engine.step(10);
    const empty = (["left", "right"] as const).filter((h) => world.hands[h].holds === null);
    push({ type: "down" });
    let by: HandSide | null = null;
    for (let i = 0; i < 120 && by === null; i++) { engine.step(1); by = empty.find((h) => world.hands[h].holds !== null) ?? null; }
    push({ type: "key", code: "KeyE", down: false }); engine.step(90);
    const took = by ? (world.things.list.find((o) => o.id === world.hands[by!].holds)?.kind ?? null) : null;
    push({ type: "up" }); engine.step(120);
    console.log(`MEASURED shop.bowlfelt by the mouse (seed 1987): card ${start}; lighter at rest on ${lighterRests} at (${lighterAt[0]!.toFixed(3)}, ${lighterAt[2]!.toFixed(3)}), card ${afterLighter}; peanuts' Buy clicked by ${pressedBy}, TABLE'S FULL on ${refusedOn}, card ${afterPeanuts}, bought bowls ${bowls}, orders ${ordersAfterPeanuts}; glass at rest on ${glassRests} ${glass.where} at (${glass.p[0].toFixed(3)}, ${glass.p[2].toFixed(3)}), card ${afterGlass}; lighter on screen (${at[0].toFixed(2)}, ${at[1].toFixed(2)}), under the held card ${under}, taken: ${took} by the ${by} hand; card at the end ${dollars()}, bought ${world.shop!.bought.length}`);
    const price = (id: string) => SHOP_ITEMS.find((i) => i.id === id)!.price;
    expect(lighterRests).toBeGreaterThan(0);
    expect(Math.hypot(lighterAt[0]! - 0.23, lighterAt[2]! - 0.13)).toBeLessThan(0.002);
    expect(afterLighter).toBe(start - price("lighter"));
    expect(refusedOn).toBeGreaterThan(0);
    expect(afterPeanuts).toBe(afterLighter);
    expect([bowls, ordersAfterPeanuts]).toEqual([0, 0]);
    expect(glassRests).toBeGreaterThan(0);
    expect(glass.where).toBe("table");
    expect(afterGlass).toBe(afterLighter - price("glass"));
    expect(Math.abs(at[0]) <= 1 && Math.abs(at[1]) <= 1 && !under).toBe(true);
    expect(took).toBe("lighter");
    expect(dollars()).toBe(afterGlass);
  });
});
