// A9.13 (Sal, "The men show their hands", when: two pair; detail "laying them down"): THE LAYDOWN (the lead's B8146,
// and his word of 11:53 PM MT, Dec 15, 2026). Read on the real engine and the real systems in a night the made-up
// player plays, seed 1, at Sal's first showing of two pair (MEASURED: the game's tick 28,121). The path that sets it
// off is the game's own hand_shown for his seat: his body starts "show his cards", the table lays his five cards
// face up in his row, the talk says the line. Every reading is in ticks.
import { beforeAll, describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { rowCardPose } from "../src/scenes/table/cards";
import { TABLE } from "../src/scenes/table/layout";

const clock = clockNumbers(config);
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const SEED = 1;
/** The longest hunt for his two pair. MEASURED: found at world tick 28,122. */
const HUNT = 40_000;
/** Ticks read after the showing. MEASURED: his action ends 74 ticks after it, the line 86. */
const AFTER = 160;
/** Ticks after the showing by which the line has begun. MEASURED 15. */
const LINE_BY = 30;
/**
 * Ticks after the showing by which all five lie at rest on the felt: his action's end. MEASURED 65 since Dec 16,
 * 2026 (the lead's B8305): his body plays the laydown and the table keeps his fan in his hand to the step that
 * lays it (tests/men.salshowplays.test.ts). It was 12, with his hand standing at home, and the bar here 30.
 */
const DOWN_BY = 74;

type Shown = Extract<GameEvent, { kind: "hand_shown" }>;
interface At { tick: number; action: string; since: number; until: number; cards: string; up: number; n: number; high: number; ids: string[]; offRow: number }
const read: { shown: Shown | null; tick: number; rows: At[]; lines: { tick: number; id: string; speaker: string; end: number }[]; faces: string[] } = { shown: null, tick: -1, rows: [], lines: [], faces: [] };

const hisCards = (world: World): Thing[] => world.things.list.filter((t) => t.kind === "card" && t.owner === "Sal");
const faceOf = (t: Thing) => `${(t.data as { rank?: number }).rank}${(t.data as { suit?: string }).suit}`;
/** The farthest any of his cards lies from the nearest place of his row, flat on the table's top, in metres. */
const offRow = (cards: Thing[]) => {
  const row = [0, 1, 2, 3, 4].map((i) => rowCardPose("Sal", i, true).p);
  return Math.max(0, ...cards.map((c) => Math.min(...row.map((p) => Math.hypot(c.p[0] - p[0], c.p[2] - p[2])))));
};

beforeAll(() => {
  const engine = createEngine({ seed: SEED, systems: makeSystems({}).systems, autoplay: true });
  const world = engine.world as World;
  for (let i = 0; i < HUNT + AFTER; i++) {
    engine.step(1);
    if (!read.shown) {
      const e = (world.game.happenings as GameEvent[]).find((h): h is Shown => h.kind === "hand_shown" && h.seat === "Sal" && h.handKind === "two_pair");
      if (!e) continue;
      read.shown = e;
      read.tick = world.tick;
    }
    const s = world.men.Sal;
    const cards = hisCards(world);
    for (const l of world.talk.started) read.lines.push({ tick: world.tick, id: l.lineId, speaker: l.speaker, end: l.endTick });
    read.rows.push({
      tick: world.tick, action: s.action, since: s.actionSince, until: s.actionUntil, cards: s.cards,
      up: cards.filter((c) => (c.data as { faceUp?: boolean }).faceUp === true).length, n: cards.length,
      high: Math.max(0, ...cards.map((c) => c.p[1] - TABLE.feltY)), ids: cards.map((c) => c.id), offRow: offRow(cards),
    });
    if (world.tick - read.tick === LINE_BY) read.faces = cards.map(faceOf).sort();
    if (world.tick - read.tick >= AFTER) break;
  }
}, 120_000);

describe("A9.13: Sal shows two pair", () => {
  const at = (after: number) => read.rows.find((r) => r.tick - read.tick === after)!;
  const line = () => read.lines.find((l) => l.id === "A9.13")!;

  test("the game shows his two pair, and he says A9.13 once, after the showing", () => {
    expect(read.shown, `no two pair of Sal's in ${HUNT} ticks of seed ${SEED}`).not.toBeNull();
    const said = read.lines.filter((l) => l.id === "A9.13");
    console.log(`MEASURED A9.13, seed ${SEED}: hand_shown (${read.shown!.name}) read at world tick ${read.tick}; lines in the ${AFTER} ticks after: ${read.lines.map((l) => `+${l.tick - read.tick} ${l.id} ${l.speaker} (to +${l.end - read.tick})`).join(", ")}`);
    expect(said.map((l) => l.speaker)).toEqual(["Sal"]);
    expect(said[0].tick - read.tick).toBeGreaterThanOrEqual(0);
    expect(said[0].tick - read.tick).toBeLessThanOrEqual(LINE_BY);
  });

  test('his body starts "show his cards" within one step of his body after the showing and plays it uncut to its end', () => {
    const first = read.rows.find((r) => r.action === "show his cards")!;
    expect(first, "he never began it").toBeDefined();
    console.log(`MEASURED A9.13 hand: "show his cards" from +${first.since - read.tick} to +${first.until - read.tick} (${first.until - first.since} ticks, ${(first.until - first.since) / K} steps of his body); his actions: ${read.rows.filter((r, i) => i === 0 || r.action !== read.rows[i - 1].action).map((r) => `+${r.tick - read.tick} ${r.action}`).join(", ")}`);
    expect(first.since - read.tick).toBeGreaterThanOrEqual(-1);
    expect(first.since - read.tick).toBeLessThanOrEqual(K);
    expect(first.since % K).toBe(0);
    expect((first.until - first.since) % K).toBe(0);
    const through = read.rows.filter((r) => r.tick >= first.since && r.tick < first.until);
    expect(through.length).toBe(first.until - Math.max(first.since, read.rows[0].tick));
    expect(through.every((r) => r.action === "show his cards" && r.until === first.until)).toBe(true);
    // The line is said inside it: the word and the hand are one thing.
    expect(line().tick).toBeGreaterThanOrEqual(first.since);
    expect(line().tick).toBeLessThan(first.until);
  });

  test("laying them down: his five cards are the game's five, face up, flat on the felt in his row inside his action and inside the line, and they lie there to the line's end", () => {
    const l = line();
    const down = read.rows.find((r) => r.n === 5 && r.up === 5 && r.high <= 0.002 && r.offRow <= 0.001)!;
    expect(down, "they never lay face up in his row").toBeDefined();
    console.log(`MEASURED A9.13 cards: all five face up from +${read.rows.find((r) => r.up === 5)!.tick - read.tick}; flat in his row from +${down.tick - read.tick} (highest ${(down.high * 1000).toFixed(2)} mm over the felt's plane, farthest ${(down.offRow * 1000).toFixed(2)} mm from a place of his row); the line's first word +${l.tick - read.tick}; highest by tick: ${[0, 2, 4, 6, 8, 10, 12].map((a) => `+${a} ${(at(a).high * 1000).toFixed(0)}`).join(", ")} mm`);
    expect(down.tick - read.tick).toBeLessThanOrEqual(DOWN_BY);
    // RESTATED Dec 16, 2026: it was "before the line's first word" (MEASURED +12 against +15), when the table laid
    // them from a hand that stood still. They go down from his hand now, as he says it.
    expect(down.tick).toBeGreaterThan(l.tick);
    expect(down.tick).toBeLessThan(l.end);
    expect(down.tick).toBeLessThan(read.rows.find((r) => r.action === "show his cards")!.until);
    expect(read.faces).toEqual(read.shown!.cards.map((c) => `${c.rank}${c.suit}`).sort());
    for (const r of read.rows.filter((x) => x.tick >= down.tick && x.tick <= l.end)) {
      const where = `+${r.tick - read.tick}`;
      expect(r.n, where).toBe(5);
      expect(r.up, where).toBe(5);
      expect(r.high, where).toBeLessThanOrEqual(0.002);
      expect(r.offRow, where).toBeLessThanOrEqual(0.001);
      expect(r.ids, where).toEqual(down.ids);
      expect(r.cards, where).toBe("shown");
    }
    expect(read.rows.filter((x) => x.tick <= l.end).length).toBeGreaterThan(l.end - read.tick - 2);
  });
});

describe("A9.13: what is not read here", () => {
  // (his body plays the laydown since Dec 16, 2026: tests/men.salshowplays.test.ts holds it; the row that waited here is gone)
  test.todo("his hand on his bones against the five cards as they go down: tests/men.acts and the men's own files read his hands; where his fingers are against each card is not read here");
  test.todo("the same with the player's own hands at the table (this night is the made-up player's)");
});
