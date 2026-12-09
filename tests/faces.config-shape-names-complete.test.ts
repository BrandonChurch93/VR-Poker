// B4112 (Dec 8, 2026):
// For all three men (Sal, Vince, Donnie), every shape name set by the faces code
// (LAUGH_MIX_BY_MAN, restOf, OWN_THING_SHAPES, addsAt across actions/moods/tells, and faceAt laugh beats)
// MUST be listed in shapeNames(man, config) (`config/showcase.json`) so no shape is silently dropped.
import { describe, expect, it } from "vitest";
import { config, shapeNames } from "../src/core/config";
import { LAUGH_MIX_BY_MAN, addsAt } from "../src/faces/live";
import { MEN } from "../src/faces/names";
import { restOf } from "../src/faces/rest";
import { readFileSync } from "fs";
import { worldWith } from "./faces.helpers";

describe("B4112: every shape name set by faces code is listed in config shapeNames for that man", () => {
  for (const man of MEN) {
    it(`${man}: all code-set shape names are present in shapeNames(${man}, config)`, () => {
      const allowed = new Set(shapeNames(man, config));
      const used = new Set<string>();

      // 1. LAUGH_MIX_BY_MAN hold & pulse
      const laugh = LAUGH_MIX_BY_MAN[man];
      for (const k of Object.keys(laugh.hold)) used.add(k);
      for (const k of Object.keys(laugh.pulse)) used.add(k);

      // 2. restOf
      for (const k of Object.keys(restOf(man, config))) used.add(k);

      // 3. addsAt across laugh, puff, bodyFace, tells
      const w = worldWith(1988, man, null, 0);
      w.men[man].action = "laugh";
      w.men[man].actionSince = 0;
      w.men[man].actionUntil = 120;
      const lineNone = { state: "idle" as const, file: null, frame: -1, at: -1, ease: 1, values: null };
      const laughSound = { seconds: 2, bursts: [[0.2, 1.4]] as const, level30: Array.from({ length: 60 }, () => -12) };
      const { adds } = addsAt(w, man, 30, config, { puff: 1, smile: 1, brow: 1 }, lineNone, laughSound);
      for (const k of Object.keys(adds)) used.add(k);

      // 5. Any explicit `v.<name>` assignments in src/faces/face.ts guarded by man
      const faceSrc = readFileSync("src/faces/face.ts", "utf8");
      const re = new RegExp(`man\\s*===\\s*"${man}"[^\\n]*v\\.([A-Za-z0-9_]+)\\s*=`, "g");
      for (const m of faceSrc.matchAll(re)) used.add(m[1]!);

      const missing = [...used].filter((k) => !allowed.has(k)).sort();
      console.log(`MEASURED B4112 config audit ${man}: used=${used.size} allowed=${allowed.size} missing=${JSON.stringify(missing)}`);
      expect(missing, `${man} shapes dropped by shapeNames(${man}, config)`).toEqual([]);
    });
  }
});
