// THE FILE OF THE ORDERS (the manager's call M52, step 1): src/sound/ranked.json, written by
// `npm run sound:ranked` from the shipped list. It gives each sound's pieces from soft to hard, by
// the listed peak and by nothing else. Here it is held to the shipped list and to the rule the
// player's own book uses (bookFromManifest). Nobody in the build can hear: these are orders of
// numbers, and nothing here says how a piece sounds.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { plannedBook, SOUND, soundingSpanOf } from "../src/sound/book";
import { rankedOf } from "../src/sound/log";
import { soundingSpanOf as givenOut } from "../src/sound/index";
import { bookFromManifest, readManifest, type Manifest } from "../src/sound/manifest";

interface Ranked {
  rankedOrders(m: unknown): { id: string; order: number[]; by: "peakDb" | "cut" }[];
  rankedCounts(rows: { id: string; order: number[]; by: string }[]): { sounds: number; several: number; byPeak: number; moved: number };
  rankedText(m: unknown): string;
  soundingSpans(m: unknown): { id: string; spans: ([number, number, number] | null)[] }[];
  spanCounts(rows: { id: string; spans: unknown[] }[]): { sounds: number; pieces: number; without: string[] };
  main(argv: string[]): number;
  OUT: string;
  LIST: string;
}
const tool = async (): Promise<Ranked> => (await import("../src/sound/testing/ranked.mjs" as string)) as Ranked;
const raw = () => JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const shipped = (): Manifest => readManifest(raw()).manifest;
const file = () =>
  JSON.parse(readFileSync("src/sound/ranked.json", "utf8")) as {
    orders: Record<string, number[]>;
    counts: Record<string, number>;
    inCutOrder: string[];
    list: string;
    spans: Record<string, ([number, number, number] | null)[]>;
    spanCounts: { sounds: number; pieces: number; without: string[] };
  };

