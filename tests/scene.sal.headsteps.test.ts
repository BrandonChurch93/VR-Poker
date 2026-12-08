// src/scenes/sal/built/headsteps.json IS WHAT `npm run sal:headsteps` MAKES (B2923 (3)).
//
// world.men.Sal.headDrawn is summed from this file on a machine that holds no built file
// (src/scenes/sal/built/headdrawn.ts). A body's file that changes without the tool being run again leaves the
// slice summing the old body: this row is red until `npm run sal:headsteps` is run and its file committed.
// Both tiers: the rough body's bones stand where the film's do, so one file serves both.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  HEAD_STEPS_FILE,
  headStepsOnDisk,
  headStepsText,
} from "../src/scenes/sal/built/headsteps.tool";
import { builtOnDisk } from "../src/scenes/sal/built/testing";

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "scene.sal.headsteps: the made file is the tool's, on both tiers",
  () => {
    for (const tier of ["film", "rough"] as const) {
      it(`${tier}: headsteps.json is byte for byte what the tool makes from the files on this machine`, async () => {
        const made = headStepsText(await headStepsOnDisk(tier));
        const held = readFileSync(HEAD_STEPS_FILE, "utf8");
        expect(
          made === held,
          `headsteps.json is not what the tool makes from the ${tier} files (${made.length} bytes made, ${held.length} held): run \`npm run sal:headsteps\``,
        ).toBe(true);
      });
    }
  },
);
