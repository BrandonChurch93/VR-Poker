// THE ROOM STEP MOVES NO TOOTH OF DONNIE'S FILM PIECE AT REST (B3603 (2), lead, Dec 8, 2026, 5:26 AM MT).
//
// "A row red first, its bar from the base b48f5f03: at rest the room step moves no tooth point, and no gum point
// farther than 5.35 mm."
//
// What the row guards. The tool (pipeline/mouth/fit_mouth.py) lifts the ends of his upper row in height alone
// (upperRow.rootsByTier.<tier>.across.ends). Its later step that makes room in the flesh (flesh.py, make_room) then
// moves whatever the lift pushed into his head's flesh. On the film trials f3b, f4 and f5 (Dec 8, 2026; the left end
// lifted 9.5 mm) that step moved two upper teeth at x -24.7 and -24.3 mm by 2.6 and 4.6 mm and a gum point 16.1 mm at
// rest, and the left end of the row came in across the picture by that move and not by the lip hiding it. A fit that
// reaches a number of the page that way stands on a move nobody chose. The base, his landed film b48f5f03, moves 38
// gum points at rest, the farthest 5.35 mm, and no tooth: that is the bar, read off the tool's own report of the
// landed build and not weighed.
//
// What is read: the tool's own report of his film build, key roomMade.rest (points, farthestToothMm, teeth,
// gumFarthestMm, gumPoints). As committed it is pipeline/mouth/built/donnie.film.json, which the bytes row
// (tests/pipeline.mouth.bytes.test.ts) holds to his landed pair. A trial's report is read by hand with
// DONNIE_ROOM_REPORT=<path to the report fit_mouth.py wrote with --report>; nothing in the tree sets it.
//
// His rough tier's report holds no roomMade (the step writes none there), so no row is written for rough; the print
// says so beside the film's numbers.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "..");
const BUILT = path.join(ROOT, "pipeline/mouth/built");
const REPORT = process.env.DONNIE_ROOM_REPORT ? path.resolve(process.env.DONNIE_ROOM_REPORT) : path.join(BUILT, "donnie.film.json");
// the base b48f5f03's own number (pipeline/mouth/built/donnie.film.json at this row's first commit), B3603 (2)
const GUM_FARTHEST_BAR_MM = 5.35;

type Rest = { points: number; farthestMm: number; farthestToothMm: number; teeth: Record<string, number>; gumFarthestMm: number; gumPoints: number };

describe("the room step on Donnie's film piece at rest (B3603 (2))", () => {
  it(`film: at rest the room step moves no tooth point, and no gum point farther than ${GUM_FARTHEST_BAR_MM} mm (the base b48f5f03's own)`, () => {
    const report = JSON.parse(fs.readFileSync(REPORT, "utf8")) as { tier?: string; roomMade?: { rest?: Rest }; upperRowRoots?: { across?: { ends?: unknown } } };
    expect(report.tier, "the report read is his film's").toBe("film");
    const rest = report.roomMade?.rest;
    expect(rest, "the report holds roomMade.rest").toBeTruthy();
    const teeth = Object.entries(rest!.teeth ?? {});
    const rough = JSON.parse(fs.readFileSync(path.join(BUILT, "donnie.rough.json"), "utf8")) as { roomMade?: unknown };
    console.log(
      `[room] film, report ${path.relative(ROOT, REPORT)}${process.env.DONNIE_ROOM_REPORT ? " (a trial's, named by hand)" : " (as committed)"}: at rest the room step moved ${rest!.points} points, ` +
        `${rest!.gumPoints} of them gum, the farthest gum point ${rest!.gumFarthestMm} mm (bar ${GUM_FARTHEST_BAR_MM}); teeth moved ${teeth.length}` +
        `${teeth.length ? ": " + teeth.map(([k, v]) => `${k} by ${v} mm`).join("; ") : ""} (bar 0), the farthest tooth point ${rest!.farthestToothMm} mm; ` +
        `the ends key of his upper row: ${JSON.stringify(report.upperRowRoots?.across?.ends ?? "none")}; ` +
        `his rough report holds ${rough.roomMade ? "a roomMade of its own, not read by this row" : "no roomMade"}`,
    );
    expect(
      { teethMoved: teeth.length, farthestToothMm: rest!.farthestToothMm, gumWithinTheBar: rest!.gumFarthestMm <= GUM_FARTHEST_BAR_MM },
      `at rest the room step moved ${teeth.length} teeth (the farthest tooth point ${rest!.farthestToothMm} mm) and a gum point ${rest!.gumFarthestMm} mm (bar ${GUM_FARTHEST_BAR_MM})`,
    ).toEqual({ teethMoved: 0, farthestToothMm: 0, gumWithinTheBar: true });
  });
});