describe("src/sound/ranked.json, the order of every sound's pieces from soft to hard (M52, step 1)", () => {
  it("is what the tool writes now from the shipped list, and --check says so", async () => {
    const t = await tool();
    expect(t.OUT).toBe("src/sound/ranked.json");
    expect(t.LIST).toBe("public/audio/manifest.json");
    expect(readFileSync(t.OUT, "utf8")).toBe(t.rankedText(raw()));
    expect(t.main(["node", "ranked.mjs", "--check"])).toBe(0);
  });

  it("holds every sound and loop of the shipped list, no line, no music, and no id the list does not have", () => {
    const list = shipped();
    const want = Object.entries(list.items).filter(([, item]) => item.kind === "sound" || item.kind === "loop").map(([id]) => id).sort();
    expect(Object.keys(file().orders)).toEqual(want);
    expect(want.length).toBe(132); // 130, rocket.launch since the lead's B3654 B (its one piece ships as a cut of its third take), and table.fingertap since his B4285 (3)
    // Every order names each of the sound's shipped pieces once.
    for (const id of want) expect([...file().orders[id]].sort((a, b) => a - b), id).toEqual(list.items[id].pieces.map((_, i) => i));
  });

  it("gives, for every sound, the order the player's own book gives from the shipped list (bookFromManifest)", () => {
    const list = shipped();
    const book = bookFromManifest(list);
    const orders = file().orders;
    for (const id of Object.keys(orders)) expect(orders[id], id).toEqual([...book.ranked(id)]);
    // A sound of the planner's list with no shipped file is not in the file: it keeps the planner's count.
    for (const id of SOUND.keys()) if (!(id in orders)) expect([...book.ranked(id)], id).toEqual([...plannedBook.ranked(id)]);
  });

  it("is by peakDb and never by lufs; a sound with a piece that has no peakDb stays in the order it was cut; two pieces of one peak keep the cut order", async () => {
    const t = await tool();
    const list = raw();
    const turned = JSON.parse(JSON.stringify(list));
    for (const item of Object.values(turned.items) as { pieces: { peakDb?: number; lufs?: number }[] }[]) item.pieces.forEach((p, i) => (p.lufs = -60 - (p.peakDb ?? -i)));
    expect(t.rankedOrders(turned)).toEqual(t.rankedOrders(list));
    const madeUp = {
      items: {
        "a.three": { kind: "sound", pieces: [{ peakDb: -3 }, { peakDb: -20 }, { peakDb: -9 }] },
        "b.unmeasured": { kind: "sound", pieces: [{ peakDb: -3 }, {}, { peakDb: -9 }] },
        "c.tie": { kind: "sound", pieces: [{ peakDb: -6 }, { peakDb: -12 }, { peakDb: -6 }] },
        "d.loop": { kind: "loop", pieces: [{ peakDb: -30 }] },
        "e.line": { kind: "line", pieces: [{ peakDb: -1 }, { peakDb: -2 }] },
        "f.music": { kind: "music", pieces: [{ peakDb: -1 }] },
      },
    };
    expect(t.rankedOrders(madeUp)).toEqual([
      { id: "a.three", order: [1, 2, 0], by: "peakDb" },
      { id: "b.unmeasured", order: [0, 1, 2], by: "cut" },
      { id: "c.tie", order: [1, 0, 2], by: "peakDb" },
      { id: "d.loop", order: [0], by: "peakDb" },
    ]);
    expect(t.rankedCounts(t.rankedOrders(madeUp))).toEqual({ sounds: 4, several: 3, byPeak: 2, moved: 2 });
  });

  it("today's counts, MEASURED on the shipped list: 132 sounds, 98 of several pieces, all 98 by peakDb, 73 not in the order they were cut; cards.deal runs 0, 3, 4, 2, 1", () => {
    const f = file();
    expect(f.counts).toEqual({ sounds: 132, several: 98, byPeak: 98, moved: 73 }); // 131 until table.fingertap (B4285 (3), Dec 8, 2026)
    expect(f.inCutOrder).toEqual([]);
    expect(f.orders["cards.deal"]).toEqual([0, 3, 4, 2, 1]);
    // Two sounds ship fewer pieces than the planner's list promises: the file has the shipped count. rocket.launch
    // is the second since the lead's B3654 B: its row asks two takes, one ships (a cut of its third take), and
    // its take 2 stays not shipped.
    const fewer = Object.keys(f.orders).filter((id) => SOUND.get(id) && SOUND.get(id)!.pieces !== f.orders[id].length);
    expect(fewer).toEqual(["beer.cap", "rocket.launch"]);
    expect(f.orders["beer.cap"]).toEqual([0]);
    expect(SOUND.get("beer.cap")!.pieces).toBe(2);
    expect(f.orders["rocket.launch"]).toEqual([0]);
    expect(SOUND.get("rocket.launch")!.pieces).toBe(2);
  });
});

