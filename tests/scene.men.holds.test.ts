// VINCE'S AND DONNIE'S GLASS HOLDS (the lead's rulings B510 and B621, Dec 5, 2026): one glass at each place,
// the table's, carried in the man's right hand through a sip by the steps of his built/glass.json.
//   1. Each man's glass.json is what `npm run men:holds` gives from his body files in public/assets/men/ now
//      (the rows, the hand, the files' sha256), and src/scenes/men/holds.measured.json is what it measures on
//      them: a rebuilt body file fails here until the tool is run again, and the measures then move with it.
//   2. The rows are read as Sal's are: carried while grab < step < back of a sip that plays.
// The table's drawing of the carried glass is held by tests/table.carryglass.test.ts.
// No browser: the body files are read from this machine's disk, nothing is rendered.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type ManState } from "../src/core/world";
import { performanceAt as donniePerformanceAt } from "../src/scenes/donnie/built/played";
import { FAN_FLIP_TICKS_MOST, fanDownAt, fanFlipTicksAt, glassRowOf, holdsGlassAt, mayCarryGlass, sipHomeTicks } from "../src/scenes/men/holds";
import { performanceAt as vincePerformanceAt } from "../src/scenes/vince/built/played";
import { glassFileOf, HELD_MEN, holdFileOf, joinHeld, LIPS_FILE, MEASURED_FILE, measureLips, measureMan, triangleDeepest, type FileSet } from "../src/scenes/men/holds.tool";

const SETS: readonly FileSet[] = ["rough", "film"];

describe("each man's glass.json and the measures stand on his body files as they are", () => {
  for (const who of HELD_MEN) {
    it(`${who}: glass.json is what his two body files give (rows, hand, sha256)`, async () => {
      const made = await holdFileOf(who);
      const onDisk = JSON.parse(readFileSync(glassFileOf(who), "utf8"));
      expect(onDisk).toEqual(made.file);
      expect(onDisk.hand).toBe("R");
      for (const [name, row] of Object.entries(made.file.performances)) {
        expect(row.grab, `${name} grab`).toBeGreaterThan(0);
        expect(row.back, `${name} back`).toBeGreaterThan(row.grab + 1);
        expect(row.back, `${name} back`).toBeLessThan(row.steps);
        // The hold is in its pose of `grab` again at `back`: the glass comes back to its rest.
        expect(made.backFromGrab[name]!.mm, `${name}: hold at back from its pose at grab, mm`).toBeLessThan(0.05);
        expect(made.backFromGrab[name]!.deg, `${name}: hold at back from its pose at grab, degrees`).toBeLessThan(0.1);
      }
    }, 120000);

    it(`${who}: holds.measured.json is what is measured on his files now`, async () => {
      const onDisk = JSON.parse(readFileSync(MEASURED_FILE, "utf8"));
      const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances;
      for (const set of SETS) {
        const now = await measureMan(who, set, rows);
        expect(onDisk[who][set], `${who} ${set}`).toEqual(JSON.parse(JSON.stringify(now)));
        for (const [name, m] of Object.entries(now)) {
          console.log(
            `MEASURED ${who} ${set} ${name}: grab ${m.grab}, back ${m.back} of ${m.steps}; hold to the glass's axis at grab ${m.holdToGlassAxisAtGrabMm} mm; pads at grab ${JSON.stringify(m.padsAtGrabMm)}; nearest pad over ${m.heldSteps} held steps ${m.nearestPadLeastMm} to ${m.nearestPadMostMm} mm, hand's deepest ${m.handDeepestMm} mm, in the bar at ${m.heldStepsInBar}; rim to lips ${m.rimToLipsLeastMm} mm at step ${m.rimToLipsStep}, tilt there ${m.tiltAtLipsDeg} deg, most ${m.tiltMostDeg}; carried from rest at grab ${m.carriedFromRestAtGrabMm} mm, at back ${m.carriedFromRestAtBackMm} mm`,
          );
        }
      }
    }, 120000);

    // The lead's B1257 (2) and B1266: where each sip's lips' step is aimed, against the lips of the BUILT head,
    // in the man's build frame. The file is what the tool reads from the head and body files now; a new head
    // or a new pose fails here until `npm run men:holds` is run again, and the rows then move with it.
    it(`${who}: lips.measured.json is what is read from his head and body files now`, async () => {
      const onDisk = JSON.parse(readFileSync(LIPS_FILE, "utf8"));
      const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances;
      for (const set of SETS) {
        const now = await measureLips(who, set, rows);
        expect(onDisk[who][set], `${who} ${set}`).toEqual(JSON.parse(JSON.stringify(now)));
        expect(now.head, `${who} ${set}: the head's sha256`).toBe(JSON.parse(readFileSync(MEASURED_FILE, "utf8")).files[`${who.toLowerCase()}-head.${set}.glb`]);
        for (const [name, a] of Object.entries(now.sips)) {
          // `moveM` is the lips' point less the rim's lowest point: its length is the distance printed (each number rounded to 0.1 mm).
          for (const k of [0, 1, 2]) expect(a.moveM[k], `${name} moveM[${k}]`).toBeCloseTo(a.lipsM[k]! - a.rimLowestM[k]!, 4);
          expect(Math.abs(Math.hypot(...a.moveM) * 1000 - a.rimLowestToLipsMm), `${name}: the move's length against the distance, mm`).toBeLessThan(0.3);
          expect(a.rimNearestToLipsMm, `${name}: the rim's nearest point is no farther than its lowest`).toBeLessThanOrEqual(a.rimLowestToLipsMm);
          console.log(
            `MEASURED ${who} ${set} ${name} (head ${now.head.slice(0, 12)}): lips' step ${a.step}; the rim's lowest point ${a.rimLowestToLipsMm} mm from the lips' point, its nearest ${a.rimNearestToLipsMm} mm; tilt ${a.tiltDeg} degrees; nearest pad ${a.nearestPadMm} mm, the hand's deepest ${a.handDeepestMm} mm; build frame, m: lips ${JSON.stringify(a.lipsM)}, rim's lowest ${JSON.stringify(a.rimLowestM)}, move ${JSON.stringify(a.moveM)}`,
          );
        }
      }
    }, 120000);
  }
});

