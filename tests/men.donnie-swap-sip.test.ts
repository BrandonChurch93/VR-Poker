// B8963. Read Donnie's seated bones, not just the planner's arm tables.
// B10652 (Dec 17, 2026; src/scenes/donnie/hold.ts): the night's own sip no longer cuts his swap. On seed 2 the
// pick is made on 12352 as it was and kept on his slice; the swap is drawn through its last step; the same sip
// (#1, donnie.action.sip.2) is 12396..12532 (MEASURED on ABC 85f9888b; before the hold 12352..12488). The night
// is read through the sip's end. The 15 joins from inside the swap, their grabs, lifts, cuts and seeks are as
// they were: a drawer must still take a sip begun on any of those steps.
import * as THREE from "three";
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { Before, Pose, World } from "../src/core/world";
import type { BuiltDonnie } from "../src/scenes/donnie/built/man";
import { SWAP, SWAP_HALVES, ownDrawnAt } from "../src/scenes/donnie/built/played";
import { SIP_HOLD } from "../src/scenes/donnie/hold";
import type { Drawn } from "../src/scenes/men/drawn";
import { FACE_BACK_DEGREES, faceToSeat, fanHoldOf, glassRowOf, holdsGlassAt } from "../src/scenes/men/holds";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { fanCardPose } from "../src/scenes/table/cards";
import { salSipGlassPose } from "../src/scenes/table/glass";
import { qTurn } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
const point = (o: THREE.Object3D) => o.getWorldPosition(new THREE.Vector3());
const turn = (o: THREE.Object3D) => o.getWorldQuaternion(new THREE.Quaternion());
const pose = (o: THREE.Object3D): Pose => ({ p: point(o).toArray(), q: turn(o).toArray() });
/** Seed 2: the tick his sip is picked on, the tick it begins on (the first step past the swap), its ticks, the last tick read. */
const PICK = 12352, BEGUN = 12396, LONG = 136, LAST = BEGUN + LONG + 8;
// Step the actual night, including the swap and the glass lift. The same
// entry below also supplies the look and start history for all 15 joins.
const frames: World[] = [];
beforeAll(async () => {
  await readTheList();
  const seated = await seatThree("rough", true);
  try {
    const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    while (world.tick < LAST && !world.game.over) {
      night.engine.step(1);
      if (world.tick >= 12284) frames.push(structuredClone(world));
    }
    expect(frames.at(-1)?.tick).toBe(LAST);
  } finally {
    seated.leave();
  }
}, 120000);