describe("plannedBook reads the file: the page and the takes draw from one order, from tick 0 (M52, step 1)", () => {
  /** The order by the listed peak, worked out here from the raw list and from nothing of src/: soft to hard, the cut order where two peaks are equal. */
  const byPeak = (pieces: { peakDb?: number }[]): number[] =>
    pieces.every((p) => typeof p.peakDb === "number")
      ? pieces.map((p, i) => ({ i, peak: p.peakDb as number })).sort((a, b) => a.peak - b.peak || a.i - b.i).map((x) => x.i)
      : pieces.map((_, i) => i);

  it("the page's own rank (rankedOf, with no book swapped in) is the order by peakDb in the shipped list, for every row of several pieces", () => {
    const list = raw() as { items: Record<string, { kind: string; pieces: { peakDb?: number }[] }> };
    const book = bookFromManifest(shipped());
    const several = Object.entries(list.items).filter(([, item]) => (item.kind === "sound" || item.kind === "loop") && item.pieces.length > 1);
    expect(several.length).toBe(98);
    for (const [id, item] of several) {
      // Every piece of these rows has a measured peak, so none falls back to the cut order.
      expect(item.pieces.every((p) => typeof p.peakDb === "number"), id).toBe(true);
      expect([...rankedOf(id)], id).toEqual(byPeak(item.pieces));
      expect([...plannedBook.ranked(id)], id).toEqual(byPeak(item.pieces));
      // The book made from the page's fetched list gives the very same order: a swap would change no draw.
      expect([...book.ranked(id)], id).toEqual([...rankedOf(id)]);
    }
    expect([...rankedOf("cards.deal")]).toEqual([0, 3, 4, 2, 1]);
  });

  it("every other id keeps what it had: a shipped sound of one piece is [0], an id that does not ship yet keeps the planner's count in the cut order, an unknown id is empty", () => {
    const orders = file().orders;
    for (const id of Object.keys(orders)) expect([...plannedBook.ranked(id)], id).toEqual(orders[id]);
    const notShipped = [...SOUND.keys()].filter((id) => !(id in orders));
    for (const id of notShipped) expect([...plannedBook.ranked(id)], id).toEqual(Array.from({ length: SOUND.get(id)!.pieces }, (_, i) => i));
    expect([...plannedBook.ranked("no.such.sound")]).toEqual([]);
    // Names every object has are not ids of the file.
    for (const id of ["constructor", "toString", "__proto__", "hasOwnProperty"]) expect([...plannedBook.ranked(id)], id).toEqual([]);
    // The one sound that ships fewer pieces than the planner promises draws only the piece that ships.
    expect([...plannedBook.ranked("beer.cap")]).toEqual([0]);
    // The order given out cannot be changed by the one who reads it.
    expect(Object.isFrozen(plannedBook.ranked("cards.deal"))).toBe(true);
  });

  it("ONE FILE OF THE GAME READS ranked.json (src/sound/book.ts), and nothing in src/ or tools/ swaps the book: useBook is called by tests only", () => {
    const reads: string[] = [];
    const swaps: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(ts|tsx|mjs|js)$/.test(name)) {
          const text = readFileSync(path, "utf8");
          if (text.includes("ranked.json")) reads.push(path);
          // A call, not the one place it is made (`export const useBook = (`) and not a name in a list.
          if (/(?<!const )\buseBook\s*\(/.test(text)) swaps.push(path);
        }
      }
    };
    walk("src");
    walk("tools");
    // book.ts reads it for the game; ranked.mjs writes it; drawdiff.mjs reads the orders to label the
    // rows it prints, and draws nothing. No other file of src/ or tools/ names it.
    expect(reads.sort()).toEqual(["src/sound/book.ts", "src/sound/testing/drawdiff.mjs", "src/sound/testing/ranked.mjs"]);
    expect(swaps).toEqual([]);
    expect(readFileSync("src/sound/book.ts", "utf8")).toContain('import rankedRaw from "./ranked.json"');
  });
});

