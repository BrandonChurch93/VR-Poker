// A LEAN IS DRAWN AS IT IS NAMED (the lead's rulings B607 (2), B611 and B614, Dec 5, 2026): "A named action is
// drawn as it is named: lean in goes forward, lean back goes back, on Vince and on Donnie." Until then both
// men's builders (pipeline/blender/<man>/actions.py) turned the spine the other way than the pose's `lean`
// says: a positive lean was drawn leaning back.
// B611: "The rest pose is drawn exactly as it is drawn today." B614 (1): "What is kept is the travel from the
// rest, not the angle from upright ... Every other pose is drawn at the rest as drawn plus (the pose's number
// less home's number), positive toward the table." B614 (2): the test "pins, for every pose of both men: drawn
// lean less the rest's drawn lean equals the pose's number less home's within 0.01 degree, positive toward the
// table".
// So: the builders' sign is mended, and the numbers in the two pose files were rewritten once as the angle
// each pose is DRAWN at (their `leanNote`). This test reads the built body files
// (src/scenes/men/headtravel.tool.ts) and holds:
//   - every pose of both men is drawn at its number, and so travels from the rest by its number less home's;
//   - the performances drawn for "lean in" carry the head toward the table, those for "lean back" away;
//   - the rest of both files, on both tiers, stands joint for joint where it stood in the files of commit
//     eee9d538 outside the arms and the holds, whose rest the lead's B1027 (3) moved off the piles
//     (tests/men.lean.rest.json, written from those files by
//     `npx tsx src/scenes/men/headtravel.tool.ts --rest tests/men.lean.rest.json`).
// It reads no clock.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { bodyFile } from "../src/scenes/men/clipsteps.tool";
import { drawnLeans, headTravel, LEAN_MEN, restApart, restOf, type LeanMan, type ManTravel, type PoseLean, type RestJoint } from "../src/scenes/men/headtravel.tool";
import * as donnie from "../src/scenes/donnie/built/played";
import * as vince from "../src/scenes/vince/built/played";

const PLAYED = { vince, donnie } as const;
const REST_FILE = join(dirname(fileURLToPath(import.meta.url)), "men.lean.rest.json");
/** The joints the hands of the rest carry (B1027 (3)): the arms from the shoulder down, the fingers and the two holds. */
const ARM_JOINT = /^(shoulder|upper_arm|forearm|hand|thumb|index|middle|ring|little|pinky)(_\d)?_[LR]$|_hold_[LR]$/;
/** B614 (2): a pose's drawn travel from the rest is its number less home's within this, degrees. */
const POSE_WITHIN_DEG = 0.01;
/** The rest is the same when no joint stands further than this from where it stood in the files of eee9d538: mm, degrees. */
const REST_SAME_MM = 0.01;
const REST_SAME_DEG = 0.001;
/** A lean in or a lean back moves the head this far at the least, mm. */
const NAMED_LEAST_MM = 20;
const filesHere = LEAN_MEN.every((m) => existsSync(bodyFile(m, "rough")));

// The same readings of the body files of commit eee9d538, before the mend (MEASURED, rough tier). They fail
// the bars below: this is the test shown failing once (its whole output on those files is kept in
// pipeline/look/bench/men_pace/proofs/b607_lean/failing_once.txt).
// `wrongWay`: of the poses that travel from the rest at all, how many were drawn travelling the other way.
const BEFORE_THE_MEND: Record<LeanMan, { "lean in": number; "lean back": number; wrongWay: number; poses: number }> = {
  vince: { "lean in": -103.2, "lean back": 159.6, wrongWay: 23, poses: 23 },
  donnie: { "lean in": -56.6, "lean back": 112.5, wrongWay: 26, poses: 26 },
};

