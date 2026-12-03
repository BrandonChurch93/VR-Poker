// THE LIVE LAYER READS ITS NUMBERS FROM THE CONFIG (src/faces/HANDOVER.md, step 7; Decision B76).
// The numbers that stood in `LIVE` in src/faces/live.ts until Dec 2, 2026 now stand in `faces.live`
// of config/showcase.json under the same names. What these tests hold:
//   1. The same seed and input give the same faces, tick for tick, byte for byte, as before the move.
//      The numbers of that day are written out below, so a later tuning of the config does not
//      break this test: it plays the old numbers and expects the old bytes.
//   2. Every one of the 37 moved numbers is read from the config: changing it changes a face.
//   3. A config that lacks one of them fails at the first face, with the key's name.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import type { ShowcaseConfig } from "../src/core/config";
import { LIVE_KEYS, MEN, faceAt, liveOf, shippedHeadUrl } from "../src/faces";
import type { Face } from "../src/faces";
import { SEAT, row, worldWith } from "./faces.helpers";

/** `faces.live` as it stood on Dec 2, 2026: the four numbers of the kit, then the 37 that came from `LIVE`, value for value. */
export const LIVE_OF_DEC_2 = {
  blinkEverySeconds: [2, 6],
  blinkSeconds: 0.15,
  eyeDartEverySeconds: [0.8, 3.0],
  breathsPerMinute: { Sal: 16, Vince: 12, Donnie: 15 },
  blinkCloseShare: 1 / 3,
  blinkShutTicks: 2,
  bigLookDegrees: 35,
  lookBlinkDelaySeconds: 0.05,
  eyeSeconds: 0.13,
  headDelaySeconds: 0.1,
  headSeconds: 0.5,
  shoulderDelaySeconds: 0.25,
  shoulderSeconds: 0.9,
  headShare: 0.6,
  eyeComfortDegrees: { yaw: 22, up: 14, down: 18 },
  headMaxDegrees: { yaw: 60, up: 20, down: 28 },
  shoulderFromDegrees: 30,
  shoulderShare: 0.35,
  shoulderMaxDegrees: 20,
  eyeUse: 0.9,
  dartDegrees: { yaw: 4, pitch: 2.5 },
  glanceHoldSeconds: [3.5, 7],
  glanceAwaySeconds: [0.4, 1],
  glanceDegrees: { yaw: 11, pitch: 5 },
  listenDelaySeconds: [0.4, 1.5],
  listenRiseSeconds: 0.3,
  listenHoldSeconds: 1.0,
  listenFallSeconds: 0.5,
  listenShakeDegrees: 4,
  laughBreath: 0.6,
  laughBreathSeconds: 4,
  lineEaseSeconds: 0.2,
  accentSettle: 0.15,
  listenMixes: [
    {},
    { mouthSmileLeft: 0.25, cheekSquintLeft: 0.15 },
    { browOuterUpLeft: 0.3, browOuterUpRight: 0.2, browInnerUp: 0.15 },
    { eyeSquintLeft: 0.3, eyeSquintRight: 0.3, mouthPressLeft: 0.15, mouthPressRight: 0.15 },
    { mouthFrownLeft: 0.15, mouthFrownRight: 0.15 },
  ],
  temperMix: { browDownLeft: 0.6, browDownRight: 0.6, eyeSquintLeft: 0.3, eyeSquintRight: 0.3, noseSneerLeft: 0.25, noseSneerRight: 0.25, mouthFrownLeft: 0.3, mouthFrownRight: 0.3, mouthPressLeft: 0.25, mouthPressRight: 0.25 },
  tellMixes: {
    sal_puffs_faster: { cheekSquintLeft: 0.15, cheekSquintRight: 0.15, eyeSquintLeft: 0.12, eyeSquintRight: 0.12 },
    vince_toothpick_stops: { mouthPressLeft: 0.25, mouthPressRight: 0.25, eyeSquintLeft: 0.15, eyeSquintRight: 0.15 },
    donnie_grins: { mouthSmileLeft: 0.35, mouthSmileRight: 0.35, cheekSquintLeft: 0.25, cheekSquintRight: 0.25 },
    donnie_goes_quiet: { mouthPressLeft: 0.3, mouthPressRight: 0.3, browInnerUp: 0.2 },
  },
  stillTells: ["vince_toothpick_stops", "donnie_goes_quiet"],
  puffMix: { mouthPucker: 0.5, cheekSquintLeft: 0.2, cheekSquintRight: 0.2 },
  smileMix: { mouthSmileLeft: 0.7, mouthSmileRight: 0.7, cheekSquintLeft: 0.4, cheekSquintRight: 0.4 },
  // Not one of the 37: M130 Call 218 added Sal's own smile mix. In the Dec 2 snapshot it equals
  // `smileMix` so the pre-move bytes below stay byte-for-byte identical.
  salSmileMix: { mouthSmileLeft: 0.7, mouthSmileRight: 0.7, cheekSquintLeft: 0.4, cheekSquintRight: 0.4 },
  browUpMix: { browInnerUp: 0.6, browOuterUpLeft: 0.6, browOuterUpRight: 0.6 },
  browDownMix: { browDownLeft: 0.7, browDownRight: 0.7 },
  // Not one of the 37: Decision B96's first value, added when the key came to main (join 27). It is read by
  // `bodyOf`, not by `faceAt`, so the bytes of the faces below are the same with it and without it.
  neckShare: 0.4,
};

