/**
 * THE LIGHTER LEAVES THE BOWL ITS PLACE (the lead's B9113, Dec 16, 2026): src/scenes/table/bought.ts
 * `orderChoice`, `KEEPS_A_PLACE_FOR`. Rows by ticks on the game's own night (night.first, seed 1987, nobody
 * playing the player's cards), the orders pressed as the shop hears them.
 *
 * BEFORE (MEASURED on lead/gameplay 61dca319): a lighter bought on tick 3569 rested at (0.23, 0.13); a bowl of
 * peanuts bought after it had no clear listed place and came by the floor. A headset: UNKNOWN.
 */
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";
import { KEEPS_A_PLACE_FOR, orderChoice, orderKind, servePlacesOf, serveSide, serveStart } from "../src/scenes/table/bought";
import { firstClear, footprintOf, gapBetween } from "../src/scenes/table/landing";
import { insideReach } from "../src/scenes/table/layout";

vi.setConfig({ testTimeout: 600_000 });
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const FIRST = 3569;
const SECOND = 4300;
const END = 5200;

interface Told { spent: { tick: number; what: string; stacks: number }[]; bought: Thing[]; list: readonly Thing[]; card: number; atFirst: ReturnType<typeof orderChoice>; aloneFirst: ReturnType<typeof firstClear> | null }
const play = async (order: readonly string[]): Promise<Told> => {
  await readTheList();
  const night = startNight({ preset: "night.first", seed: 1987, autoplay: false });
  const w = night.engine.world;
  const at = [FIRST, SECOND];
  night.setSource({
    name: "scripted",
    at: (tick: number) => {
      const inputs = stillInputs(tick, config);
      inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never;
      order.forEach((item, i) => { if (tick === at[i]) inputs.presses.push(`shop.buy:${item}`); });
      return inputs;
    },
  } as never);
  const spent: Told["spent"] = [];
  let atFirst: Told["atFirst"] = null;
  let aloneFirst: Told["aloneFirst"] = null;
  while (w.tick < END) {
    if (w.tick === FIRST) {
      atFirst = orderChoice(w.things.list, "lighter");
      const kind = orderKind("lighter")!;
      aloneFirst = firstClear(w.things.list, kind, servePlacesOf("lighter"), (p) => serveStart(kind, serveSide(p[0])));
    }
    night.engine.step(1);
    for (const h of w.game.happenings as readonly { kind: string; to?: string; what?: string; stacks?: number }[]) if (h.kind === "money_spent" && h.to === "house") spent.push({ tick: w.tick, what: String(h.what), stacks: Number(h.stacks) });
  }
  const bought = w.things.list.filter((t) => typeof t.data?.bought === "string" && t.where !== "away");
  return { spent, bought, list: w.things.list, card: Number(w.shop.card?.dollars), atFirst, aloneFirst };
};

const near = (t: Thing, x: number, z: number): boolean => Math.hypot(t.p[0] - x, t.p[2] - z) < 0.002;
const clearOfAll = (t: Thing, list: readonly Thing[]): number => {
  const foot = footprintOf(t);
  let least = Infinity;
  for (const o of list) if (o !== t && o.where === "table" && Math.hypot(o.p[0] - t.p[0], o.p[2] - t.p[2]) < 0.5) least = Math.min(least, gapBetween(foot, footprintOf(o)));
  return least;
};
const bothOnTheFelt = (told: Told, order: readonly string[]): void => {
  expect(told.spent.map((s) => s.what)).toEqual(order);
  for (const s of told.spent) expect(s.stacks).toBe(1);
  expect(told.card).toBe(180);
  expect(told.bought.length).toBe(2);
  const lighter = told.bought.find((t) => t.kind === "lighter")!;
  const bowl = told.bought.find((t) => t.kind === "peanut_bowl")!;
  for (const t of [lighter, bowl]) {
    expect(t.where).toBe("table");
    expect(t.asleep).toBe(true);
    expect(t.heldBy).toBe(null);
    expect(footprintOf(t).every((p) => insideReach(p))).toBe(true);
    expect(clearOfAll(t, told.list)).toBeGreaterThan(0.002);
  }
  expect(near(lighter, -0.17, 0.04)).toBe(true);
  expect(near(bowl, 0.22, 0.13)).toBe(true);
  console.log(`MEASURED ${order.join(" then ")}: paid ${told.spent.map((s) => `${s.what} tick ${s.tick}`).join(", ")}; lighter (${lighter.p.map((v) => v.toFixed(4)).join(", ")}) ${(clearOfAll(lighter, told.list) * 1000).toFixed(1)} mm clear; bowl (${bowl.p.map((v) => v.toFixed(4)).join(", ")}) ${(clearOfAll(bowl, told.list) * 1000).toFixed(1)} mm clear; card ${told.card}`);
};

