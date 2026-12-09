// src/scenes/sal/built/headsteps.json IS WHAT `npm run sal:headsteps` MAKES (B2923 (3)).
//
// world.men.Sal.headDrawn is summed from this file on a machine that holds no built file
// (src/scenes/sal/built/headdrawn.ts). A body's file that changes without the tool being run again leaves the
// slice summing the old body: this row is red until `npm run sal:headsteps` is run and its file committed.
// Both tiers: the rough body's bones stand where the film's do, so one file serves both.
//
// THE RED NAMES ITS CAUSE AND ITS CURE (the lead's B3291 (3)). Since 94ecea4e the file also holds, of every line
// of Sal's in public/faces, its frames and its nods, lifts and beats (`lines`): a line's file made again makes
// this row red in the hands of whoever made it. The message says which parts of the file are no longer what the
// tool makes, the lines by their ids, and the command that makes the file again.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  HEAD_STEPS_FILE,
  headStepsOnDisk,
  headStepsText,
} from "../src/scenes/sal/built/headsteps.tool";
import { builtOnDisk } from "../src/scenes/sal/built/testing";

/** Which parts of the file differ, and under `lines` which lines of public/faces: the cause, for the red's message. */
const differs = (made: string, held: string): string => {
  let a: Record<string, unknown>;
  let b: Record<string, unknown>;
  try {
    a = JSON.parse(made) as Record<string, unknown>;
    b = JSON.parse(held) as Record<string, unknown>;
  } catch {
    return "THE CAUSE: the held file is not JSON.";
  }
  const same = (x: unknown, y: unknown): boolean =>
    JSON.stringify(x) === JSON.stringify(y);
  const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(
    (k) => !same(a[k], b[k]),
  );
  if (keys.length === 0)
    return "THE CAUSE: the same numbers, written another way (the file was edited by hand or by a formatter).";
  const la = (a.lines ?? {}) as Record<string, unknown>;
  const lb = (b.lines ?? {}) as Record<string, unknown>;
  const ids = [...new Set([...Object.keys(la), ...Object.keys(lb)])]
    .filter((id) => !same(la[id], lb[id]))
    .sort();
  const lines =
    ids.length > 0
      ? ` Under "lines", the lines of Sal's in public/faces that are not as held (a line's file made again, added or taken away) number ${ids.length}: ${ids.slice(0, 12).join(", ")}${ids.length > 12 ? ", ..." : ""}.`
      : "";
  const body = keys.filter((k) => k !== "lines" && k !== "linesHz");
  return `THE CAUSE: the parts that differ are ${keys.map((k) => `"${k}"`).join(", ")}.${lines}${body.length > 0 ? " The other parts are made from his built files (public/assets/men) and his performances: one of those changed." : ""}`;
};

describe.skipIf(!builtOnDisk("rough") || !builtOnDisk("film"))(
  "scene.sal.headsteps: the made file is the tool's, on both tiers",
  () => {
    for (const tier of ["film", "rough"] as const) {
      it(`${tier}: headsteps.json is byte for byte what the tool makes from the files on this machine`, async () => {
        const made = headStepsText(await headStepsOnDisk(tier));
        const held = readFileSync(HEAD_STEPS_FILE, "utf8");
        expect(
          made === held,
          `headsteps.json is not what the tool makes from the ${tier} files on this machine (${made.length} bytes made, ${held.length} held). ${differs(made, held)} THE CURE: run \`npm run sal:headsteps\` and commit src/scenes/sal/built/headsteps.json with the change that caused it`,
        ).toBe(true);
      });
    }
  },
);