/** The 37 names that left `LIVE`. The four before them were the config's already; `neckShare` (B96) and `salSmileMix` (M130 Call 218) came after them. */
const MOVED = Object.keys(LIVE_OF_DEC_2).slice(4).filter((name) => name !== "neckShare" && name !== "salSmileMix");

const withLive = (live: Record<string, unknown>): ShowcaseConfig => {
  const c = structuredClone(config) as ShowcaseConfig;
  (c.faces as { live: unknown }).live = structuredClone(live);
  return c;
};

/** A rest face of the test's own, so that a new rest face of a man's head does not move these bytes. */
const REST = { browDownLeft: 0.1, browDownRight: 0.1, mouthFrownLeft: 0.05, eyeSquintLeft: 0.05, sal_cigarClench: 1 };

/**
 * A broad run of the player: every part of the live layer has work in it.
 * Scene A: Sal says a row with a nod, a lift and a laugh beat; each man looks far to his side at the
 * player (a big look: a blink with it, the shoulders in it, a glance away later), has a temper, his
 * tell and body numbers; the two others listen. The row ends inside the run, so the face eases out.
 * Scene B: no tell (the eyes dart), a look up and past his other shoulder (the head and the shoulders
 * reach their most), a line cut off part way.
 */
const broad = (c: ShowcaseConfig, seeds: number[], ticks: number, modes: boolean[] = [true, false]): Face[] => {
  const out: Face[] = [];
  const talk = row({ id: "T.talk", frames: 260, closures: [[40, 5], [120, 4]], teeth: [[70, 3]], opens: [20, 95, 180], accents: [["nod", 30, 3, 5, 9], ["lift", 100, 2, 4, 8], ["beat", 150, 0.8, 2, 6], ["beat", 170, 1, 2, 6], ["brow", 60, 0.5, 3, 6]], looks: [[200, 215]], extra: { eyeSquintLeft: 60, eyeWideRight: (f) => (f > 195 && f < 220 ? 200 : 0) } });
  const tells: Record<string, string[]> = { Sal: ["sal_puffs_faster"], Vince: ["vince_toothpick_stops"], Donnie: ["donnie_grins", "donnie_goes_quiet"] };
  for (const seed of seeds) {
    for (const stepped of modes) {
      for (const man of MEN) {
        // Scene A.
        const a = worldWith(seed, man, man === "Sal" ? talk : null, 122);
        const m = a.men[man];
        m.lookAt = "You";
        m.lookFromPoint = [0, 1.2, 2];
        m.lookPoint = [2.4, 0.7, 1.0];
        m.lookSince = 90;
        m.temper = 2;
        m.tells = tells[man]!;
        a.talk.speaking = [{ lineId: talk.id, speaker: "Sal", what: "line", startTick: 122, endTick: 122 + talk.frames, cutTick: null, momentId: null }];
        for (let tick = 0; tick < ticks; tick++) {
          const body = { puff: tick % 240 < 60 ? 0.5 : 0, smile: 0.3, brow: tick % 300 < 150 ? -0.4 : 0.8 };
          out.push(faceAt({ man, world: a, tick, config: c, performance: man === "Sal" ? talk : null, lastPerformance: man === "Sal" ? talk : null, seat: SEAT, body, stepped, rest: REST }));
        }
        // Scene B.
        const b = worldWith(seed + 1, man, null);
        const n = b.men[man];
        n.lookAt = man === "Sal" ? "Vince" : "Sal";
        n.lookFromPoint = [0.3, 1.1, 2];
        n.lookPoint = [-2.0, 3.2, -0.6];
        n.lookSince = 45;
        // The line began at tick 60 and was cut at tick 150: the scene has cleared lineId and left the two ticks.
        n.lineId = null;
        n.lineSince = 60;
        n.lineUntil = 60 + talk.frames;
        b.talk.speaking = [{ lineId: "T.other", speaker: man === "Sal" ? "Donnie" : "Sal", what: "line", startTick: 30, endTick: 400, cutTick: null, momentId: null }];
        for (let tick = 140; tick < 140 + Math.floor(ticks / 2); tick++) {
          out.push(faceAt({ man, world: b, tick, config: c, performance: null, lastPerformance: talk, seat: { ...SEAT, eyeHalfM: 0.033 }, stepped, rest: REST }));
        }
      }
    }
  }
  return out;
};