describe("the lighter leaves the bowl of peanuts its place (B9113)", () => {
  it("the rule is the lighter's, for the bowl, and nobody else's", () => {
    expect(KEEPS_A_PLACE_FOR).toEqual({ lighter: "peanuts" });
  });

  it("a lighter, then a bowl: both rest on the felt inside the reach line, each paid once", async () => {
    const told = await play(["lighter", "peanuts"]);
    // The lighter's first clear place was its first listed one; it took its second.
    expect(told.aloneFirst?.tried).toBe(1);
    expect(told.atFirst?.tried).toBe(2);
    expect(told.atFirst?.landing.at).toEqual([-0.17, 0.04]);
    bothOnTheFelt(told, ["lighter", "peanuts"]);
  });

  it("a bowl, then a lighter: the same two places, each paid once", async () => {
    bothOnTheFelt(await play(["peanuts", "lighter"]), ["peanuts", "lighter"]);
  });

  it("asked twice of the same things it answers the same, and writes nothing in the list", async () => {
    await readTheList();
    const night = startNight({ preset: "night.first", seed: 1987, autoplay: false });
    const w = night.engine.world;
    night.setSource({ name: "scripted", at: (tick: number) => { const inputs = stillInputs(tick, config); inputs.head = { p: EYE, q: [0, 0, 0, 1] } as never; return inputs; } } as never);
    while (w.tick < FIRST) night.engine.step(1);
    const before = JSON.stringify(w.things.list);
    const a = orderChoice(w.things.list, "lighter");
    const b = orderChoice(w.things.list, "lighter");
    expect(a).toEqual(b);
    expect(JSON.stringify(w.things.list)).toBe(before);
    expect(w.things.list.some((t) => t.id === "lighter.asked")).toBe(false);
    // No other order is moved: each answers as the search alone does.
    for (const item of ["whiskey", "peanuts", "cigar"]) {
      const kind = orderKind(item);
      if (!kind) continue;
      const alone = firstClear(w.things.list, kind, servePlacesOf(item), (p) => serveStart(kind, serveSide(p[0])));
      const choice = orderChoice(w.things.list, item);
      expect(choice?.tried).toBe(alone.tried);
      if (alone.landing) expect(choice?.landing.at).toEqual(alone.landing.at);
    }
    // With the bowl's place already gone (a lighter resting at the first place), a second lighter is not moved for it.
    const kind = orderKind("lighter")!;
    const taken = firstClear(w.things.list, kind, servePlacesOf("lighter"), (p) => serveStart(kind, serveSide(p[0])));
    const there: Thing = { id: "lighter.there", kind: "lighter", p: [taken.landing!.at[0], 0.7747, taken.landing!.at[1]], q: [0, Math.SQRT1_2, 0, Math.SQRT1_2], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where: "table", owner: "You", data: { rest: 0, on: "felt" } };
    const withIt = [...w.things.list, there];
    const bowlKind = orderKind("peanuts")!;
    expect(firstClear(withIt, bowlKind, servePlacesOf("peanuts"), (p) => serveStart(bowlKind, serveSide(p[0]))).landing).toBe(null);
    const again = firstClear(withIt, kind, servePlacesOf("lighter"), (p) => serveStart(kind, serveSide(p[0])));
    expect(orderChoice(withIt, "lighter")?.tried).toBe(again.tried);
    expect(orderChoice(withIt, "lighter")?.landing.at).toEqual(again.landing?.at);
  });

  /**
   * THE MOUSE ALONE (the mouse's own events: moves, the button, F, Tab, E), the whole table, seed 1987: the house
   * card taken and read, each order by its tile and Buy on the print, each thing then found on the screen and
   * taken with E and a press, first with the card in the other hand, then with the card laid back on the felt.
   * A press on the bowl takes a peanut out of it (the bowl's own use on the felt), so the bowl is told by its count.
   */
  const byMouse = (order: readonly string[]) => {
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
    const cardLay = [...card.p] as Vec3;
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
    const before = new Set(world.things.list.map((t) => t.id));
    const got: Thing[] = [];
    const rested: number[] = [];
    for (const item of order) {
      if (!has(`shop.tile:${item}`)) {
        if (has("shop.back")) click("shop.back");
        for (const c of regions().filter((r) => r.press.startsWith("shop.category:")).map((r) => r.press)) { if (has(`shop.tile:${item}`)) break; if (has(c)) click(c); }
      }
      click(`shop.tile:${item}`);
      click("shop.buy");
      let made: Thing | undefined;
      for (let i = 0; i < 3000; i++) { engine.step(1); made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought") && !got.includes(t)); if (made && made.asleep && made.data.path !== true && world.shop!.serve === null) break; }
      expect(made, item).toBeDefined();
      got.push(made!);
      rested.push(world.tick);
    }
    const lighter = got.find((t) => t.kind === "lighter")!;
    const bowl = got.find((t) => t.kind === "peanut_bowl")!;
    const stood = got.map((t) => ({ kind: t.kind, where: t.where, p: [...t.p] }));
    const inQuad = (p: [number, number], q: [number, number][]): boolean => { let inside = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const a = q[i], b = q[j]; if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside; } return inside; };
    /** On the screen from the seat (both coordinates within -1..1) and not under the card's outline. */
    const seen = (t: Thing): boolean => {
      const at = mouse.screenOf(t.p as Vec3);
      if (!at || Math.abs(at[0]) > 1 || Math.abs(at[1]) > 1) return false;
      const pose = cardPoseOfWorld(world);
      const held = world.hands.left.holds === card.id || world.hands.right.holds === card.id;
      if (!pose || !held) return true;
      const quad = ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([u, v]) => mouse.screenOf(cardPointOfUv(pose, u, v)) ?? ([9, 9] as [number, number]));
      return !inQuad(at, quad);
    };
    /** E, the pointer on it, a press: the kind the hand then holds, sat back; then the button let go. */
    const take = (t: Thing): string | null => {
      move(t.p as Vec3, 24); engine.step(10);
      push({ type: "key", code: "KeyE", down: true }); engine.step(60);
      move(t.p as Vec3, 18); engine.step(10); move(t.p as Vec3, 6); engine.step(10);
      const empty = (["left", "right"] as const).filter((h) => world.hands[h].holds === null);
      push({ type: "down" });
      let by: HandSide | null = null;
      for (let i = 0; i < 120 && by === null; i++) { engine.step(1); by = empty.find((h) => world.hands[h].holds !== null) ?? null; }
      push({ type: "key", code: "KeyE", down: false }); engine.step(90);
      const kind = by ? (world.things.list.find((o) => o.id === world.hands[by!].holds)?.kind ?? null) : null;
      push({ type: "up" }); engine.step(120);
      return kind;
    };
    const held = { seen: [seen(lighter), seen(bowl)], lighter: take(lighter), bowl: take(bowl), nuts: bowl.data.peanutsLeft };
    if (mouse.active() !== holder) key("Tab");
    engine.step(10); push({ type: "down" }); engine.step(30); move(cardLay, 40); engine.step(30); push({ type: "up" }); engine.step(120);
    const parkedCard = world.hands.left.holds !== card.id && world.hands.right.holds !== card.id && card.where === "table";
    const parked = { seen: [seen(lighter), seen(bowl)], lighter: take(lighter), bowl: take(bowl), nuts: bowl.data.peanutsLeft };
    return { stood, rested, held, parked, parkedCard, card: Number(world.shop!.card!.dollars), bought: world.shop!.bought.length, orders: world.shop!.orders.length };
  };
  for (const order of [["lighter", "peanuts"], ["peanuts", "lighter"]] as const) {
    it(`by the mouse alone, ${order.join(" then ")}: both are served to the felt, seen from the seat and taken, the card held or laid down`, () => {
      const m = byMouse(order);
      const lighter = m.stood.find((t) => t.kind === "lighter")!;
      const bowl = m.stood.find((t) => t.kind === "peanut_bowl")!;
      expect([lighter.where, bowl.where]).toEqual(["table", "table"]);
      expect(Math.hypot(lighter.p[0] + 0.17, lighter.p[2] - 0.04)).toBeLessThan(0.002);
      expect(Math.hypot(bowl.p[0] - 0.22, bowl.p[2] - 0.13)).toBeLessThan(0.002);
      expect(m.card).toBe(180);
      expect([m.bought, m.orders]).toEqual([2, 0]);
      expect(m.held.seen).toEqual([true, true]);
      expect(m.held.lighter).toBe("lighter");
      expect(m.held.bowl).toBe("peanut");
      expect(m.held.nuts).toBe(config.shop.peanutsPerBowl - 1);
      expect(m.parkedCard).toBe(true);
      expect(m.parked.seen).toEqual([true, true]);
      expect(m.parked.lighter).toBe("lighter");
      expect(m.parked.bowl).toBe("peanut");
      expect(m.parked.nuts).toBe(config.shop.peanutsPerBowl - 2);
      console.log(`MEASURED by the mouse, ${order.join(" then ")}: at rest on ticks ${m.rested.join(", ")}; lighter (${lighter.p.map((v) => v.toFixed(3)).join(", ")}), bowl (${bowl.p.map((v) => v.toFixed(3)).join(", ")}); card ${m.card}; taken with the card held: ${m.held.lighter}, ${m.held.bowl} (${m.held.nuts} left); with it laid down: ${m.parked.lighter}, ${m.parked.bowl} (${m.parked.nuts} left)`);
    });
  }
});