// The lead's B1276 (4): the inside measure reads the hand's SURFACE, each triangle against the glass directly.
describe("a triangle against the glass's solid is read directly, not by its corners", () => {
  const RADIUS = 0.039;
  const HALF_H = 0.0425;
  const outside = (p: readonly number[]): number => {
    const dr = Math.hypot(p[0]!, p[2]!) - RADIUS;
    const dy = Math.abs(p[1]!) - HALF_H;
    return dr > 0 && dy > 0 ? Math.hypot(dr, dy) : Math.max(dr, dy);
  };

  it("a triangle whose three corners are outside and whose face crosses the glass reads inside by its deepest point", () => {
    // Corners 11.0, 11.0 and 17.5 mm outside; the middle of the first edge stands 9.0 mm inside the wall.
    const a = [0.03, 0, -0.04] as const;
    const b = [0.03, 0, 0.04] as const;
    const c = [0.03, 0.06, 0] as const;
    expect(outside(a) * 1000).toBeCloseTo(11, 6);
    expect(outside(b) * 1000).toBeCloseTo(11, 6);
    expect(outside(c) * 1000).toBeCloseTo(17.5, 6);
    expect(triangleDeepest(a, b, c, RADIUS, HALF_H) * 1000).toBeCloseTo(-9, 3);
    // A triangle that is all outside reads its nearest point: a face 5 mm off the wall.
    expect(triangleDeepest([0.044, -0.01, -0.01], [0.044, -0.01, 0.01], [0.044, 0.02, 0], RADIUS, HALF_H) * 1000).toBeCloseTo(5, 3);
  });

  it("on 400 triangles about the glass it is never above the least of 1,326 points across each, and under it by less than 0.6 mm (what the points' spacing leaves)", () => {
    // A fixed row of numbers (no clock, no Math.random): the same triangles on every run.
    let seed = 20261205;
    const next = (): number => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    let worst = 0;
    let inside = 0;
    for (let t = 0; t < 400; t++) {
      const centre = [(next() - 0.5) * 0.12, (next() - 0.5) * 0.12, (next() - 0.5) * 0.12];
      const corner = (): [number, number, number] => [centre[0]! + (next() - 0.5) * 0.04, centre[1]! + (next() - 0.5) * 0.04, centre[2]! + (next() - 0.5) * 0.04];
      const a = corner();
      const b = corner();
      const c = corner();
      const found = triangleDeepest(a, b, c, RADIUS, HALF_H);
      let sampled = Infinity;
      const n = 50;
      for (let i = 0; i <= n; i++) {
        for (let j = 0; j <= n - i; j++) {
          const s = i / n;
          const r = j / n;
          sampled = Math.min(sampled, outside([a[0] + s * (b[0] - a[0]) + r * (c[0] - a[0]), a[1] + s * (b[1] - a[1]) + r * (c[1] - a[1]), a[2] + s * (b[2] - a[2]) + r * (c[2] - a[2])]));
        }
      }
      // The search is never above the sampled least (it reads the whole triangle), and is under it by no more than the points' spacing leaves.
      expect(found, `triangle ${t}`).toBeLessThanOrEqual(sampled + 1e-7);
      expect(sampled - found, `triangle ${t}`).toBeLessThan(0.0006);
      worst = Math.max(worst, (sampled - found) * 1000);
      if (found < 0) inside += 1;
    }
    expect(inside, "triangles that stand in the glass").toBeGreaterThan(40);
    console.log(`MEASURED 400 triangles: ${inside} stand in the glass; the search under the least of 1,326 sampled points by at the most ${worst.toFixed(4)} mm`);
  });
});

