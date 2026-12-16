// EVERY STAND-IN FLAG OF THE HANDS IS A PLAIN ID (the lead's B8041, 1 and B8044, Dec 15, 2026: "src/hands/grips.ts:419
// makes a stand-in call whose id is chosen at run time, and the gates' tool can no longer read it. Write it as two
// plain calls, each with its id as one plain string, red first by a test").
// tools/parts.mjs reads a flag only where the id is written out as one plain string right after `standIn(`; a call
// whose id is reckoned when the game runs is a flag no tool counts. This reads the hands' own source as text.
// RED FIRST: on the top 3249b48c this file's first test names src/hands/grips.ts:419.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/** The stand-in calls of one file whose id is not one plain string: "line: text". */
export const unreadable = (text: string): string[] =>
  text
    .split("\n")
    .map((line, i) => ({ line, n: i + 1 }))
    .filter(
      ({ line }) =>
        /\bstandIn\(/.test(line) && !/^\s*(\/\/|\*|\/\*)/.test(line),
    )
    .filter(({ line }) =>
      [...line.matchAll(/\bstandIn\(([^)]*)\)/g)].some(
        (m) => !/^\s*(["'])[a-z0-9.\-_]+\1\s*$/i.test(m[1]!),
      ),
    )
    .map(({ line, n }) => `${n}: ${line.trim()}`);

const filesUnder = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? filesUnder(join(dir, e.name))
      : /\.ts$/.test(e.name)
        ? [join(dir, e.name)]
        : [],
  );

describe("the hands' stand-in flags are plain ids a tool can read", () => {
  it("no call of standIn under src/hands has an id that is not one plain string", () => {
    const found = filesUnder("src/hands").flatMap((file) =>
      unreadable(readFileSync(file, "utf8")).map((at) => `${file}:${at}`),
    );
    expect(found).toEqual([]);
  });
  // (Dec 15, 2026: the fist's flag went with its stand-in, a ball at the palm; it holds a thing by its own outline
  // now, and tests/hands.fist-outline.test.ts holds that no call flags it. The pinch's flag went the same day with
  // its stand-in, a ball at the pinch point: tests/hands.pinch-outline.test.ts holds what it does now. This test
  // asked for the pinch's call until then; it was changed because the call is gone, not to pass.)
  it("neither the generic pinch nor the fist, which are no stand-ins, is flagged by any call", () => {
    const text = readFileSync("src/hands/grips.ts", "utf8");
    expect(text).not.toMatch(/standIn\("hands\.grip\.pinch"\)/);
    expect(text).not.toMatch(/standIn\("hands\.grip\.fist"\)/);
  });
  it("the reader itself: the call as it stood on 3249b48c is caught, a plain one is not", () => {
    expect(
      unreadable(
        '  standIn(name === "pinch" ? "hands.grip.pinch" : "hands.grip.fist");',
      ),
    ).toHaveLength(1);
    expect(
      unreadable('  if (name === "pinch") standIn("hands.grip.pinch");'),
    ).toEqual([]);
    expect(
      unreadable("  // standIn(anything) in a comment is no call"),
    ).toEqual([]);
  });
});
