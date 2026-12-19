// THE PORT'S TABLES ARE WHAT THE BODIES' FILES MAKE NOW (the lead's B8767: "Guard the generated data with a
// repeatable check"; B8782: "the separate stale fanhold table").
//
// src/scenes/table/fanhold.ts tells a reaching hand where a man's fan is from seven made tables: the place of
// his left hold on every step of every performance (fanhold.vince.json, fanhold.donnie.json, fanhold.sal.json)
// and the turn of Sal's (fanhold.salturn.json), and the turns of the bones of Sal's arm down to it
// (fanhold.salarm.json; tests/table.fancarry.test.ts holds it against the other two step by step), his fingers
// (fanhold.salfingers.json, for clearance during a mixed pose), and the same of Vince's arm
// (fanhold.vincearm.json: a going-over laid on his bones; held against his table step by step below). They are made from the bodies' files by
// src/scenes/table/fanhold.tool.ts. When a body's performance is changed and the tool is not run again, the
// port tells the old place and no other test says so unless a night happens to play that performance: Sal's
// table stood up to 45.1 mm off his body's hold on six steps of `sal.answer.use.ball.hit.sal.1` that way (the
// answer he plays when the player's ball hits him; no autoplayed night has one).
//
// One row: all seven files, to the letter, against what the tool makes from the bodies seated now. Where one
// differs, the performances and the furthest any number of theirs moved are named. The remedy is to run the
// tool (`npx tsx src/scenes/table/fanhold.tool.ts`), never to edit a table or this row.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fanholdFiles, makeFanholdTables, type Made } from "../src/scenes/table/fanhold.tool";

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
  it("the seven files are, to the letter, what the tool makes from the bodies seated now", async () => {
    const made = await makeFanholdTables();
    const files = fanholdFiles();
    expect(Object.keys(files)).toHaveLength(7);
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
});