describe("the rows are read as Sal's are: carried while grab < step < back of a sip that plays", () => {
  for (const who of HELD_MEN) {
    it(`${who}: every row of his glass.json`, () => {
      const rows = JSON.parse(readFileSync(glassFileOf(who), "utf8")).performances as Record<string, { grab: number; back: number; steps: number }>;
      expect(Object.keys(rows).length).toBeGreaterThan(0);
      for (const [name, row] of Object.entries(rows)) {
        expect(glassRowOf(who, { name, step: 0, as: "PLAYS" }, row.steps)).toEqual(row);
        expect(glassRowOf(who, { name, step: row.grab + 1, as: "HOLD" }, row.steps), "held, not played").toBeNull();
        expect(glassRowOf(who, { name, step: row.grab + 1, as: "PLAYS" }, row.steps + 1), "a clip of another length").toBeNull();
        expect(glassRowOf(who, { name: `${name}x`, step: row.grab + 1, as: "PLAYS" }), "not a sip of his").toBeNull();
        for (let s = 0; s < row.steps; s++) {
          expect(holdsGlassAt(who, { name, step: s, as: "PLAYS" }, row.steps), `${name}@${s}`).toBe(s > row.grab && s < row.back);
        }
      }
    });
  }
});


describe("when a man is asked whether he carries his glass: in his sip, and on his way home after it (B708, 3)", () => {
  const k = config.clock.tickHz / config.clock.puppetStepHz;

  it("the way home is one drawn step for each step between grab and back of his longest row, and one more", () => {
    for (const who of ["Sal", ...HELD_MEN] as const) {
      const file = who === "Sal" ? "src/scenes/sal/built/glass.json" : glassFileOf(who);
      const rows = Object.values(JSON.parse(readFileSync(file, "utf8")).performances as Record<string, { grab: number; back: number }>);
      const longest = Math.max(...rows.map((row) => row.back - row.grab));
      expect(sipHomeTicks(who), who).toBe(Math.ceil((longest + 1) * k));
      console.log(`MEASURED ${who}: the longest way home ${longest + 1} drawn steps, ${sipHomeTicks(who)} ticks`);
    }
  });

  it("he is asked through his sip, and for the way home after the start that followed it, whatever has started since", () => {
    const home = 176;
    // In the sip.
    expect(mayCarryGlass({ action: "sip", actionSince: 100, cut: false, cutOf: null, befores: [{ action: "idle", since: 0 }] }, 100000, home)).toBe(true);
    // The sip cut by another action: asked for the way home, then no more.
    const cutBy = { action: "call", actionSince: 500, cut: true, cutOf: { action: "sip" }, befores: [{ action: "sip", since: 440 }] };
    expect(mayCarryGlass(cutBy, 500, home)).toBe(true);
    expect(mayCarryGlass(cutBy, 500 + home, home)).toBe(true);
    expect(mayCarryGlass(cutBy, 500 + home + 1, home)).toBe(false);
    // MEASURED on a local merge with Sal's 5f4c65b4 (seed 2, night.first): his sip of tick 51,848 was cut into an
    // idle at 51,932, and "deal the draw" began at 51,936 with `cut` false. The gate of 56c4781a (`cut` and
    // `cutOf` alone) stopped asking there and the glass left his hand in the air: 373.21 mm and 52.78 degrees.
    const dealt = { action: "deal the draw", actionSince: 51936, cut: false, cutOf: null, befores: [{ action: "idle", since: 51932 }, { action: "sip", since: 51848 }] };
    expect(dealt.cut === true && dealt.cutOf !== null, "the gate of 56c4781a at that tick").toBe(false);
    expect(mayCarryGlass(dealt, 51936, home)).toBe(true);
    expect(mayCarryGlass(dealt, 51932 + home, home)).toBe(true);
    expect(mayCarryGlass(dealt, 51932 + home + 1, home), "the way home is counted from the start that followed the sip").toBe(false);
    // The action that cut the sip is itself cut (the men's builder's case a), and that one ends in an idle (case b).
    const twice = { action: "idle", actionSince: 540, cut: false, cutOf: null, befores: [{ action: "fold", since: 520 }, { action: "call", since: 500 }, { action: "sip", since: 440 }] };
    expect(mayCarryGlass(twice, 540, home)).toBe(true);
    expect(mayCarryGlass(twice, 500 + home, home)).toBe(true);
    expect(mayCarryGlass(twice, 500 + home + 1, home)).toBe(false);
    // A whole sip that ended in an idle: he is asked for the way home's length (he plays no carried step), then no more.
    const whole = { action: "idle", actionSince: 900, cut: false, cutOf: null, befores: [{ action: "sip", since: 700 }] };
    expect(mayCarryGlass(whole, 900 + home, home)).toBe(true);
    expect(mayCarryGlass(whole, 900 + home + 1, home)).toBe(false);
    // No sip behind him, or a sip longer ago than the way home.
    expect(mayCarryGlass({ action: "idle", actionSince: 900, cut: false, cutOf: null, befores: [{ action: "call", since: 800 }, { action: "puff his cigar", since: 700 }] }, 901, home)).toBe(false);
    expect(mayCarryGlass({ action: "call", actionSince: 2000, cut: true, cutOf: { action: "idle" }, befores: [{ action: "idle", since: 1000 }, { action: "sip", since: 900 }] }, 2000, home), "the idle after the sip began 1,000 ticks before").toBe(false);
    expect(mayCarryGlass({ action: "idle", actionSince: 0, cut: false, cutOf: null, befores: [] }, 5, home)).toBe(false);
    // A state with no `befores`: the cut alone says it, for the way home.
    expect(mayCarryGlass({ action: "call", actionSince: 500, cut: true, cutOf: { action: "sip" } }, 500 + home, home)).toBe(true);
    expect(mayCarryGlass({ action: "call", actionSince: 500, cut: true, cutOf: { action: "sip" } }, 500 + home + 1, home)).toBe(false);
  });

  it("he is asked while the puppet says he homes out of a sip, though the sip has left the starts before him", () => {
    // The lead's B2748 and the table's builder's mail of 12:41 PM MT, Dec 7, 2026 (tests/scene.sal.walkhome-table,
    // sal.action.sip.2 cut at step 33: 79.8 mm in a drawn step). `befores` ends at a start that ran 9 puppet steps
    // or more, so in his rest after a cutter of 13 steps the sip is gone from it; the puppet's `homing` (Sal's, 40
    // puppet steps from the cut) is then the one key that still names the sip. The puppet's own count bounds it:
    // the way home's ticks do not, and what he plays still decides.
    const home = 176;
    const sip = { action: "sip", variant: 1, since: 868, line: null, lineSince: 0, cutAt: 1000 };
    const rest = { action: "idle", actionSince: 1052, cut: false, cutOf: null, befores: [{ action: "call the ante", since: 1000 }], homing: sip };
    expect(mayCarryGlass(rest, 1052, home)).toBe(true);
    expect(mayCarryGlass(rest, 1052 + home + 1, home)).toBe(true);
    // Homing out of something else, or out of nothing: as it was.
    expect(mayCarryGlass({ ...rest, homing: { ...sip, action: "puff his cigar" } }, 1052, home)).toBe(false);
    expect(mayCarryGlass({ ...rest, homing: null }, 1052, home)).toBe(false);
    expect(mayCarryGlass({ action: rest.action, actionSince: rest.actionSince, cut: rest.cut, cutOf: rest.cutOf, befores: rest.befores }, 1052, home)).toBe(false);
  });
});

