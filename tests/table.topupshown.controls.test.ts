// THE CONTROLS OF tests/table.topupshown.test.ts (the lead's B10979, Dec 17, 2026: "exact nonzero and second-seed
// positive and malformed negative controls"; B10970: "Keep the negative controls separate"). The four ticks round
// each top-up of the same nights (the tick before, its own, the two after) are asked again through the same judge
// (tests/table.topupshown.judge.ts): as they were, no fault; each with ONE thing put wrong, a fault, and the one named.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { judged, play, type Row, type Tick } from "./table.topupshown.judge";

const copy = (ticks: Tick[]): Tick[] => JSON.parse(JSON.stringify(ticks)) as Tick[];
const ups = (t: Tick, r: Row) => t.list.filter((x) => x.kind === "man_tops_up" && x.man === r.man);
const pays = (t: Tick, r: Row) => { const i = t.list.findIndex((x) => x.kind === "man_tops_up" && x.man === r.man); return t.list.filter((x, j) => j > i && (x.kind === "move" || x.kind === "ante_paid") && x.seat === r.man); };

/** ONE THING PUT WRONG in the four ticks of a top-up (t[1] is its own tick), and the fault it must bring. */
const WRONG: { name: string; put: (t: Tick[], r: Row) => void; brings: string }[] = [
  { name: "the payment counted a tick late (the table has the top-up alone)", brings: "TOP-UP AND PAYMENT asked on one tick",
    put: (t, r) => { t[1]!.table[r.man] = t[0]!.game[r.man]! + r.n; t[1]!.table["the pot"] = t[0]!.game["the pot"]!; } },
  { name: "his count one stack short on the top-up's tick", brings: "TOP-UP AND PAYMENT asked on one tick",
    put: (t, r) => { t[1]!.table[r.man] = t[1]!.table[r.man]! - 1; } },
  { name: "his count one stack over on the top-up's tick", brings: "TOP-UP AND PAYMENT asked on one tick",
    put: (t, r) => { t[1]!.table[r.man] = t[1]!.table[r.man]! + 1; } },
  { name: "the pot without his payment on the top-up's tick", brings: "TOP-UP AND PAYMENT asked on one tick",
    put: (t) => { t[1]!.table["the pot"] = t[0]!.game["the pot"]!; } },
  { name: "the top-up not counted at all on its tick", brings: "TOP-UP AND PAYMENT asked on one tick",
    put: (t, r) => { t[1]!.table[r.man] = t[0]!.game[r.man]!; t[1]!.table["the pot"] = t[0]!.game["the pot"]!; } },
  { name: "a top-up of no stacks", brings: "not whole stacks",
    put: (t, r) => { for (const x of ups(t[1]!, r)) x.dollars = 0; } },
  { name: "a top-up of half a stack more", brings: "not whole stacks",
    put: (t, r) => { for (const x of ups(t[1]!, r)) x.dollars = Number(x.dollars) + config.game.stackValue / 2; } },
  { name: "a top-up with no payment of his after it", brings: "no payment of his after it",
    put: (t, r) => { const gone = pays(t[1]!, r); t[1]!.list = t[1]!.list.filter((x) => !gone.includes(x)); } },
  { name: "his top-up said twice", brings: "two top-ups of his",
    put: (t, r) => { t[1]!.list = [{ ...ups(t[1]!, r)[0]! }, ...t[1]!.list]; } },
  { name: "the payment said one stack less than the game debits", brings: "the payment said",
    put: (t, r) => { for (const x of pays(t[1]!, r).slice(0, 1)) x.stacks = Number(x.stacks) - 1; } },
  { name: "a payment of nothing (the game's count the count before and the top-up)", brings: "the payment said",
    put: (t, r) => { t[1]!.game[r.man] = t[0]!.game[r.man]! + r.n; t[1]!.table[r.man] = t[1]!.game[r.man]!; t[1]!.game["the pot"] = t[0]!.game["the pot"]!; t[1]!.table["the pot"] = t[0]!.game["the pot"]!; } },
  { name: "the payment still not counted the tick after", brings: `the game's`,
    put: (t, r) => { t[2]!.table[r.man] = t[2]!.table[r.man]! + r.paid; t[2]!.table["the pot"] = t[2]!.table["the pot"]! - r.paid; } },
  { name: "a stack of the table's gone on the top-up's tick", brings: "the table's sum",
    put: (t) => { const s = Object.keys(t[1]!.table).find((k) => k !== "the pot" && t[1]!.table[k]! > 0)!; t[1]!.table[s] = t[1]!.table[s]! - 1; } },
  { name: "another man's count off on the top-up's tick", brings: "the tick before",
    put: (t, r) => { const s = Object.keys(t[1]!.table).find((k) => k !== "the pot" && k !== r.man)!; t[1]!.table[s] = t[1]!.table[s]! + 3; } },
  { name: "the game's money not grown by the top-up", brings: "topped up",
    put: (t, r) => { const s = Object.keys(t[1]!.game).find((k) => k !== "the pot" && k !== r.man)!; t[1]!.game[s] = t[1]!.game[s]! - r.n; t[1]!.table[s] = t[1]!.game[s]!; } },
];

describe("a man's top-up and his payment said on one tick: the controls", () => {
  const SEEDS = (process.env.TOPUP_SEEDS ?? "22,3").split(",").map(Number);
  it("the four ticks of each top-up asked again: as they were, no fault; with one thing put wrong, the fault named", { timeout: 600_000 }, async () => {
    await readTheList();
    const windows = SEEDS.flatMap((seed) => play(seed).windows);
    expect(windows.length, "top-ups with their four ticks").toBeGreaterThan(0);
    const missed: string[] = [];
    const tried = new Map<string, number>();
    for (const win of windows) {
      expect(win.ticks.length).toBe(4);
      const clean = judged(win.row.seed, copy(win.ticks));
      if (clean.length) missed.push(`${win.row.line}: AS THEY WERE gives ${clean.join(" | ")}`);
      for (const wrong of WRONG) {
        const t = copy(win.ticks);
        wrong.put(t, win.row);
        const got = judged(win.row.seed, t);
        tried.set(wrong.name, (tried.get(wrong.name) ?? 0) + 1);
        if (!got.some((f) => f.includes(wrong.brings))) missed.push(`${win.row.man}, seed ${win.row.seed}, between ${win.row.between}: "${wrong.name}" brings ${got.length ? got.join(" | ") : "NO FAULT"}; asked "${wrong.brings}"`);
      }
    }
    console.log(`TOPUPSHOWN CONTROLS: top-ups ${windows.length} (seeds ${[...new Set(windows.map((x) => x.row.seed))].join(", ")}); wrong things ${WRONG.length}, each put ${[...new Set(WRONG.map((x) => tried.get(x.name) ?? 0))].join("/")} times; missed ${missed.length}`);
    for (const m of missed) console.log(`TOPUPSHOWN CONTROLS MISSED: ${m}`);
    expect(missed).toEqual([]);
    expect(WRONG.filter((x) => !tried.get(x.name)).map((x) => x.name)).toEqual([]);
  });
});
