// THE TOOL BEHIND THE FAR-DOTS FILE'S "BEFORE THE SKIN" ROWS COUNTS A PX BY WHAT THE PAGE DRAWS AT ITS MIDDLE
// (B6035 (5), lead, Dec 10, 2026, 9:48 PM MT: "as a mend of the tool's own fault and not of the row. Words first; a
// check of the tool, seen red first, on the two px you measured (445,362, where a skin's back lies before the piece and
// the old rule counts it; 454,372, the control, where the piece is nearest and drawn); then the tool prints both counts
// side by side, the old rule's and the new.")
//
// pipeline/mouth/piece_before_skin.py reads each px at its middle and takes "the nearest" from the triangles that FACE
// the eye. The page draws his skin either way round, so a skin triangle with its back to the eye that lies BEFORE the
// piece holds the px's middle in a draw, and the old rule still counted the px as "the piece before the skin's front".
//
// THE RECORD: tests/pipeline.mouth.piece-before-skin.pose.json, cut from the record my far-dots file kept of Donnie's
// rough head 695d329a at tick 71 of line E3.04 (capture, night.open, seed 2, 1280 x 720): the head's mesh whole, as the
// page posed it, and two px. No picture. Measured on it beforehand, with a tool of its own:
//   445,362: skin 1091, its back to the eye, nearest; the piece's 11811 2.374 mm behind it; the skin's front 6379 1.150 mm
//            behind 11811. No draw with the samples off shows the piece at this px.
//   454,372: the piece's 11817 nearest and drawn; a skin's back 0.123 mm behind it.
//
// The far-dots rows read the old keys (px, outside, inside, at), and row (c) holds them where they were: the count the
// rows' bar stands on is not moved here. Whether the new count takes its place there is the lead's to rule.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
interface At { x: number; y: number; triangle: number; mm: number; back: boolean; backBefore?: boolean }
interface Out { px: number; outside: number; inside: number; at: At[]; drawn?: { px: number; outside: number; inside: number } }
const out = JSON.parse(execFileSync("python3", ["-B", path.join(ROOT, "pipeline/mouth/piece_before_skin.py"), path.join(ROOT, "tests/pipeline.mouth.piece-before-skin.pose.json")], { encoding: "utf8", maxBuffer: 1 << 26 })) as Out;
const name = (p: At): string => `${p.x},${p.y}`;
// what the tool counts "by what the page draws"; a tool that gives one count only is read by that one
const drawn = out.drawn ? out.at.filter((p) => !p.backBefore) : out.at;

describe("piece_before_skin.py on two px of Donnie's far frame (B6035 (5))", () => {
  it("(a) 454,372, the control: the piece's triangle 11817 is the nearest the page draws at the px's middle, and the tool counts it", () => {
    console.log(`[piece-before-skin] the tool's counts on the record: the old rule ${out.px} px (${out.at.map((p) => `${name(p)} by ${p.triangle}, the skin ${p.mm} mm behind`).join("; ")}); by what the page draws ${out.drawn ? `${out.drawn.px} px (${drawn.map(name).join(" ") || "none"})` : "not printed by this tool"}`);
    expect(drawn.filter((p) => name(p) === "454,372").map((p) => p.triangle)).toEqual([11817]);
  });
  it("(b) 445,362: a skin triangle with its back to the eye lies before the piece there; the count by what the page draws holds 454,372 alone", () => {
    expect(drawn.map(name)).toEqual(["454,372"]);
    expect(out.drawn?.px ?? out.px).toBe(1);
  });
  it("(c) the old rule's count stays where it was: 2 px, 445,362 by 11811 with the skin 1.15 mm behind, 454,372 by 11817", () => {
    expect(out.px).toBe(2);
    expect(out.at.map((p) => `${name(p)} ${p.triangle}`)).toEqual(["445,362 11811", "454,372 11817"]);
    expect(out.at[0]!.mm).toBe(1.15);
    expect(out.outside + out.inside).toBe(2);
  });
});
