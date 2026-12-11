// THE CAUSE PRINTED BESIDE EACH DOT OF THE FAR-DOTS ROW: A PRINT BY FILES, NO BAR
// (B6044 (5), lead, Dec 10, 2026, 10:23 PM MT: "take your default on each where it is a read by files or a print with no bar";
// my default on the paper's third point: a print beside each dot, "on the files" or "the software GL's sampling, not on the
// files". The far-dots row and its bar are not touched by this file; the row stays red on both kinds of dot.)
//
// pipeline/mouth/dot_cause.py reads a px at its four sample places, both ways up (8 places), with the depth taken at the
// place itself, and names the nearest of what the row's stills draw there.
//
// THE RECORD: tests/pipeline.mouth.piece-before-skin.pose.json (Donnie's rough head 695d329a at tick 71 of line E3.04, the
// head's mesh whole as the page posed it). Measured on it beforehand with the tool as first pushed (9438f0d3):
//   454,372: the piece nearest at 5 of 8 places, his skin's back at 3.
//   445,362: his skin's back nearest at all 8 places; the piece 1.85 to 3.23 mm behind.
// The tool as first pushed printed "skin's 3" and "skin's 8" where it means "skin's back 3" and "skin's back 8": row (c) is
// red on it.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const lines = execFileSync("python3", ["-B", path.join(ROOT, "pipeline/mouth/dot_cause.py"), path.join(ROOT, "tests/pipeline.mouth.piece-before-skin.pose.json"), "454,372;445,362"], { encoding: "utf8", maxBuffer: 1 << 26 }).trim().split("\n");

describe("dot_cause.py on two px of Donnie's far frame (B6044 (5))", () => {
  it("(a) 454,372, where the piece is nearest at five of the eight sample places: on the files", () => {
    console.log(`[dot-cause] ${lines.join(" | ")}`);
    expect(lines[0]).toMatch(/^454,372: on the files \(the piece or the teeth nearest at 5 of 8 places/);
  });
  it("(b) 445,362, where his skin is nearest at all eight: the software GL's sampling, not on the files", () => {
    expect(lines[1]).toMatch(/^445,362: the software GL's sampling, not on the files/);
    expect(JSON.parse(lines[2]!)).toEqual({ px: 2, onTheFiles: 1, notOnTheFiles: 1 });
  });
  it("(c) the print names each kind whole: his skin's back is called his skin's back", () => {
    expect(lines[0]).toContain("piece 5, skin's back 3)");
    expect(lines[1]).toContain("skin's back 8;");
  });
});