const sha = (text: string) => createHash("sha256").update(text).digest("hex");

// The bytes of the broad run, read on the code as it stood BEFORE the move (main at fc1750a, which
// holds agent/faces 0d45d82; `LIVE` still in live.ts), Dec 2, 2026, 6:42 AM MT, with this same test
// file in a worktree of that commit. To take them again: FACES_LIVE_DUMP=<file> npx vitest run tests/faces.config.test.ts
const BEFORE = { faces: 32400, bytes: 61807703, sha256: "1543c946a9efbe2aaf15c9f9589cd440b6bc717a05543815bca5e0eebaf37d2b" };

describe("the live layer's numbers come from config.faces.live", () => {
  it("the same seed and input give the same faces as before the move, tick for tick, byte for byte", () => {
    const faces = broad(withLive(LIVE_OF_DEC_2), [1947, 20261202], 1800);
    const text = JSON.stringify(faces);
    if (process.env.FACES_LIVE_DUMP) {
      mkdirSync("out/work/faces", { recursive: true });
      writeFileSync(process.env.FACES_LIVE_DUMP, text);
      console.log(`FACES_LIVE_DUMP ${faces.length} faces, ${text.length} bytes, sha256 ${sha(text)}`);
    }
    expect({ faces: faces.length, bytes: text.length, sha256: sha(text) }).toEqual(BEFORE);
  });

  it("the config of today holds every one of the 37 names", () => {
    const live = config.faces.live as Record<string, unknown>;
    expect(MOVED.length).toBe(37);
    for (const name of MOVED) expect(live[name], name).toBeDefined();
  });

  it("every one of the 37 numbers is read from the config: changing it changes a face", () => {
    const base = sha(JSON.stringify(broad(withLive(LIVE_OF_DEC_2), [1947], 600, [false])));
    const deaf: string[] = [];
    const change = (v: unknown): unknown => {
      if (typeof v === "number") return v * 1.37 + 0.011;
      if (typeof v === "string") return `${v}_`;
      if (Array.isArray(v)) return v.map(change);
      if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, change(x)]));
      return v;
    };
    for (const name of MOVED) {
      const live: Record<string, unknown> = structuredClone(LIVE_OF_DEC_2);
      // Three need a change of their own kind to be seen: a whole number of ticks, a look that is no longer big, a blink in another place.
      live[name] = name === "blinkShutTicks" ? 4 : name === "bigLookDegrees" ? 170 : name === "lookBlinkDelaySeconds" ? 0.6 : change(live[name]);
      if (sha(JSON.stringify(broad(withLive(live), [1947], 600, [false]))) === base) deaf.push(name);
    }
    expect(deaf).toEqual([]);
  }, 60000);

  it("a config with one of them missing fails at once and names the key", () => {
    for (const name of ["eyeSeconds", "temperMix", "accentSettle"]) {
      const live: Record<string, unknown> = structuredClone(LIVE_OF_DEC_2);
      delete live[name];
      expect(() => broad(withLive(live), [1947], 200), name).toThrow(`faces.live.${name}`);
    }
  });
});

