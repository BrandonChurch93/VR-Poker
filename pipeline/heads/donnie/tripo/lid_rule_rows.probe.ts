// lid_rule_rows.probe.ts: the faces' owner's lid rows (tests/faces.lid-rule.test.ts of agent/b1670-lid-rule, 69fa41b0) read on Donnie's two
// tiers and PRINTED, since his look-down and laugh rows stand as expected fails and print no number. It is his reader and his faces, word for
// word (restFace, lookDownMaxFace, laughPeakFace; loadHeadPictureReader, deformMesh, measureBothEyes): nothing is measured another way.
// It is not a test of this branch and does not run here (src/faces/lids.ts is not on it): lid_rule_rows.sh copies it into a checkout that
// holds 69fa41b0's src/faces and tests, as tests/zz.lid-rule-rows.test.ts, runs it there on a pair laid in, and takes it out again.
// Each line: LIDROWS {tier, sha256 of the head file, rest/lookDown/laugh: {L, R} the opening over the built rest opening, eye: the eye
// shapes the face set at the look down}.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { faceAt } from "../src/faces/face";
import type { LaughSound } from "../src/faces/laugh-sound";
import { SEAT, worldWith } from "./faces.helpers";
import { deformMesh, loadHeadPictureReader } from "./faces.sheet-reader";

const man = "Donnie" as const;
const restFace = () => {
  const world = worldWith(1987, man, null, 100);
  const pt: [number, number, number] = [0, 1.2, 2.0];
  world.men[man].lookPoint = pt;
  world.men[man].lookFromPoint = pt;
  return faceAt({ man, tick: 124, world, config, seat: SEAT, stepped: false });
};
const lookDownMaxFace = () => {
  const world = worldWith(1987, man, null, 100);
  const pt: [number, number, number] = [0, -2.0, 0.2];
  world.men[man].lookPoint = pt;
  world.men[man].lookFromPoint = pt;
  return faceAt({ man, tick: 200, world, config, seat: SEAT, stepped: false });
};
const laughPeakFace = () => {
  const world = worldWith(1987, man, null, 100);
  const pt: [number, number, number] = [0, 1.2, 2.0];
  world.men[man].lookPoint = pt;
  world.men[man].lookFromPoint = pt;
  world.talk.speaking.push({ speaker: man, lineId: "F1.03", startTick: 100, endTick: 220, cutTick: null, what: "sound", momentId: null });
  const peakSound: LaughSound = { seconds: 4.0, bursts: [[0.2, 1.5]], level30: new Array(120).fill(-8) };
  return faceAt({ man, tick: 124, world, config, seat: SEAT, stepped: false, laughSound: peakSound });
};

describe("Donnie's lid rows as the faces' owner's reader reads them, printed", () => {
  for (const tier of ["film", "rough"]) {
    it(`${tier}: rest, look down, laugh's peak`, () => {
      const path = resolve(`public/assets/men/donnie-head.${tier}.glb`);
      const r = loadHeadPictureReader(path);
      const out: Record<string, unknown> = { tier, sha256: createHash("sha256").update(readFileSync(path)).digest("hex") };
      for (const [name, f] of [["rest", restFace()], ["lookDown", lookDownMaxFace()], ["laugh", laughPeakFace()]] as const) {
        const m = r.measureBothEyes(deformMesh(r.head, f.shapes));
        out[name] = { L: Number(m.L.ratio.toFixed(3)), R: Number(m.R.ratio.toFixed(3)) };
        if (name === "lookDown") out.eye = Object.fromEntries(Object.entries(f.shapes).filter(([k, v]) => k.startsWith("eye") && v));
      }
      console.log(`LIDROWS ${JSON.stringify(out)}`);
      expect(out.tier).toBe(tier);
    });
  }
});
