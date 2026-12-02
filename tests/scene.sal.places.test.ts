// THE BUILT SAL'S PINNED POINTS (src/scenes/sal/built/places.json, made by `npm run sal:places`; the lead, B205).
// Held here: the file is whole and readable with no built file on the machine; and, where the built files are
// on this machine, every number of it is the tool's own to 1 mm. With no built files the second part is
// SKIPPED and says so. A skip is not a pass: build the body and the head first, or name their folders with
// FACES_BODY_DIR and FACES_HEAD_DIR.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { placesOnDisk, type Places } from "../src/scenes/sal/built/places.tool";
import { builtOnDisk } from "../src/scenes/sal/built/testing";

const FILE = "src/scenes/sal/built/places.json";
const held = JSON.parse(readFileSync(FILE, "utf8")) as Places;
const MM = 0.001;
const points = (p: Places): Record<string, readonly number[]> => ({
  eyes: p.eyes,
  mouth: p.mouth,
  "head.centre": p.head.centre,
  "head.radiusM": [p.head.radiusM],
  "head.top": p.head.top,
  // a share of his standing height (1.494 m): held to a thousandth, which is 1.5 mm
  headTop: [p.headTop],
  "grip.L": p.grip.L,
  "grip.R": p.grip.R,
  cigarTip: p.cigarTip ?? [],
  mount: p.mount,
});

describe("the built Sal's pinned points", () => {
  it("places.json holds every point as three numbers of the room, the radius as one, and says what pose and which files they are from", () => {
    for (const [name, v] of Object.entries(points(held))) {
      expect(v.length, name).toBe(name === "head.radiusM" || name === "headTop" ? 1 : 3);
      for (const n of v) expect(Number.isFinite(n), name).toBe(true);
    }
    expect(held.pose).toContain("sal.action.idle-at-the-table.1");
    expect(held.from.body).toMatch(/^[0-9a-f]{64}$/);
    expect(held.from.head).toMatch(/^[0-9a-f]{64}$/);
    // plain sense of a seated man: eyes over mouth over hands, the mouth and the eyes inside the head's radius
    expect(held.eyes[1]).toBeGreaterThan(held.mouth[1]);
    expect(held.mouth[1]).toBeGreaterThan(Math.max(held.grip.L[1], held.grip.R[1]));
    for (const p of [held.eyes, held.mouth]) expect(Math.hypot(p[0] - held.head.centre[0], p[1] - held.head.centre[1], p[2] - held.head.centre[2])).toBeLessThan(held.head.radiusM);
  });

  it.skipIf(!builtOnDisk("film"))("SKIPPED with no built files of Sal on this machine. With them: every number of places.json is the tool's own to 1 mm", async () => {
    const now = await placesOnDisk();
    const was = points(held);
    let most = 0;
    for (const [name, v] of Object.entries(points(now))) {
      expect(was[name]!.length, name).toBe(v.length);
      v.forEach((n, i) => {
        most = Math.max(most, Math.abs(n - was[name]![i]!));
        expect(Math.abs(n - was[name]![i]!), `${name}[${i}] of ${FILE} is ${was[name]![i]}, the files give ${n}: run npm run sal:places`).toBeLessThanOrEqual(MM);
      });
    }
    const same = now.from.body === held.from.body && now.from.head === held.from.head;
    console.log(`MEASURED places.json against the files on this machine: the most any number differs is ${(most * 1000).toFixed(3)} mm; ${same ? "the same two files as it was made from" : "NOT the two files it was made from (the numbers hold to 1 mm all the same)"}. eyes ${now.eyes.join(", ")}; mouth ${now.mouth.join(", ")}; head centre ${now.head.centre.join(", ")} radius ${now.head.radiusM}; grip L ${now.grip.L.join(", ")} R ${now.grip.R.join(", ")}`);
  });
});
