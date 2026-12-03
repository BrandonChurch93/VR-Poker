// THE COUNT OF THE ROWS WHOSE DRAWN PIECE CHANGES (the manager's call M52: named to the manager with
// the join): `npm run sound:drawdiff` reads two takes of one night and counts, sound by sound, the
// plays whose piece, tick or level differs. Here it is fed made-up logs. Nothing here is heard.
import { describe, expect, it } from "vitest";

interface Row { tick: number; action: string; id: string; kind: string; at: number[] | null; gain: number; take: number }
interface Tool {
  playsOf(take: { sound: Row[] }): Map<string, Row[]>;
  drawDiff(before: { sound: Row[] }, after: { sound: Row[] }, orders?: Record<string, number[]>): {
    rowsBefore: number; rowsAfter: number; plays: number; several: number; changed: number;
    rows: { id: string; playsBefore: number; playsAfter: number; piece: number; tick: number; level: number; order: number[] | null; piecesBefore: Record<string, number>; piecesAfter: Record<string, number> }[];
  };
  diffText(d: unknown): string;
  main(argv: string[]): number;
}
const tool = async (): Promise<Tool> => (await import("../src/sound/testing/drawdiff.mjs" as string)) as Tool;
const play = (tick: number, id: string, take: number, at: number[] | null = null, gain = 0.5): Row => ({ tick, action: "play", id, kind: "sound", at, gain, take });

describe("sound:drawdiff, the plays whose drawn piece changes between two takes (M52)", () => {
  it("two takes with the same log differ in nothing", async () => {
    const t = await tool();
    const take = { sound: [play(1, "money.push", 0), play(2, "money.push", 1), play(3, "fan.tick", 2)] };
    const d = t.drawDiff(take, take, { "money.push": [1, 0], "fan.tick": [0, 1, 2] });
    expect(d).toMatchObject({ rowsBefore: 3, rowsAfter: 3, plays: 3, several: 3, changed: 0, rows: [] });
    expect(t.diffText(d)).toContain("No play differs");
  });

  it("counts a changed piece once a play, by sound; a stop, a line and a set are not plays of a sound", async () => {
    const t = await tool();
    const before = { sound: [play(1, "money.push", 0), play(2, "money.push", 1), play(3, "bed.neon", 0), { ...play(4, "A1.01", 0), kind: "line" }, { ...play(5, "bed.neon", 0), action: "stop" }] };
    const after = { sound: [play(1, "money.push", 1), play(2, "money.push", 1), play(3, "bed.neon", 0), { ...play(4, "A1.01", 0), kind: "line" }, { ...play(5, "bed.neon", 0), action: "stop" }] };
    const d = t.drawDiff(before, after, { "money.push": [1, 0], "bed.neon": [0] });
    expect(d.plays).toBe(3);
    expect(d.several).toBe(2);
    expect(d.changed).toBe(1);
    expect(d.rows).toEqual([{ id: "money.push", playsBefore: 2, playsAfter: 2, piece: 1, tick: 0, level: 0, order: [1, 0], piecesBefore: { 0: 1, 1: 1 }, piecesAfter: { 1: 2 } }]);
  });

  it("a card's sound is held against the same card's sound where two cards change places in the log", async () => {
    const t = await tool();
    const a = [0.1, 0.74, 0.2];
    const b = [0.3, 0.74, 0.2];
    // Before: the card at a starts first. After: its piece has a shorter mark, so it starts later than the card at b.
    const before = { sound: [play(10, "cards.deal", 2, a), play(14, "cards.deal", 3, b)] };
    const after = { sound: [play(13, "cards.deal", 3, b), play(20, "cards.deal", 4, a)] };
    const d = t.drawDiff(before, after, { "cards.deal": [0, 3, 4, 2, 1] });
    // The card at b keeps its piece (3) and moves one tick; the card at a changes its piece and its tick.
    expect(d.rows).toEqual([{ id: "cards.deal", playsBefore: 2, playsAfter: 2, piece: 1, tick: 2, level: 0, order: [0, 3, 4, 2, 1], piecesBefore: { 2: 1, 3: 1 }, piecesAfter: { 3: 1, 4: 1 } }]);
    expect(d.changed).toBe(1);
  });

  it("a play that one take has and the other has not is counted as changed; with no takes named the tool exits 2", async () => {
    const t = await tool();
    const d = t.drawDiff({ sound: [play(1, "table.knock", 0)] }, { sound: [play(1, "table.knock", 0), play(2, "table.knock", 1)] }, { "table.knock": [2, 0, 1, 3] });
    expect(d.changed).toBe(1);
    expect(d.rows[0]).toMatchObject({ playsBefore: 1, playsAfter: 2, piece: 1 });
    expect(t.main(["node", "drawdiff.mjs"])).toBe(2);
  });
});
