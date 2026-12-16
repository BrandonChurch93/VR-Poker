// SAL'S TAKE OF A PRICE WAITS WHILE THE SHOP SAYS THE NEXT ORDER'S PRICE JOINS IT (the lead's B8724, Dec 16,
// 2026; the line in src/scenes/sal/puppet/system.ts, asked by the shop's builder; the rows in
// src/scenes/table/owed.ts). The field `world.shop.priceJoins` is the shop's: here it is written by the test.
//
// The night: night.first, seed 1987, autoplay to the first betting round with Sal idle (as tests/table.pricebatch),
// the whole game's systems, no body. A row is owed by the table's own `oweOf` and the night is stepped on.
// By ticks, never by seconds.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { OwedRow, World } from "../src/core/world";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { oweOf } from "../src/scenes/table/owed";

vi.setConfig({ testTimeout: 600_000 });

/** How long the flag is held, ticks, and how long a night is watched after the rows are owed. */
const HELD = 600;
const WATCH = 2400;

type Owe = { to: "house" | "Sal"; stacks: number; what: string };
type Flag = { priceJoins?: boolean };
interface Seen {
  /** Ticks after the rows were owed on which a take of his began, and the row each was for (its number). */
  takes: { at: number; n: number }[];
  /** The rows as they stood on the last held tick, and at the end. */
  held: OwedRow[];
  end: OwedRow[];
  /** The player's stacks when the rows were owed, on the last held tick, and at the end. */
  you: [number, number, number];
}

const quiet = (w: World): boolean => w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);
const youOf = (w: World): number => w.things.list.filter((t) => t && t.kind === "stack" && t.owner === "You" && t.where !== "away").length;

const night = (owes: readonly Owe[], heldTicks: number): Seen => {
  const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true });
  const w = engine.world as World;
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
  for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
  expect(quiet(w), "Sal idle, nothing on its way").toBe(true);
  expect(w.shop, "the night has a shop").toBeDefined();
  const t0 = w.tick;
  for (const o of owes) expect(oweOf(w.things, o, t0), `a row for ${o.what}`).not.toBeNull();
  const seen: Seen = { takes: [], held: [], end: [], you: [youOf(w), 0, 0] };
  let was = -1;
  for (let i = 1; i <= WATCH; i++) {
    const shop = w.shop as unknown as Flag;
    if (i <= heldTicks) shop.priceJoins = true;
    else delete shop.priceJoins;
    engine.step(1);
    const s = w.men.Sal;
    if (s.action === TAKE_ACTION && s.actionSince !== was) {
      was = s.actionSince;
      const row = (w.things.owed ?? []).find((r) => r.take !== null && r.take.since === s.actionSince) ?? (w.things.owed ?? []).find((r) => r.usedAct === s.actionSince);
      seen.takes.push({ at: s.actionSince - t0, n: row ? row.n : Number(s.args?.[1] ?? -1) });
    }
    if (i === heldTicks) {
      seen.held = structuredClone(w.things.owed ?? []);
      seen.you[1] = youOf(w);
    }
  }
  seen.end = structuredClone(w.things.owed ?? []);
  seen.you[2] = youOf(w);
  return seen;
};

describe("Sal's take of a price waits while the shop says the next price joins it; a fine is never held (B8724)", () => {
  it("a price alone: with no flag he takes it; with the flag he begins no take and nothing moves, and takes it when the flag is gone", () => {
    const price: Owe[] = [{ to: "house", stacks: 1, what: "beer" }];
    const free = night(price, 0);
    const held = night(price, HELD);
    console.log(`MEASURED price, no flag: takes ${JSON.stringify(free.takes)}; the player's stacks ${free.you.join(", ")}; left owed ${free.end.reduce((a, r) => a + r.stacks, 0)}`);
    console.log(`MEASURED price, flag ${HELD} ticks: takes ${JSON.stringify(held.takes)}; the player's stacks ${held.you.join(", ")}; left owed on the last held tick ${held.held.reduce((a, r) => a + r.stacks, 0)}, at the end ${held.end.reduce((a, r) => a + r.stacks, 0)}`);
    // With no flag his take begins inside the time the flag is held in the other night: the wait is the flag's.
    expect(free.takes.length).toBeGreaterThan(0);
    expect(free.takes[0]!.at).toBeLessThan(HELD);
    // Held: no take of his began, the row stands whole, with no take and no action used, and no stack left the player.
    expect(held.takes.filter((t) => t.at <= HELD)).toEqual([]);
    expect(held.held.map((r) => [r.n, r.kind, r.stacks, r.take, r.usedAct, r.takes])).toEqual([[1, "purchase", 1, null, -1, 0]]);
    // Then it is taken as the other night's was: one take, the same row, the same stacks gone.
    expect(held.takes.length).toBe(free.takes.length);
    expect(held.takes[0]!.at).toBeGreaterThan(HELD);
    expect(held.takes.map((t) => t.n)).toEqual(free.takes.map((t) => t.n));
    expect(held.end.reduce((a, r) => a + r.stacks, 0)).toBe(free.end.reduce((a, r) => a + r.stacks, 0));
    expect(held.end.reduce((a, r) => a + r.stacks, 0)).toBe(0);
    expect(held.you[1]).toBe(held.you[0]);
    expect(held.you[2]).toBe(free.you[2]);
  });

  it("a fine alone: the flag changes no tick of its take", () => {
    const fine: Owe[] = [{ to: "Sal", stacks: 1, what: "fine" }];
    const free = night(fine, 0);
    const held = night(fine, WATCH);
    console.log(`MEASURED fine: takes with no flag ${JSON.stringify(free.takes)}, with the flag all the night ${JSON.stringify(held.takes)}`);
    expect(free.takes.length).toBeGreaterThan(0);
    expect(held.takes).toEqual(free.takes);
    expect(held.end).toEqual(free.end);
    expect([held.you[0], held.you[2]]).toEqual([free.you[0], free.you[2]]);
  });

  it("a price and a fine behind it: nothing waits, and the rows are taken in the order they were owed, as with no flag", () => {
    const both: Owe[] = [{ to: "house", stacks: 1, what: "beer" }, { to: "Sal", stacks: 1, what: "fine" }];
    const free = night(both, 0);
    const held = night(both, WATCH);
    console.log(`MEASURED price then fine: takes with no flag ${JSON.stringify(free.takes)}, with the flag all the night ${JSON.stringify(held.takes)}`);
    expect(free.takes.length).toBeGreaterThan(1);
    expect(free.takes.map((t) => t.n)).toEqual([...free.takes.map((t) => t.n)].sort((a, b) => a - b));
    expect(held.takes).toEqual(free.takes);
    expect(held.end).toEqual(free.end);
    expect([held.you[0], held.you[2]]).toEqual([free.you[0], free.you[2]]);
  });
});