describe("the sounding span of a shipped sound, with no number written by hand (M69, kit/addenda/014, section 3.5)", () => {
  type Row = { id: string; seconds: number; sounding?: { start: number; end: number } };
  const record = (): Row[] => raw().record.sfx as Row[];

  it("the file's spans are the shipped list's own record, piece by piece, for every sound that is not a loop", async () => {
    const t = await tool();
    const list = raw() as { items: Record<string, { kind: string; pieces: { id: string; seconds: number }[] }> };
    const f = file();
    const want = Object.entries(list.items).filter(([, item]) => item.kind === "sound").map(([id]) => id).sort();
    expect(Object.keys(f.spans)).toEqual(want);
    const rows = record();
    let pieces = 0;
    for (const id of want) {
      expect(f.spans[id].length, id).toBe(list.items[id].pieces.length);
      list.items[id].pieces.forEach((p, i) => {
        const own = rows.filter((r) => r.id === p.id);
        expect(own.length, p.id).toBe(1);
        // The record's own numbers, untouched, and the length of the shipped piece.
        expect(f.spans[id][i], p.id).toEqual([own[0].sounding!.start, own[0].sounding!.end, p.seconds]);
        // The span lies inside the file.
        expect(own[0].sounding!.start).toBeGreaterThanOrEqual(0);
        expect(own[0].sounding!.end).toBeGreaterThan(own[0].sounding!.start);
        expect(own[0].sounding!.end).toBeLessThanOrEqual(p.seconds + 0.011);
        pieces++;
      });
    }
    // MEASURED today: 119 sounds that are not loops, 292 pieces, every one with a span (118 and 291 until table.fingertap, B4285 (3)).
    expect(f.spanCounts).toEqual({ sounds: 119, pieces: 292, without: [] });
    expect(pieces).toBe(292);
    expect(t.spanCounts(t.soundingSpans(raw()))).toEqual(f.spanCounts);
  });

  it("soundingSpanOf gives them out: the siren sounds from 0.73 to 10.19 s of its 12 s today, read from the list and not written here by hand", () => {
    const row = record().find((r) => r.id === "street.siren_pass")!;
    const span = soundingSpanOf("street.siren_pass");
    expect(span).toEqual({ start: row.sounding!.start, end: row.sounding!.end, seconds: row.seconds });
    // Today's numbers, as kit/addenda/014 quotes them. A new take moves the list, the file and this line together.
    expect(span).toEqual({ start: 0.73, end: 10.19, seconds: 12 });
    // The same function is given out by the sound's own front door.
    expect(givenOut).toBe(soundingSpanOf);
    // Every shipped piece, by its number from 0.
    const f = file();
    for (const [id, spans] of Object.entries(f.spans)) spans.forEach((s, i) => expect(soundingSpanOf(id, i), `${id} ${i}`).toEqual({ start: s![0], end: s![1], seconds: s![2] }));
  });

  it("gives null, and never a made-up number, for a loop, a line, a piece of music, an id that is not shipped, and a piece the sound does not have", () => {
    // rocket.launch was among the ids not shipped until the lead's B3654 B; its one piece ships now and has its span.
    expect(soundingSpanOf("rocket.launch")).toEqual({ start: 0.11, end: 1.93, seconds: 3 });
    for (const id of ["bed.room_tone", "tape.hiss", "A6.11", "radio.apero_hour", "tape.load", "no.such.sound", "constructor", "__proto__"]) expect(soundingSpanOf(id), id).toBeNull();
    expect(soundingSpanOf("street.siren_pass", 1)).toBeNull();
    expect(soundingSpanOf("street.siren_pass", -1)).toBeNull();
    expect(soundingSpanOf("cards.deal", 0.5)).toBeNull();
    expect(soundingSpanOf("cards.deal", 5)).toBeNull();
    expect(soundingSpanOf("cards.deal", 4)).not.toBeNull();
  });

  it("the tool leaves a piece without a span where the record cannot be trusted: no row, two rows, a span outside the file, another length", async () => {
    const t = await tool();
    const madeUp = {
      items: {
        "a.fine": { kind: "sound", pieces: [{ id: "a.fine.1", seconds: 1 }, { id: "a.fine.2", seconds: 2 }] },
        "b.norow": { kind: "sound", pieces: [{ id: "b.norow", seconds: 1 }] },
        "c.two": { kind: "sound", pieces: [{ id: "c.two", seconds: 1 }] },
        "d.outside": { kind: "sound", pieces: [{ id: "d.outside", seconds: 1 }] },
        "e.length": { kind: "sound", pieces: [{ id: "e.length", seconds: 1 }] },
        "f.loop": { kind: "loop", pieces: [{ id: "f.loop", seconds: 31 }] },
        "g.line": { kind: "line", pieces: [{ id: "g.line", seconds: 1 }] },
      },
      record: {
        sfx: [
          { id: "a.fine.1", seconds: 1, sounding: { start: 0.1, end: 0.9 } },
          { id: "a.fine.2", seconds: 2, sounding: { start: 0, end: 2 } },
          { id: "c.two", seconds: 1, sounding: { start: 0.1, end: 0.9 } },
          { id: "c.two", seconds: 1, sounding: { start: 0.2, end: 0.8 } },
          { id: "d.outside", seconds: 1, sounding: { start: 0.1, end: 1.5 } },
          { id: "e.length", seconds: 3, sounding: { start: 0.1, end: 0.9 } },
          { id: "f.loop", seconds: 30, sounding: { start: 0, end: 30 } },
          { id: "g.line", seconds: 1, sounding: { start: 0, end: 1 } },
        ],
      },
    };
    expect(t.soundingSpans(madeUp)).toEqual([
      { id: "a.fine", spans: [[0.1, 0.9, 1], [0, 2, 2]] },
      { id: "b.norow", spans: [null] },
      { id: "c.two", spans: [null] },
      { id: "d.outside", spans: [null] },
      { id: "e.length", spans: [null] },
    ]);
    expect(t.spanCounts(t.soundingSpans(madeUp))).toEqual({ sounds: 5, pieces: 6, without: ["b.norow", "c.two", "d.outside", "e.length"] });
  });
});