describe("how long ago a man's fan was laid down or taken up (B787): the ticks since `fanDown` changed", () => {
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const MOST = FAN_FLIP_TICKS_MOST;
  const PLAYED = { Vince: vincePerformanceAt, Donnie: donniePerformanceAt } as const;

  for (const who of HELD_MEN) {
    it(`${who}: 0 on the tick an action of the game lays his fan down, one more each tick, ${MOST} at the most; and the same over a start that takes it up again`, async () => {
      const man = await joinHeld(who, "rough");
      try {
        const names: ReadonlySet<string> = new Set(man.clips.keys());
        const began = 4000;
        const base = emptyWorld(config, 2).men[who];
        const doing = (action: string, variant: number): ManState => ({ ...base, action, variant, actionSince: began, actionUntil: began + 400 * k, busyUntil: began + 400 * k, before: null, befores: [], cut: false, cutOf: null });
        const downOn = (s: ManState, tick: number): boolean => fanDownAt(who, PLAYED[who](s, tick, k, names), man.clips);
        // The first action of the game, by the state alone, in which his scene's rule lays the fan down, and the tick of it.
        let found: { s: ManState; name: string; steps: number; lays: number } | null = null;
        const never: string[] = [];
        for (const [action, variants] of [["fold", 3], ["top up", 1], ["show his cards", 3], ["pull in the pot", 3]] as const) {
          for (let v = 0; v < variants && !found; v += 1) {
            const s = doing(action, v);
            const now = PLAYED[who](s, began, k, names);
            const steps = now.as === "PLAYS" ? (man.clips.get(now.name)?.steps ?? 0) : 0;
            s.actionUntil = s.busyUntil = began + steps * k;
            let lays = -1;
            for (let step = 0; step < steps && lays < 0; step += 1) if (downOn(s, began + step * k)) lays = step;
            if (lays < 0) never.push(`${action}.${v} (${now.as === "PLAYS" ? `${now.name}, ${steps} steps` : "holds the home pose"})`);
            else found = { s, name: now.name, steps, lays };
          }
        }
        expect(found, `${who}: an action of the game lays his fan down`).not.toBeNull();
        const { s: lays, name, steps } = found!;
        const flip = began + found!.lays * k;
        expect(downOn(lays, flip - 1), `${who}: in his hand on the tick before`).toBe(false);
        expect(steps - found!.lays, `${name}: steps with the fan down`).toBeGreaterThan(Math.ceil((MOST + 4) / k));
        // In his hand from before the action began (the home pose) to the tick before: never changed in the ticks looked at.
        expect(fanFlipTicksAt(who, lays, flip - 1, man.clips, names), `${who}: the tick before the fan is laid down`).toBe(MOST);
        const counted: number[] = [];
        for (let on = 0; on <= MOST + 4; on += 1) {
          counted.push(fanFlipTicksAt(who, lays, flip + on, man.clips, names));
          expect(counted[on], `${who}: ${on} ticks after ${name} laid the fan down`).toBe(Math.min(on, MOST));
        }
        // An action that starts over it two steps on (a cut): the fan is in his hand again from its first tick.
        const cutAt = flip + 2 * k;
        const before = { action: lays.action, variant: lays.variant, since: began, line: null, lineSince: 0 };
        const calls: ManState = { ...lays, action: "call", variant: 0, actionSince: cutAt, actionUntil: cutAt + 40 * k, busyUntil: cutAt + 40 * k, before, befores: [before], cut: true, cutOf: before };
        expect(downOn(calls, cutAt), `${who}: in his hand in the action that cut it`).toBe(false);
        expect(fanFlipTicksAt(who, lays, cutAt - 1, man.clips, names), `${who}: the tick before the cut`).toBe(Math.min(2 * k - 1, MOST));
        const after: number[] = [];
        for (let on = 0; on <= MOST + 4; on += 1) {
          after.push(fanFlipTicksAt(who, calls, cutAt + on, man.clips, names));
          expect(after[on], `${who}: ${on} ticks after the start that took the fan up`).toBe(Math.min(on, MOST));
        }
        // The same start with nothing said of what was before it: nothing to count from.
        expect(fanFlipTicksAt(who, { ...calls, before: null, befores: [], cut: false, cutOf: null }, cutAt, man.clips, names), `${who}: no start before`).toBe(MOST);
        console.log(
          `MEASURED ${who}: "${lays.action}" variant ${lays.variant} (${name}, ${steps} steps) lays the fan down at its step ${found!.lays}${never.length > 0 ? `; never laid down in ${never.join(", ")}` : ""}; ` +
            `the ticks since, read on the ${MOST + 5} ticks from it: ${counted.join(" ")}; after a start ${2 * k} ticks on that takes it up: ${after.join(" ")}`,
        );
      } finally {
        man.dispose();
      }
    }, 120000);
  }
});