// faces.live.neckShare (Decision B96): how much of the head's turn the bone `neck` takes. `bodyOf` reads it.
describe("faces.live.neckShare", () => {
  it("is in the config of today, a number from 0 to 1, and is one of LIVE_KEYS", () => {
    const share = (config.faces.live as unknown as { neckShare?: number }).neckShare;
    expect(typeof share).toBe("number");
    expect(share).toBeGreaterThanOrEqual(0);
    expect(share).toBeLessThanOrEqual(1);
    expect(LIVE_KEYS).toContain("neckShare");
    expect(LIVE_KEYS.length).toBe(39);
    expect(liveOf(config).neckShare).toBe(share);
  });
  it("a config without it fails at the first face and names the key", () => {
    const live: Record<string, unknown> = structuredClone(LIVE_OF_DEC_2);
    delete live.neckShare;
    expect(() => broad(withLive(live), [1947], 200)).toThrow("faces.live.neckShare");
  });
  it("changes no face: it is the body's number (bodyOf reads it), not faceAt's", () => {
    const live: Record<string, unknown> = structuredClone(LIVE_OF_DEC_2);
    live.neckShare = 0.9;
    expect(sha(JSON.stringify(broad(withLive(live), [1947], 600, [false])))).toBe(sha(JSON.stringify(broad(withLive(LIVE_OF_DEC_2), [1947], 600, [false]))));
  });
});

