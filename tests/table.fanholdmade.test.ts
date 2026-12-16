// THE PORT'S TABLES ARE WHAT THE BODIES' FILES MAKE NOW (the lead's B8767: "Guard the generated data with a
// repeatable check"; B8782: "the separate stale fanhold table").
//
// src/scenes/table/fanhold.ts tells a reaching hand where a man's fan is from six made tables: the place of
// his left hold on every step of every performance (fanhold.vince.json, fanhold.donnie.json, fanhold.sal.json)
// and the turn of Sal's (fanhold.salturn.json), and the turns of the bones of Sal's arm down to it
// (fanhold.salarm.json; tests/table.fancarry.test.ts holds it against the other two step by step), and the same of Vince's arm
// (fanhold.vincearm.json: a going-over laid on his bones; held against his table step by step below). They are made from the bodies' files by
// src/scenes/table/fanhold.tool.ts. When a body's performance is changed and the tool is not run again, the
// port tells the old place and no other test says so unless a night happens to play that performance: Sal's
// table stood up to 45.1 mm off his body's hold on six steps of `sal.answer.use.ball.hit.sal.1` that way (the
// answer he plays when the player's ball hits him; no autoplayed night has one).
//
// A second row holds fanhold.sallay.json (what Sal's drawer lays over the port's mix on the first steps of a deal
// of the draw) against the same tool's own making, the same way.
//
// One row: the six files, to the letter, against what the tool makes from the bodies seated now. Where one
// differs, the performances and the furthest any number of theirs moved are named. The remedy is to run the
// tool (`npx tsx src/scenes/table/fanhold.tool.ts`), never to edit a table or this row.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fanholdFiles, makeFanholdTables, makeSalLay, salLayFile, type Made } from "../src/scenes/table/fanhold.tool";

type Table = { home: number[]; clips: Record<string, number[][]> };

/** The performances of `now` that are not as `made` has them, each with the most any number of it moved. */
const moved = (now: Table, made: Table): string[] => {
  const out: string[] = [];
  const far = (a: number[] | undefined, b: number[] | undefined): number => {
    if (!a || !b || a.length !== b.length) return Infinity;
    let most = 0;
    for (let i = 0; i < a.length; i += 1) most = Math.max(most, Math.abs((a[i] as number) - (b[i] as number)));
    return most;
  };
  if (far(now.home, made.home) > 0) out.push(`home ${far(now.home, made.home)}`);
  for (const name of [...new Set([...Object.keys(now.clips), ...Object.keys(made.clips)])].sort()) {
    const a = now.clips[name];
    const b = made.clips[name];
    if (!a) { out.push(`${name} is not in the file`); continue; }
    if (!b) { out.push(`${name} is not in the body`); continue; }
    if (a.length !== b.length) { out.push(`${name} ${a.length} steps in the file, ${b.length} in the body`); continue; }
    let most = 0;
    let at = -1;
    for (let s = 0; s < a.length; s += 1) {
      const d = far(a[s], b[s]);
      if (d > most) { most = d; at = s; }
    }
    if (most > 0) out.push(`${name} ${most.toFixed(most < 1 ? 5 : 1)} at step ${at}`);
  }
  return out;
};

describe("the port's made tables against the bodies' files", () => {
  it("the six files are, to the letter, what the tool makes from the bodies seated now", async () => {
    const made = await makeFanholdTables();
    const files = fanholdFiles();
    const said: string[] = [];
    const off: string[] = [];
    for (const key of Object.keys(files).sort() as (keyof Made)[]) {
      const now = readFileSync(files[key], "utf8");
      const t = JSON.parse(made[key]) as Table;
      let steps = 0;
      for (const rows of Object.values(t.clips)) steps += rows.length;
      expect(Object.keys(t.clips).length, `${key}: performances made`).toBeGreaterThan(40);
      if (now === made[key]) { said.push(`${key} ${Object.keys(t.clips).length} performances, ${steps} steps, the same`); continue; }
      const m = moved(JSON.parse(now) as Table, t);
      off.push(`${key}: ${m.length > 0 ? m.join("; ") : "the same numbers, other text"}`);
    }
    console.log(`MEASURED the port's tables against the tool's: ${said.join("; ")}${off.length > 0 ? `; NOT THE SAME: ${off.join(" | ")}` : ""}`);
    expect(off, "tables that are not what the tool makes (run npx tsx src/scenes/table/fanhold.tool.ts)").toEqual([]);
  }, 240_000);

  // What his drawer lays over the port's mix on the first steps of a deal of the draw (fanhold.sallay.json): made
  // by the same tool from his drawer's own draw of each deal his game can order, and held here the same way.
  it("Sal's lay rows are, to the letter, what the tool makes from his drawer now", async () => {
    type Lay = { base: [string, number]; rows: Record<string, number[]> };
    const made = await makeSalLay();
    const now = readFileSync(salLayFile(), "utf8");
    const t = JSON.parse(made) as Lay;
    const keys = Object.keys(t.rows);
    expect(keys.length, "rows made").toBeGreaterThanOrEqual(13);
    const off: string[] = [];
    if (now !== made) {
      const had = (JSON.parse(now) as Lay).rows;
      for (const key of [...new Set([...keys, ...Object.keys(had)])].sort()) {
        const a = had[key];
        const b = t.rows[key];
        if (!a) { off.push(`${key} is not in the file`); continue; }
        if (!b) { off.push(`${key} is not made`); continue; }
        let most = a.length === b.length ? 0 : Infinity;
        for (let i = 0; i < Math.min(a.length, b.length); i += 1) most = Math.max(most, Math.abs(a[i]! - b[i]!));
        if (most > 0) off.push(`${key} ${most}`);
      }
      if (off.length === 0) off.push("the same numbers, other text");
    }
    console.log(`MEASURED Sal's lay rows against the tool's: ${keys.length} rows${off.length > 0 ? `; NOT THE SAME: ${off.join(" | ")}` : ", the same"}`);
    expect(off, "rows that are not what the tool makes (run npx tsx src/scenes/table/fanhold.tool.ts)").toEqual([]);
  }, 240_000);
});
