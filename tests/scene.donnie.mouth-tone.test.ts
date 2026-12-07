// B2348 (2) (lead, Dec 7, 2026, 2:37 AM MT): the tone of Donnie's teeth against his skin.
//
// The readers on the sheet e25 (B2338 (9)): his teeth read tan and dull, 0.55 to 0.62 of the skin, where F3's read
// 0.96 to 1.08. My own count on the stills of 42794970a (1080 px at 13.3 degrees, the laugh's peak of a62fce9cb):
// the upper teeth 0.63 of the chin's skin on film and 0.54 on rough.
//
// The lead's first suspect, from the light's 2:25 AM mail: the page lifts the skin's paint by the grade 1.92, 2.48,
// 2.28 (src/world/lights.ts, MEN_SKIN_GRADE.donnie), and the mouth box keeps that grade off what lies inside it, so
// the skin is lifted about twice and the teeth stand at their paint.
//
// What this row reads, and what it does not. It reads the paint as the page draws it before any lamp
// (pipeline/mouth/paint_tone.py: the head's picture x the point's colour x the grade through the page's own mask and
// box, written out from lights.ts at ed73ee2a4), as a picture holds it (sRGB, cut at 1), at the front of the upper
// row and on the chin's skin. It does NOT read the lamps: teeth stand back under the lip and get less light than the
// chin, so a paint ratio of 0.96 is needed for F3's 0.96 and is not enough for it. The lit number is read from stills.
// If the light's builder moves the mask or the box, paint_tone.py's copy of them moves with it or this row lies.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import * as lights from "../src/world/lights";

// The grade is the light's (MEN_SKIN_GRADE in src/world/lights.ts, on the faces' tip ed73ee2a4 and after it). A tree
// that does not hold it yet (this branch's own tree at 6c4492135: tsc stopped there on the import by name, TS2305)
// has nothing to read the paint with, and every case of this row fails there with these words. Nothing passes by it.
type SkinGradeSpec = { grade: readonly number[]; mouthBox: readonly number[] };
const MEN_SKIN_GRADE = (lights as unknown as { MEN_SKIN_GRADE?: Record<string, SkinGradeSpec> }).MEN_SKIN_GRADE;

type Tone = { points: number; paintLum: number; drawnLum: number; drawnPictureLum: number; gradeShare: number; insideTheBox: number; drawnBy?: string };
const read = (tier: "rough" | "film"): Record<string, Tone> => {
  const spec = MEN_SKIN_GRADE?.donnie;
  if (!spec) throw new Error("this tree's src/world/lights.ts holds no MEN_SKIN_GRADE.donnie: the paint cannot be read as the page draws it, and the row fails");
  const out = execFileSync("python3", ["pipeline/mouth/paint_tone.py", `public/assets/men/donnie-head.${tier}.glb`, ...spec.grade.map(String), ...spec.mouthBox.map(String)], { encoding: "utf8" });
  return JSON.parse(out) as Record<string, Tone>;
};

describe("Donnie's teeth against his skin, as the page draws their paint (B2348 (2), B2360 (4): each row apart)", () => {
  for (const tier of ["rough", "film"] as const) {
    for (const [row, key] of [["upper", "upperTeethFront"], ["lower", "lowerTeethFront"]] as const) {
      it(`${tier}: the front of his ${row} row reads no less than 0.96 of his chin's skin (F3's 0.96 to 1.08 by both readers)`, () => {
        const t = read(tier);
        const skin = t.chinSkin!;
        const teeth = t[key]!;
        const ratio = teeth.drawnPictureLum / skin.drawnPictureLum;
        console.log(`Donnie ${tier}: chin skin paint ${skin.paintLum} -> drawn ${skin.drawnLum} (grade's share ${skin.gradeShare}), picture lum ${skin.drawnPictureLum}; ${row} teeth front (drawn by ${teeth.drawnBy ?? "the head's draw"}) paint ${teeth.paintLum} -> drawn ${teeth.drawnLum} (grade's share ${teeth.gradeShare}, inside the box ${teeth.insideTheBox}), picture lum ${teeth.drawnPictureLum}; ${row} teeth over skin ${ratio.toFixed(3)} (bar 0.96)`);
        // the reading is of the places meant: skin on the chin that the grade reaches, teeth that are there
        expect(skin.points).toBeGreaterThan(8);
        expect(teeth.points).toBeGreaterThan(20);
        expect(skin.gradeShare).toBeGreaterThan(0.9);
        expect(ratio, `his ${row} teeth's paint reads ${ratio.toFixed(3)} of his chin's skin`).toBeGreaterThanOrEqual(0.96);
      });
    }
  }
});