describe.skipIf(!filesHere)("a lean is drawn as it is named (B607 (2), B611, B614)", () => {
  const read = {} as Record<LeanMan, ManTravel>;
  const leans = {} as Record<LeanMan, PoseLean[]>;
  beforeAll(async () => {
    for (const man of LEAN_MEN) {
      read[man] = await headTravel(man);
      leans[man] = await drawnLeans(man);
    }
  });
  const clipsFor = (man: LeanMan, action: string): string[] => {
    const prefix = PLAYED[man].PART_OF[action];
    return Object.keys(read[man].clips).filter((n) => prefix !== undefined && n.startsWith(`${prefix}.`));
  };
  /** The poses whose drawn travel from the rest is not their number less home's, and the count that travel the other way. */
  const offOf = (list: PoseLean[]): { held: number; off: string[]; wrongWay: number; moving: number } => {
    const home = list.find((l) => l.pose === "home")!;
    const off: string[] = [];
    let held = 0, wrongWay = 0, moving = 0;
    for (const l of list) {
      if (l.drawnDeg === null) continue;
      held++;
      const drawn = l.drawnDeg - home.drawnDeg!;
      const named = l.numberDeg - home.numberDeg;
      if (Math.abs(named) > POSE_WITHIN_DEG) {
        moving++;
        if (drawn * named < 0) wrongWay++;
      }
      if (Math.abs(drawn - named) > POSE_WITHIN_DEG) off.push(`${l.pose} (${l.clip} step ${l.step}): number ${named.toFixed(3)} deg from home's, drawn ${drawn.toFixed(3)} deg from the rest`);
    }
    return { held, off, wrongWay, moving };
  };

  it("toward the table is the man's own +z: his hand in a bet is further that way than at home", () => {
    for (const man of LEAN_MEN) expect(read[man].betHandMm, `${man}: the hold in push-a-bet.1 less home`).toBeGreaterThan(50);
  });

  it("every pose of both men is drawn at its number: its travel from the rest is its number less home's within 0.01 degree (B614 (2))", () => {
    for (const man of LEAN_MEN) {
      const list = leans[man];
      const home = list.find((l) => l.pose === "home")!;
      const { held, off, wrongWay, moving } = offOf(list);
      const none = list.filter((l) => l.drawnDeg === null).map((l) => l.pose);
      const was = BEFORE_THE_MEND[man];
      console.log(
        `Lean, MEASURED (${man}, rough): ${held} of ${list.length} poses are held by a performance${none.length ? ` (in none: ${none.join(", ")})` : ""}; the rest is drawn at ${home.drawnDeg} deg (number ${home.numberDeg}); ` +
          `drawn travel from the rest unlike the number's by more than ${POSE_WITHIN_DEG} deg: ${off.length}; drawn the other way: ${wrongWay} of ${moving} that travel (before the mend ${was.wrongWay} of ${was.poses}).`,
      );
      expect(held).toBeGreaterThan(20);
      expect(off).toEqual([]);
      // The numbers are the angles drawn (the pose file's leanNote), not only their differences.
      for (const l of list) if (l.drawnDeg !== null) expect(Math.abs(l.drawnDeg - l.numberDeg), `${man} ${l.pose}: number ${l.numberDeg}, drawn ${l.drawnDeg}`).toBeLessThanOrEqual(POSE_WITHIN_DEG);
      // Shown failing once: before the mend poses travelled the other way.
      expect(was.wrongWay).toBeGreaterThan(0);
    }
  });

  it("lean in goes forward and lean back goes back, on both men; before the mend both went the other way", () => {
    for (const man of LEAN_MEN) {
      const ins = clipsFor(man, "lean in");
      const backs = clipsFor(man, "lean back");
      expect(ins.length).toBeGreaterThan(0);
      expect(backs.length).toBeGreaterThan(0);
      for (const name of ins) expect(read[man].clips[name]!.extremeMm, `${name}`).toBeGreaterThanOrEqual(NAMED_LEAST_MM);
      for (const name of backs) expect(read[man].clips[name]!.extremeMm, `${name}`).toBeLessThanOrEqual(-NAMED_LEAST_MM);
      const was = BEFORE_THE_MEND[man];
      console.log(
        `Lean, MEASURED (${man}, rough): the head's farthest travel toward the table, mm from the rest: lean in ${ins.map((n) => read[man].clips[n]!.extremeMm).join(", ")} (before the mend ${was["lean in"]}); ` +
          `lean back ${backs.map((n) => read[man].clips[n]!.extremeMm).join(", ")} (before the mend ${was["lean back"]}).`,
      );
      // Shown failing once: the files as they were fail both bars.
      expect(was["lean in"]).toBeLessThan(NAMED_LEAST_MM);
      expect(was["lean back"]).toBeGreaterThan(-NAMED_LEAST_MM);
    }
  });

  it("the film body file is posed the same: every pose's lean within 0.01 degree and every performance's farthest travel within 1 mm of the rough file's", async () => {
    for (const man of LEAN_MEN) {
      if (!existsSync(bodyFile(man, "film"))) continue;
      const film = await headTravel(man, bodyFile(man, "film"));
      for (const [name, clip] of Object.entries(read[man].clips)) expect(Math.abs(film.clips[name]!.extremeMm - clip.extremeMm), name).toBeLessThanOrEqual(1);
      const filmLeans = await drawnLeans(man, bodyFile(man, "film"));
      for (const l of leans[man]) {
        const f = filmLeans.find((x) => x.pose === l.pose)!;
        if (l.drawnDeg !== null) expect(Math.abs((f.drawnDeg ?? Number.NaN) - l.drawnDeg), `${man} ${l.pose}`).toBeLessThanOrEqual(POSE_WITHIN_DEG);
      }
    }
  });

  it("the rest is drawn as it was before the mend outside the arms: no joint of either body file but the arms' and the holds', on either tier, stands elsewhere (B611, B1027 (3))", async () => {
    const was = (JSON.parse(readFileSync(REST_FILE, "utf8")) as { men: Record<LeanMan, Record<"rough" | "film", Record<string, RestJoint>>> }).men;
    for (const man of LEAN_MEN) {
      for (const tier of ["rough", "film"] as const) {
        if (!existsSync(bodyFile(man, tier))) continue;
        const now = await restOf(man, bodyFile(man, tier));
        // The lead's B1027 (3) moved the hands of the rest off the piles ("The home poses in actions.json ...
        // both bodies rebuilt, every clip leaving from the new rest"): the arms' joints and the two holds stand
        // elsewhere than in the file of eee9d538, and tests/men.resthands.test.ts holds where they may not be.
        // Every other joint is held where it stood.
        const body = Object.fromEntries(Object.entries(was[man][tier]).filter(([name]) => !ARM_JOINT.test(name)));
        const arms = Object.fromEntries(Object.entries(was[man][tier]).filter(([name]) => ARM_JOINT.test(name)));
        const apart = restApart(body, Object.fromEntries(Object.entries(now).filter(([name]) => !ARM_JOINT.test(name))));
        const armsApart = restApart(arms, Object.fromEntries(Object.entries(now).filter(([name]) => ARM_JOINT.test(name))));
        console.log(`Rest, MEASURED (${man}, ${tier}): ${apart.joints} joints outside the arms against the file of eee9d538; furthest apart ${apart.mm.toFixed(4)} mm (${apart.mmAt || "none"}) and ${apart.deg.toFixed(4)} deg (${apart.degAt || "none"}); joints in one and not the other: ${apart.missing.length}. The arms' and holds' ${armsApart.joints} joints (B1027 (3)): furthest apart ${armsApart.mm.toFixed(1)} mm (${armsApart.mmAt}), ${armsApart.deg.toFixed(1)} deg (${armsApart.degAt})`);
        expect(apart.joints).toBeGreaterThanOrEqual(12);
        expect(apart.joints + armsApart.joints).toBeGreaterThan(20);
        expect(apart.missing).toEqual([]);
        expect(armsApart.missing).toEqual([]);
        expect(apart.mm, `${man} ${tier}: ${apart.mmAt}`).toBeLessThanOrEqual(REST_SAME_MM);
        expect(apart.deg, `${man} ${tier}: ${apart.degAt}`).toBeLessThanOrEqual(REST_SAME_DEG);
      }
      // The same reading does tell two poses apart: the lean in's farthest step is not the rest.
      const name = clipsFor(man, "lean in")[0]!;
      const leaned = restApart(was[man].rough, await restOf(man, bodyFile(man, "rough"), name, read[man].clips[name]!.extremeStep));
      expect(leaned.mm, `${man}: ${name} against the rest`).toBeGreaterThan(10);
    }
  });
});
