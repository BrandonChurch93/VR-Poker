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
import { stillInputs, type Thing } from "../src/core/world";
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
});
