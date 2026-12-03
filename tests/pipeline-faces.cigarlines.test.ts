// THE CIGAR'S SIDE AGAINST THE LIP, BY LINES FROM THE CAMERA (pipeline/faces/cigar_lines.py; read by
// pipeline/faces/strip_stills.py's cigar_side_by_lines beside the old count of the cigar's points).
// What this holds: the rule that reads one line and the tally of a still, on lines made here by hand. Blender casts
// the real lines; it is not asked for here, so this test needs python3 and nothing else. It calls no still good.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repo = path.resolve(__dirname, "..");
type Meeting = [thing: string, part: string, mm: number, facing: number];
type Line = [x: number, y: number, meetings: Meeting[]];

const tally = (lines: Line[]) => {
  const r = spawnSync("python3", [path.join(repo, "pipeline/faces/cigar_lines.py")], { cwd: repo, input: JSON.stringify(lines), encoding: "utf8" });
  expect(r.status, r.stderr).toBe(0);
  return JSON.parse(r.stdout) as { cigarSeenPx: number; skinInsidePx: number; byGap: Record<string, number>; thinPatchPx: number; largestGapMm: number; skinBackInsidePx: number; otherInsidePx: Record<string, number> };
};

const cigarIn: Meeting = ["cigar", "clay_cigar", 1200, 0.9];
const cigarOut = (mm: number): Meeting => ["cigar", "clay_cigar", mm, -0.9];
const skin = (mm: number, facing = 0.8): Meeting => ["head", "skin", mm, facing];

describe("the cigar's side by lines from the camera", () => {
  it("counts a pixel only where the cigar is seen and the skin's outer side stands inside it, by how far behind", () => {
    const lines: Line[] = [
      // the cigar in front of the face: the line leaves the cigar before it meets the skin. Seen, clear.
      [0, 0, [cigarIn, cigarOut(1212), skin(1230)]],
      // the cigar's side come through the lip: the skin 0.3 mm behind the cigar's surface, inside the cigar
      [1, 0, [cigarIn, skin(1200.3), cigarOut(1212)]],
      // the lip deep in the cigar, seen through it: 7 mm behind
      [2, 0, [cigarIn, skin(1207), cigarOut(1212)]],
      // the lip in front of the cigar: the cigar is not what the pixel shows. Not read.
      [3, 0, [skin(1195), cigarIn, cigarOut(1212)]],
      // the skin met from its back inside the cigar: counted apart
      [4, 0, [cigarIn, skin(1201, -0.7), cigarOut(1212)]],
      // another part of the head inside the cigar: counted apart, by its name
      [5, 0, [cigarIn, ["head", "teeth_upper", 1203, 0.5], cigarOut(1212)]],
      // the band round the cigar is the cigar: entered and left, the skin behind both is outside
      [6, 0, [["cigar", "clay_band", 1199, 0.9], cigarIn, cigarOut(1212), cigarOut(1213), skin(1214)]],
      // an eye in the line is not read; the skin 1.5 mm behind is
      [7, 0, [cigarIn, ["eyeball_L", "", 1200.5, 1], skin(1201.5), cigarOut(1212)]],
      // nothing met, and the cigar met from its back first: not read
      [8, 0, []],
      [9, 0, [cigarOut(1200), skin(1201)]],
    ];
    expect(tally(lines)).toEqual({
      cigarSeenPx: 7,
      skinInsidePx: 3,
      byGap: { "to0.5mm": 1, to2mm: 1, to5mm: 0, over5mm: 1 },
      thinPatchPx: 0,
      largestGapMm: 7,
      skinBackInsidePx: 1,
      otherInsidePx: { teeth_upper: 1 },
    });
  });

  it("tells a patch of the cigar come through a thin skin from the thin rim where the lip meets the cigar", () => {
    const thin = (x: number, y: number): Line => [x, y, [cigarIn, skin(1200.2), cigarOut(1212)]];
    // a rim: one row of 9 pixels. No pixel of it has the thin band on all four sides.
    const rim: Line[] = Array.from({ length: 9 }, (_, i) => thin(i, 0));
    expect(tally(rim)).toMatchObject({ skinInsidePx: 9, byGap: { "to0.5mm": 9 }, thinPatchPx: 0 });
    // a patch: 5 by 5 pixels. Its 3 by 3 middle has the thin band on all four sides.
    const patch: Line[] = [];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) patch.push(thin(x, y));
    expect(tally(patch)).toMatchObject({ skinInsidePx: 25, byGap: { "to0.5mm": 25 }, thinPatchPx: 9 });
    // the same patch with the skin 1 mm behind: in the next band, and no thin patch
    const deeper = patch.map(([x, y]): Line => [x, y, [cigarIn, skin(1201), cigarOut(1212)]]);
    expect(tally(deeper)).toMatchObject({ skinInsidePx: 25, byGap: { "to0.5mm": 0, to2mm: 25 }, thinPatchPx: 0 });
  });
});