// faces.live.salSmileMix (M130 Call 218): Sal's own smile mix, holding what his smile adds and what it takes off his rest.
describe("faces.live.salSmileMix", () => {
  it("is in the config of today, in LIVE_KEYS, and returned by liveOf", () => {
    const mix = (config.faces.live as unknown as { salSmileMix?: Record<string, number> }).salSmileMix;
    expect(mix).toBeDefined();
    expect(LIVE_KEYS).toContain("salSmileMix");
    expect(LIVE_KEYS.length).toBe(39);
    expect(liveOf(config).salSmileMix).toEqual(mix);
  });

  it("a config without it fails at the first face and names the key", () => {
    const live: Record<string, unknown> = structuredClone(LIVE_OF_DEC_2);
    delete live.salSmileMix;
    expect(() => broad(withLive(live), [1947], 200)).toThrow("faces.live.salSmileMix");
  });

  it("keeps Vince and Donnie identical at smile 0, 0.5, and 1, and Sal identical at smile 0", () => {
    const before = withLive({ ...structuredClone(config.faces.live as Record<string, unknown>), salSmileMix: structuredClone(liveOf(config).smileMix) });
    const after = config;
    const salRest = { sal_cigarClench: 1, mouthFrownLeft: 0.4, mouthFrownRight: 0.4, mouthShrugLower: 0.6 };

    for (const man of ["Vince", "Donnie"] as const) {
      const world = worldWith(1947, man, null);
      for (const smile of [0, 0.5, 1]) {
        const fBefore = faceAt({ man, world, tick: 120, config: before, performance: null, lastPerformance: null, seat: SEAT, body: { smile }, rest: REST });
        const fAfter = faceAt({ man, world, tick: 120, config: after, performance: null, lastPerformance: null, seat: SEAT, body: { smile }, rest: REST });
        expect(fAfter.shapes, `${man} smile=${smile}`).toEqual(fBefore.shapes);
      }
    }

    const salWorld = worldWith(1947, "Sal", null);
    const salBefore0 = faceAt({ man: "Sal", world: salWorld, tick: 120, config: before, performance: null, lastPerformance: null, seat: SEAT, body: { smile: 0 }, rest: salRest });
    const salAfter0 = faceAt({ man: "Sal", world: salWorld, tick: 120, config: after, performance: null, lastPerformance: null, seat: SEAT, body: { smile: 0 }, rest: salRest });
    expect(salAfter0.shapes).toEqual(salBefore0.shapes);

    const salAfter04 = faceAt({ man: "Sal", world: salWorld, tick: 120, config: after, performance: null, lastPerformance: null, seat: SEAT, body: { smile: 0.4 }, rest: salRest });
    expect(salAfter04.shapes.mouthSmileLeft).toBeCloseTo(0.4, 6);
    expect(salAfter04.shapes.mouthSmileRight).toBeCloseTo(0.4, 6);
    expect(salAfter04.shapes.mouthFrownLeft ?? 0).toBeCloseTo(0, 6);
    expect(salAfter04.shapes.mouthFrownRight ?? 0).toBeCloseTo(0, 6);
    expect(salAfter04.shapes.mouthShrugLower ?? 0).toBeCloseTo(0, 6);

    const salAfter1 = faceAt({ man: "Sal", world: salWorld, tick: 120, config: after, performance: null, lastPerformance: null, seat: SEAT, body: { smile: 1 }, rest: salRest });
    expect(salAfter1.shapes.mouthSmileLeft).toBeCloseTo(1.0, 6);
    expect(salAfter1.shapes.mouthSmileRight).toBeCloseTo(1.0, 6);
    expect(salAfter1.shapes.cheekSquintLeft).toBeCloseTo(0.25, 6);
    expect(salAfter1.shapes.cheekSquintRight).toBeCloseTo(0.25, 6);
    expect(salAfter1.shapes.eyeSquintLeft ?? 0).toBeCloseTo(0, 6);
    expect(salAfter1.shapes.eyeSquintRight ?? 0).toBeCloseTo(0, 6);
    expect(salAfter1.shapes.eyeWideLeft).toBeCloseTo(0.82, 6);
    expect(salAfter1.shapes.eyeWideRight).toBeCloseTo(0.82, 6);
    expect(salAfter1.shapes.browInnerUp).toBeCloseTo(0.85, 6);
    expect(salAfter1.shapes.browOuterUpLeft).toBeCloseTo(0.65, 6);
    expect(salAfter1.shapes.browOuterUpRight).toBeCloseTo(0.65, 6);
    expect(salAfter1.shapes.jawOpen).toBeCloseTo(0.43, 6);
    expect(salAfter1.shapes.mouthLowerDownLeft).toBeCloseTo(0.36, 6);
    expect(salAfter1.shapes.mouthLowerDownRight).toBeCloseTo(0.36, 6);
    expect(salAfter1.shapes.mouthFrownLeft ?? 0).toBeCloseTo(0, 6);
    expect(salAfter1.shapes.mouthFrownRight ?? 0).toBeCloseTo(0, 6);
    expect(salAfter1.shapes.mouthShrugLower ?? 0).toBeCloseTo(0, 6);
    expect(salAfter1.shapes.sal_cigarClench).toBeCloseTo(0.8, 6);

    // M135 Call 228: with temper step 4 on top of smile 1.0, eyeSquint cancels to 0 and eyeWide keeps eyes open.
    const temperWorld = worldWith(1947, "Sal", null);
    temperWorld.men.Sal.temper = 4;
    const salTemper = faceAt({ man: "Sal", world: temperWorld, tick: 120, config: after, performance: null, lastPerformance: null, seat: SEAT, body: { smile: 1 }, rest: salRest });
    expect(salTemper.shapes.eyeSquintLeft ?? 0).toBeCloseTo(0, 6);
    expect(salTemper.shapes.eyeSquintRight ?? 0).toBeCloseTo(0, 6);
    expect(salTemper.shapes.eyeWideLeft).toBeCloseTo(0.82, 6);
    expect(salTemper.shapes.eyeWideRight).toBeCloseTo(0.82, 6);
    expect(salTemper.shapes.mouthFrownLeft ?? 0).toBeCloseTo(0, 6);
    expect(salTemper.shapes.mouthFrownRight ?? 0).toBeCloseTo(0, 6);
  });
});

// Where a man's shipped head lives (kit/14, section 3; ruling B91, Dec 2, 2026, 6:50 AM MT).
describe("the place of a man's shipped head", () => {
  it("is <site>assets/men/<man>-head, the man in small letters, for the three men", () => {
    expect(MEN.map((man) => shippedHeadUrl("/site/", man))).toEqual(["/site/assets/men/sal-head", "/site/assets/men/vince-head", "/site/assets/men/donnie-head"]);
  });
  it("the kit names that folder for the men's heads", () => {
    expect(readFileSync("kit/14-FACES.md", "utf8")).toContain("Exported to `public/assets/men/` as binary glTF, one film head and one rough head per man");
  });
});