for (const tier of ["rough", "film"] as const) {
  it(`${tier}: the swap to its last step, then the kept sip through the glass grab and lift; and a sip joined from inside the swap`, async () => {
    const seated = await seatThree(tier, true);
    try {
      const man = seated.men.Donnie as BuiltDonnie;
      const bones = seated.bones.Donnie;
      // The choice is made on 12352 as it was, and kept: he rests, the pick on his slice.
      const kept = frames.find(w => w.tick === PICK)!.men.Donnie;
      expect(kept).toMatchObject({ action: "idle", heldBusiness: { action: "sip", at: PICK, until: PICK + SIP_HOLD.steps * k } });
      const world = frames.find(w => w.tick === BEGUN)!;
      const s = world.men.Donnie;
      expect(s).toMatchObject({ action: "sip", actionSince: BEGUN, actionUntil: BEGUN + LONG, variant: 1 });
      expect(s.heldBusiness).toBeUndefined();
      expect(frames.find(w => w.tick === BEGUN + LONG)!.men.Donnie).toMatchObject({ action: "idle", actionSince: BEGUN + LONG });
      const rest = s.before!;
      const glass = world.things.list.find(t => t.id === "glass.Donnie")!;
      const read = (w: World, tick: number) => {
        const { now, drawn } = man.drawAt({ ...w, tick } as World, tick);
        man.root.updateMatrixWorld(true);
        expect(drawn).toEqual(now);
        expect(now).toEqual(ownDrawnAt(w.men.Donnie, tick, k));
        return {
          now: now as Drawn, L: point(bones.L), R: point(bones.R), head: turn(man.body.mount),
          fan: fanHoldOf("Donnie", pose(man.body.holds.L)), hold: pose(man.body.holds.R),
        };
      };
      const previous = { ...world, men: { ...world.men, Donnie: {
        ...s, action: rest.action, variant: rest.variant, actionSince: rest.since,
        actionUntil: rest.since + rest.span!, before: s.befores![1]!,
        befores: s.befores!.slice(1), beforesLong: s.beforesLong!.slice(1),
      } } };
      const over: string[] = [];
      let peak = 0, head = 0, least = 180, count = 0, cuts = 0, cutPeak = 0;
      type Frame = ReturnType<typeof read>;
      const check = (prev: Frame, at: Frame, where: string, cut = false) => {
        const mm = Math.max(at.L.distanceTo(prev.L), at.R.distanceTo(prev.R)) * 1000;
        if (mm > BAR_MM) over.push(`${where}: ${mm}`);
        if (cut) cutPeak = Math.max(cutPeak, mm);
        else peak = Math.max(peak, mm);
        head = Math.max(head, at.head.angleTo(prev.head));
        for (let n = 1; n <= 5; n++) for (let i = 0; i < n; i++) {
          const card = fanCardPose(at.fan, i, n);
          least = Math.min(least, faceToSeat(card.p, qTurn(card.q, [0, 1, 0])).degrees);
        }
      };
      let lastFrame: Frame | undefined;
      const joined: number[] = [];
      const night: Frame[] = [];
      const sip = "donnie.action.sip.2";
      const sipSteps = seated.steps[sip]!;
      const sipRow = glassRowOf("Donnie", { name: sip, as: "PLAYS", step: 0 }, sipSteps)!;
      expect(sipSteps * k).toBe(LONG);
      let nightGrab: Pose | undefined;
      let lifted = 0;
      for (const w of frames) {
        const at = read(w, w.tick);
        if (lastFrame) check(lastFrame, at, `seed 2 tick ${w.tick}`);
        if (w.tick === 12351) expect(at.now).toMatchObject({ name: SWAP, step: 13 });
        // The swap goes on through the pick's tick to its last step: a step of the file each step of his, 14 on.
        if (w.tick >= PICK && w.tick < BEGUN) {
          expect(at.now).toMatchObject({ name: SWAP, as: "PLAYS", step: 14 + Math.floor((w.tick - PICK) / k) });
          expect(holdsGlassAt("Donnie", at.now, sipSteps)).toBe(false);
        }
        if (w.tick === BEGUN - 1) expect(at.now.step).toBe(seated.steps[SWAP]! - 1);
        // The kept sip, from its first tick to its last: its own steps on the night's ticks.
        if (w.tick >= BEGUN && w.tick < BEGUN + LONG) {
          const j = Math.floor((w.tick - BEGUN) / k);
          expect(at.now).toMatchObject({ name: sip, step: j });
          if (w.tick < BEGUN + 5 * k && w.tick % k === 0) joined.push(at.R.distanceTo(lastFrame!.R) * 1000);
          // The glass in the night itself: not in his hand to the grab's step, there on it, risen after it.
          if (j <= sipRow.grab + 2) {
            expect(holdsGlassAt("Donnie", at.now, sipSteps)).toBe(j > sipRow.grab);
            if (j >= sipRow.grab) {
              expect(at.now.from).toBeUndefined();
              nightGrab ??= at.hold;
              const g = salSipGlassPose(at.hold, nightGrab, glass, TABLE.feltY);
              if (j === sipRow.grab) expect(g.p).toEqual(glass.p);
              else { expect(g.p[1]).toBeGreaterThan(glass.p[1]); lifted += 1; }
            }
          }
        }
        night.push(at);
        lastFrame = at;
      }
      expect(joined).toHaveLength(5);
      expect(lifted).toBe(2 * k);
      // A seek: the same ticks read last to first are the frames read first to last.
      for (let i = frames.length - 1; i >= 0; i--) expect(read(frames[i]!, frames[i]!.tick)).toEqual(night[i]);
      for (let file = 12; file <= 16; file++) for (let variant = 0; variant < 3; variant++) {
        const since = rest.since + (file + SWAP_HALVES.length + 1) * k;
        const name = `donnie.action.sip.${variant + 1}`;
        const steps = seated.steps[name]!;
        const w = { ...world, men: { ...world.men, Donnie: {
          ...s, variant, actionSince: since, actionUntil: since + steps * k,
        } } };
        const from = read(previous, since - k);
        expect(from.now).toMatchObject({ name: SWAP, step: file });
        const row = glassRowOf("Donnie", { name, as: "PLAYS", step: 0 }, steps)!;
        let grab: Pose | undefined;
        let prev = from;
        const seen: Frame[] = [];
        for (let j = 0; j <= row.grab + 2; j++) {
          const at = read(w, since + j * k);
          expect(at.now).toMatchObject({ name, step: j });
          check(prev, at, `${file} -> ${name} step ${j}`);
          expect(holdsGlassAt("Donnie", at.now, steps)).toBe(j > row.grab);
          if (j >= row.grab) {
            expect(at.now.from).toBeUndefined();
            grab ??= at.hold;
            const g = salSipGlassPose(at.hold, grab, glass, TABLE.feltY);
            if (j === row.grab) expect(g.p).toEqual(glass.p);
            else expect(g.p[1]).toBeGreaterThan(glass.p[1]);
          }
          seen.push(at);
          prev = at;
        }
        for (let j = seen.length - 1; j >= 0; j--) expect(read(w, since + j * k)).toEqual(seen[j]);
        for (let cut = 1; cut <= row.grab; cut++) {
          const before: Before = { action: "sip", variant, since, span: steps * k, line: null, lineSince: -1 };
          const t = since + cut * k;
          const after = { ...w, men: { ...w.men, Donnie: {
            ...w.men.Donnie, action: "idle", variant: 0, actionSince: t, actionUntil: t + 16,
            cut: true, cutOf: before, before, befores: [before, ...s.befores!], beforesLong: [before, ...s.beforesLong!],
          } } };
          let last = seen[cut - 1]!;
          for (let j = 0; j <= cut + 9; j++) {
            const at = read(after, t + j * k);
            check(last, at, `${file} -> ${name} cut ${cut} step ${j}`, true);
            if (j < cut - 1) expect(at.now).toMatchObject({ name, step: cut - 2 - j });
            expect(holdsGlassAt("Donnie", at.now, steps)).toBe(false);
            last = at;
          }
          cuts++;
        }
        count++;
      }
      console.log(`${tier}: seed 2 right wrist mm ${joined.map(x => x.toFixed(4))}; ${count} joins, max ${peak} mm; ${cuts} cuts, max ${cutPeak} mm; most head turn ${head} rad, least card angle ${least} degrees`);
      expect(count).toBe(15);
      expect(over).toEqual([]);
      expect(head).toBeLessThanOrEqual(0.30);
      expect(least).toBeGreaterThanOrEqual(FACE_BACK_DEGREES);
    } finally {
      seated.leave();
    }
  }, 120000);
}
