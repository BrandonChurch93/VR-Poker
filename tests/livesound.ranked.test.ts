// THE FILE OF THE ORDERS (the manager's call M52, step 1): src/sound/ranked.json, written by
// `npm run sound:ranked` from the shipped list. It gives each sound's pieces from soft to hard, by
// the listed peak and by nothing else. Here it is held to the shipped list and to the rule the
// player's own book uses (bookFromManifest). Nobody in the build can hear: these are orders of
// numbers, and nothing here says how a piece sounds.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { plannedBook, SOUND } from "../src/sound/book";
import { bookFromManifest, readManifest, type Manifest } from "../src/sound/manifest";

interface Ranked {
  rankedOrders(m: unknown): { id: string; order: number[]; by: "peakDb" | "cut" }[];
  rankedCounts(rows: { id: string; order: number[]; by: string }[]): { sounds: number; several: number; byPeak: number; moved: number };
  rankedText(m: unknown): string;
  main(argv: string[]): number;
  OUT: string;
  LIST: string;
}
const tool = async (): Promise<Ranked> => (await import("../src/sound/testing/ranked.mjs" as string)) as Ranked;
const raw = () => JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
const shipped = (): Manifest => readManifest(raw()).manifest;
const file = () => JSON.parse(readFileSync("src/sound/ranked.json", "utf8")) as { orders: Record<string, number[]>; counts: Record<string, number>; inCutOrder: string[]; list: string };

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
    expect(want.length).toBe(130);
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

  it("today's counts, MEASURED on the shipped list: 130 sounds, 98 of several pieces, all 98 by peakDb, 73 not in the order they were cut; cards.deal runs 0, 3, 4, 2, 1", () => {
    const f = file();
    expect(f.counts).toEqual({ sounds: 130, several: 98, byPeak: 98, moved: 73 });
    expect(f.inCutOrder).toEqual([]);
    expect(f.orders["cards.deal"]).toEqual([0, 3, 4, 2, 1]);
    // One sound ships fewer pieces than the planner's list promises: the file has the shipped count.
    const fewer = Object.keys(f.orders).filter((id) => SOUND.get(id) && SOUND.get(id)!.pieces !== f.orders[id].length);
    expect(fewer).toEqual(["beer.cap"]);
    expect(f.orders["beer.cap"]).toEqual([0]);
    expect(SOUND.get("beer.cap")!.pieces).toBe(2);
  });

  it("TODAY NOTHING READS IT: no file of src/ names ranked.json but the tool that writes it, and the planned book still gives the order the pieces were cut", () => {
    // This test changes on the day M52's step 1 makes plannedBook read the file (src/sound/HAND-OVER.md).
    const names: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.(ts|mjs|js)$/.test(name) && readFileSync(path, "utf8").includes("ranked.json")) names.push(path);
      }
    };
    walk("src");
    expect(names).toEqual(["src/sound/testing/ranked.mjs"]);
    expect([...plannedBook.ranked("cards.deal")]).toEqual([0, 1, 2, 3, 4]);
  });
});
