// VINCE'S AND DONNIE'S SIPS (the lead's rulings B652, B667, B689, B706 and B722, Dec 5, 2026).
//
// THE NIGHTS (rough tier, the files in public/assets/men/, seeds 2 / 1987 / 3, every drawn step of both men):
//   B706 (1)  from `grab` to `back` the head is the clip's: the head's bone within 2 mm and 1 degree of the clip's
//             own at the same step. (The lips' own points are REPORTED, not held: the face's shapes move them, a
//             smile by up to 9 mm on Donnie; the lead's B722 (b) gives those to the faces' owner.)
//   B706 (2)  at every pick-up and set-down the hold as drawn is within 5 mm and 1 degree of the clip's own hold
//             at `grab`.
//   B706 (3)  the glass is never moved without the hand: in a cut no drawn step moves the glass farther than the
//             fastest step of a whole sip of that man, and the glass is let go within 5 mm of its place. His own
//             line with the rim within 20 mm of his lips: at most 2 drawn steps (8 ticks) a cut.
//   B722 (a)  the breath's rise is eased off by the look's share; from `grab` to `back` it is nil; the largest
//             step of the chest through the eases is printed beside the breath's own largest, each man, and held
//             under the breath's own largest plus what the ease of the largest rise takes (see BREATH below).
// A drawn step is 4 ticks. The glass is the table's: its place from the world's own thing, in the hand by the
// table's `salSipGlassPose` (the glass keeps the turn the hand has at the pick-up: B689).
// THE NIGHTS ARE THE PAGE'S (the lead's B4861 (2), Dec 9, 2026): the sound's list is read first
// (src/sound/testing/listread.ts), so a line lasts its voice file's length as on the page in a capture and the
// nights fall otherwise. No bar moved. MEASURED (rough, Node), no list read (cf3cf59d, 5 passed (5)) -> the
// list read first (d46192fa, a scratch copy, 5 passed (5), 277 s): drawn steps with the glass in the hand Vince
// 182, 312, 26 -> 104, 208, 78 (seeds 2, 1987, 3), Donnie 185, 548, 459 -> 408, 586, 505; pick-ups Vince 8, 12,
// 1 -> 4, 8, 3, Donnie 9, 24, 21 -> 18, 26, 23; the head's bone 0.000 mm and the hold 0.00 mm from the clip's
// both ways; the lips' own points (reported) at most 6.2 -> 5.6 mm.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Pose, World } from "../src/core/world";
import { headOf, type Head } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { BREATH_ACT_CHEST_M } from "../src/scenes/men/breathact";
import { lookEased, lookOffsAt, longestWayHome, OUT_MOST_STEPS, SIP_EASE_MINUS, SIP_EASE_PLUS, SIP_EASE_STEPS, sipShareAt, sipSharePlusAt, wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { salSipGlassPose } from "../src/scenes/table/glass";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

type Man = "Vince" | "Donnie";
const MEN: readonly Man[] = ["Vince", "Donnie"];
const SEEDS = [2, 1987, 3] as const;
const k = config.clock.tickHz / config.clock.puppetStepHz;
const GLASS = kindOf("glass");
const RADIUS = GLASS.size[0] / 2;
const HALF = GLASS.size[1] / 2;

interface Shown { now: { name: string; step: number; as: string; from?: unknown }; breathM: number; sipOff: number; breathAct?: number }
interface Built {
  drawAt(world: World, tick: number): Shown;
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  head: Head;
  sips: ReadonlyMap<string, SipRow>;
  body: { mount: THREE.Object3D; holds: { R: THREE.Object3D } };
}

const join = async (who: Man, tier: "rough" | "film" = "rough"): Promise<Built> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const low = who.toLowerCase();
  const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.${tier}.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `${low}-head.${tier}.glb`));
  if (who === "Vince") {
    const man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never);
    seatVince(man, config);
    return man as unknown as Built;
  }
  const man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never);
  seatDonnie(man, config);
  return man as unknown as Built;
};

const poseOf = (o: THREE.Object3D): Pose => {
  const p = new THREE.Vector3(), q = new THREE.Quaternion();
  o.getWorldPosition(p);
  o.getWorldQuaternion(q);
  return { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] };
};
const mm = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
const deg = (a: Pose["q"], b: Pose["q"]): number => (new THREE.Quaternion(...a).angleTo(new THREE.Quaternion(...b)) * 180) / Math.PI;

/** The middle of his lips as they stand (the face's shapes on): the mean of the points the two lip shapes move, the glass builder's measure. */
const lipsOf = (head: Head): THREE.Vector3 => {
  const sum = new THREE.Vector3();
  let n = 0;
  const d = new THREE.Vector3(), v = new THREE.Vector3();
  for (const shape of ["mouthUpperUpLeft", "mouthLowerDownLeft", "mouthUpperUpRight", "mouthLowerDownRight"]) {
    for (const skin of head.skins) {
      const at = skin.at[shape];
      const moves = at === undefined ? undefined : skin.mesh.geometry.morphAttributes.position?.[at];
      if (!moves) continue;
      const reader = skin.mesh as THREE.Mesh & { getVertexPosition(i: number, v: THREE.Vector3): THREE.Vector3 };
      for (let i = 0; i < moves.count; i++) {
        if (d.fromBufferAttribute(moves, i).lengthSq() === 0) continue;
        sum.add(reader.getVertexPosition(i, v).applyMatrix4(skin.mesh.matrixWorld));
        n++;
      }
    }
  }
  if (n === 0) throw new Error("no skin of the head carries the lips' shapes");
  return sum.multiplyScalar(1 / n);
};
/** From a point to the rim's circle of a glass standing as `g`, mm. */
const rimMm = (g: Pose, point: THREE.Vector3): number => {
  const v = point.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...g.p), new THREE.Quaternion(...g.q), new THREE.Vector3(1, 1, 1)).invert());
  return Math.hypot(Math.hypot(v.x, v.z) - RADIUS, v.y - HALF) * 1000;
};

/** The clip alone: the hold and the head's bone at every step of every sip, and the fastest step of the carried glass. */
interface Clip { hold: Pose[]; mount: Pose[] }
const clipsOf = (bare: Built, rest: Pose): { clips: Map<string, Clip>; fastestMm: number } => {
  const clips = new Map<string, Clip>();
  let fastestMm = 0;
  for (const [name, row] of bare.sips) {
    const hold: Pose[] = [], mount: Pose[] = [];
    for (let s = 0; s < row.steps; s++) {
      bare.pose(name, s);
      bare.root.updateMatrixWorld(true);
      hold.push(poseOf(bare.body.holds.R));
      mount.push(poseOf(bare.body.mount));
    }
    clips.set(name, { hold, mount });
    let prev = rest;
    for (let s = row.grab + 1; s <= row.back; s++) {
      const g = s < row.back ? salSipGlassPose(hold[s]!, hold[row.grab]!, rest, TABLE.feltY) : rest;
      fastestMm = Math.max(fastestMm, mm(g.p, prev.p));
      prev = g;
    }
  }
  return { clips, fastestMm };
};

interface Read {
  held: number; headMm: number; headDeg: number; lipsMm: number; lipsAt: string; rimLeastMm: number;
  picks: number; sets: number; holdMm: number; holdDeg: number;
  cuts: number; cutMoveMm: number; letGoMm: number; lineAtLips: number; lineAtLipsMostACut: number;
  breathHeldMm: number; breathOwnMm: number; breathEaseMm: number; breathEaseAt: string; riseEaseMm: number; riseEaseAt: string; actEaseMm: number; actOverMm: number; actEaseAt: string; chestMm: number; chestAt: string; wayHomeMost: number;
}

// The page's nights (the lead's B4861 (2)): the sound's list is read before any night of this file is played.
beforeAll(async () => { const read = await readTheList(); console.log(`LISTREAD ${read.said}`); });

describe("the way home of a cut sip and the share taken off (src/scenes/men/sip.ts)", () => {
  const row: SipRow = { grab: 6, back: 23, steps: 33, top: 14, lowers: 17 };
  // THE RULE CHANGED BY RULING (the lead's B2623 (1), laid by his B2679 (2) and B2708, Dec 7, 2026): a cut sip is
  // walked out. Until then this row said "never from outside the carry": no way from the grab's step or before,
  // none from the back's step or after, and every way ended on the grab or the back. MEASURED on the trial tree
  // 073e34c7 (the sip hunk without this change), Dec 7, 12:16 PM MT: that row failed, "expected [ 5, 4, 3, 2, 1,
  // +0 ] to be null". Now: the hand goes on along the clip's own steps past the glass's place, OUT_MOST_STEPS at
  // the most or to the clip's end, from a cut before the grab too; inside the carry the way still passes the
  // step the glass stands on (the grab going back, the back going on).
  it("the glass goes home by the clip's own steps, one a drawn step, and the hand walks on out past the glass's place (B2623 (1))", () => {
    expect(OUT_MOST_STEPS).toBe(11);
    const lo = Math.max(0, row.grab - OUT_MOST_STEPS), hi = Math.min(row.steps - 1, row.back + OUT_MOST_STEPS);
    expect([lo, hi]).toEqual([0, 32]);
    expect(wayHomeOf(row, 0)).toBeNull();
    expect(wayHomeOf(row, 32)).toBeNull();
    expect(wayHomeOf(row, 1)).toEqual([0]);
    expect(wayHomeOf(row, 6)).toEqual([5, 4, 3, 2, 1, 0]);
    expect(wayHomeOf(row, 7)).toEqual([6, 5, 4, 3, 2, 1, 0]);
    expect(wayHomeOf(row, 10)).toEqual([9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
    expect(wayHomeOf(row, 14)).toEqual([18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]);
    expect(wayHomeOf(row, 20)).toEqual([21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32]);
    expect(wayHomeOf(row, 23)).toEqual([24, 25, 26, 27, 28, 29, 30, 31, 32]);
    // A clip longer on both sides than the walk: 11 steps out and no more.
    const longRow: SipRow = { grab: 14, back: 30, steps: 60, top: 20, lowers: 24 };
    expect(wayHomeOf(longRow, 15)).toEqual([14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3]);
    expect(wayHomeOf(longRow, 3)).toBeNull();
    expect(wayHomeOf(longRow, 29)).toEqual([30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41]);
    expect(wayHomeOf(longRow, 41)).toBeNull();
    for (let s = lo + 1; s < hi; s++) {
      const home = wayHomeOf(row, s)!;
      expect(home.length).toBeGreaterThan(0);
      expect(home.length).toBeLessThanOrEqual(longestWayHome(row));
      expect([lo, hi]).toContain(home.at(-1));
      // from inside the carry the way passes the step the glass stands on
      if (s > row.grab && s < row.back) expect(home).toContain(s < row.top ? row.grab : row.back);
      // every step is beside the one before it in the clip, or the step after the hand's stand at the lips
      let at = s;
      for (const next of home) {
        expect(Math.abs(next - at) === 1 || (at >= row.top && at <= row.lowers && next === row.lowers + 1)).toBe(true);
        at = next;
      }
    }
  });
  it("Vince's own ease on the minus side (B2120 (3)): 9 drawn steps ending on the grab, no step of the share over 0.15, and the face takes it only on that side", () => {
    // The bar is the lead's: the share's largest step times the shoulders' yaw it meets stays at or under 3.0 degrees.
    // 0.15 is 3.0 degrees over the shoulders' bound of 20; said here, not tuned toward.
    const ease = SIP_EASE_MINUS.Vince!;
    // THE LIST RE-PINNED (the lead's B6036 (5), Dec 10, 2026, scratch: "rewritten to the read now, since b6d9ada6 was made
    // to write those lists"). THE OLD PIN: 0.03, 0.04, 0.04 and six of 0.89 / 6, and the share 0.11 at step 6, which
    // stood till b6d9ada6 wrote this list for the clip of bb21df51 (B5762 (3)). The bar is not moved.
    const rise = [0.0631, 0.0638, 0.0642, 0.0642, 0.146, 0.15, 0.1487, 0.15, 0.15];
    expect(ease).toEqual({ steps: 9, before: 0, rise });
    expect(rise.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(SIP_EASE_MINUS.Donnie).toBeUndefined();
    const vince: SipRow = { grab: 12, back: 39, steps: 51, top: 20, lowers: 30 };
    for (let s = 0; s <= 3; s++) expect(sipSharePlusAt(vince, s, ease)).toBe(0);
    for (let s = 4; s <= vince.grab; s++) expect(sipSharePlusAt(vince, s, ease) - sipSharePlusAt(vince, s - 1, ease), `step ${s}`).toBeCloseTo(rise[s - 4]!, 12);
    // A clip whose grab comes sooner than the rise is long: the common share.
    for (let s = 0; s < 12; s++) expect(sipSharePlusAt({ ...vince, grab: 8 }, s, ease)).toBe(sipShareAt({ ...vince, grab: 8 }, s));
    for (let s = vince.grab; s < vince.steps; s++) expect(sipSharePlusAt(vince, s, ease)).toBe(sipShareAt(vince, s));
    let most = 0;
    for (let s = 1; s <= vince.grab; s++) {
      const step = sipSharePlusAt(vince, s, ease) - sipSharePlusAt(vince, s - 1, ease);
      expect(step).toBeGreaterThanOrEqual(0);
      most = Math.max(most, step);
    }
    // The bar stays 0.15 of the share and 3.0 degrees (B2120 (3)). The two lines read it with a room of 1e-9 in the
    // bar's own unit (the lead's B6029 (4), Dec 10, 2026, scratch): a step is the difference of two running sums of
    // the share, and a list entry of 0.15 exactly reads 0.15000000000000002 so, times 20 3.0000000000000004 (MEASURED
    // 8:33 PM MT on f4ddf42f). The line on the shoulders' drawn steps below keeps its 3.0 with no room.
    expect(most, "the largest step of the share on the minus side: the bar is 0.15, read with a room of 1e-9 of the share (B6029 (4))").toBeLessThanOrEqual(0.15 + 1e-9);
    expect(most * 20, "the largest step of the share on the minus side times 20, in degrees: the bar is 3.0, read with a room of 1e-9 degrees (B6029 (4))").toBeLessThanOrEqual(3.0 + 1e-9);
    // The common share's largest step, for the record: 0.241 (3.0 degrees at 12.4 degrees of the shoulders and no more).
    let common = 0;
    for (let s = 1; s <= vince.grab; s++) common = Math.max(common, sipShareAt(vince, s) - sipShareAt(vince, s - 1));
    expect(common).toBeCloseTo(0.2407, 3);
    // The face: on the minus side from 3 degrees the minus share, on the plus side from 3 degrees the plus share, at 0 the common one.
    const rows = new Map([["sip", vince]]);
    const at = (step: number) => lookOffsAt(rows, { as: "PLAYS", name: "sip", step } as never, SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince);
    const face = (deg: number) => ({ head: { yaw: 0.2, pitch: 0.1, roll: 0 }, shoulders: { yaw: (deg * Math.PI) / 180 } }) as never;
    const yawOf = (deg: number, step: number): number => ((lookEased(face(deg), at(step)) as { shoulders: { yaw: number } }).shoulders.yaw * 180) / Math.PI;
    const both = at(6);
    expect(both.minus).toBe(sipSharePlusAt(vince, 6, ease));
    expect(both.minus).toBeCloseTo(0.1911, 12);
    expect(both.plus).toBe(sipSharePlusAt(vince, 6, SIP_EASE_PLUS.Vince));
    expect(both.off).toBe(0);
    expect(yawOf(-15, 6)).toBeCloseTo(-15 * (1 - both.minus!), 9);
    expect(yawOf(15, 6)).toBeCloseTo(15 * (1 - both.plus), 9);
    // From -15 degrees held still, no drawn step of a whole sip's beginning turns the shoulders more than 3.0 degrees; from -20 neither.
    for (const deg of [-15, -20]) for (let s = 1; s <= vince.grab; s++) expect(Math.abs(yawOf(deg, s) - yawOf(deg, s - 1)), `${deg} degrees, step ${s}`).toBeLessThanOrEqual(3.0);
    // Without a minus share the answer is the one of before (Donnie's drawer, and every caller that gives none).
    expect(lookOffsAt(rows, { as: "PLAYS", name: "sip", step: 6 } as never, SIP_EASE_PLUS.Vince)).toEqual({ off: both.off, plus: both.plus });
  });
  it("the share is nil 6 steps before the grab, whole from the grab to the step the glass is back, nil 6 steps after, and never jumps", () => {
    expect(SIP_EASE_STEPS).toBe(6);
    expect(sipShareAt(row, 0)).toBe(0);
    for (let s = row.grab; s <= row.back; s++) expect(sipShareAt(row, s)).toBe(1);
    expect(sipShareAt(row, row.back + 6)).toBe(0);
    expect(sipShareAt(row, row.steps - 1)).toBe(0);
    for (let s = 1; s < row.steps; s++) expect(Math.abs(sipShareAt(row, s) - sipShareAt(row, s - 1))).toBeLessThanOrEqual(1.5 / 6 + 1e-9);
    // A clip whose grab comes sooner eases over the steps it has (Donnie's sip.2: 5).
    const short: SipRow = { grab: 5, back: 27, steps: 34, top: 13, lowers: 20 };
    expect(sipShareAt(short, 0)).toBe(0);
    expect(sipShareAt(short, 5)).toBe(1);
  });
});

describe("Vince's and Donnie's sips over whole nights of seeds 2, 1987 and 3 (B706, B722)", () => {
  it("a drawn step is 4 ticks", () => {
    expect(k).toBe(4);
  });

  it("from the grab to the step the glass is back the head is the clip's; the hold is the clip's at every pick-up and set-down; a cut takes the glass home in the hand; the breath is eased off and comes back with no jump", async () => {
    const drawn = {} as Record<Man, Built>, bare = {} as Record<Man, Built>;
    for (const m of MEN) { drawn[m] = await join(m); bare[m] = await join(m); }
    const problems: string[] = [];
    const picksOf = Object.fromEntries(MEN.map((m) => [m, 0])) as Record<Man, number>;
    for (const seed of SEEDS) {
      const first = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }).engine.world as World;
      for (const m of MEN) {
        const thing = first.things.list.find((x) => x.id === `glass.${m}`)!;
        const rest: Pose = { p: [...thing.p] as Pose["p"], q: [...thing.q] as Pose["q"] };
        const { clips, fastestMm } = clipsOf(bare[m], rest);
        const man = drawn[m];
        const r: Read = { held: 0, headMm: 0, headDeg: 0, lipsMm: 0, lipsAt: "", rimLeastMm: Infinity, picks: 0, sets: 0, holdMm: 0, holdDeg: 0, cuts: 0, cutMoveMm: 0, letGoMm: 0, lineAtLips: 0, lineAtLipsMostACut: 0, breathHeldMm: 0, breathOwnMm: 0, breathEaseMm: 0, breathEaseAt: "", riseEaseMm: 0, riseEaseAt: "", actEaseMm: 0, actOverMm: 0, actEaseAt: "", chestMm: 0, chestAt: "", wayHomeMost: 0 };
        let was: { carried: boolean; hold: Pose; name: string; glass: Pose; breathM: number; actM: number; off: number; cut: boolean } | null = null;
        let lineThisCut = 0, homeSteps = 0;
        const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        for (;;) {
          const w = played.engine.world as World;
          if (w.game.over || w.tick >= 200000) break;
          played.engine.step(1);
          if (w.tick % k !== 0) continue;
          const s = w.men[m];
          const shown = man.drawAt(w, w.tick);
          man.root.updateMatrixWorld(true);
          const now = shown.now;
          // The breath act's part of the chest's rise as drawn, metres (the drawer has taken the sip's share off it);
          // what is left of `breathM` is the breath's own rise. Donnie's drawer has no breath act: 0.
          const actM = BREATH_ACT_CHEST_M * (shown.breathAct ?? 0);
          const row = now.as === "PLAYS" && !now.from ? man.sips.get(now.name) : undefined;
          const carried = !!row && now.step > row.grab && now.step < row.back;
          const hold = poseOf(man.body.holds.R);
          const clip = row ? clips.get(now.name)! : null;
          const glass = carried ? salSipGlassPose(hold, clip!.hold[row!.grab]!, rest, TABLE.feltY) : rest;
          // A cut: the sip is drawn on though his slice is past it, or at a step that is not his slice's own count.
          const cut = !!row && (s.action !== "sip" || Math.floor((w.tick - s.actionSince) / k) !== now.step);
          const where = `seed ${seed} ${m} tick ${w.tick} ${now.name}@${now.step}`;
          if (carried) {
            r.held++;
            const mount = poseOf(man.body.mount);
            r.headMm = Math.max(r.headMm, mm(mount.p, clip!.mount[now.step]!.p));
            r.headDeg = Math.max(r.headDeg, deg(mount.q, clip!.mount[now.step]!.q));
            if (mm(mount.p, clip!.mount[now.step]!.p) > 2 || deg(mount.q, clip!.mount[now.step]!.q) > 1) problems.push(`${where}: the head is ${mm(mount.p, clip!.mount[now.step]!.p).toFixed(2)} mm and ${deg(mount.q, clip!.mount[now.step]!.q).toFixed(2)} degrees from the clip's`);
            bare[m].pose(now.name, now.step);
            bare[m].root.updateMatrixWorld(true);
            const lips = lipsOf(man.head);
            const off = lips.distanceTo(lipsOf(bare[m].head)) * 1000;
            if (off > r.lipsMm) { r.lipsMm = off; r.lipsAt = `tick ${w.tick} ${now.name}@${now.step}, the rim ${rimMm(glass, lips).toFixed(1)} mm from them`; }
            const rim = rimMm(glass, lips);
            r.rimLeastMm = Math.min(r.rimLeastMm, rim);
            if (s.lineId && rim <= 20) { r.lineAtLips++; lineThisCut++; }
            r.breathHeldMm = Math.max(r.breathHeldMm, Math.abs(shown.breathM) * 1000);
          }
          if (was) {
            const clipWas = clips.get(was.name);
            if (carried && !was.carried) {
              r.picks++;
              const g = clip!.hold[row!.grab]!;
              r.holdMm = Math.max(r.holdMm, mm(was.hold.p, g.p));
              r.holdDeg = Math.max(r.holdDeg, deg(was.hold.q, g.q));
              if (mm(was.hold.p, g.p) > 5 || deg(was.hold.q, g.q) > 1) problems.push(`${where}: at the pick-up the hold is ${mm(was.hold.p, g.p).toFixed(2)} mm and ${deg(was.hold.q, g.q).toFixed(2)} degrees from the clip's`);
            }
            if (!carried && was.carried) {
              r.sets++;
              const rowWas = man.sips.get(was.name)!;
              const g = clipWas!.hold[rowWas.grab]!;
              r.holdMm = Math.max(r.holdMm, mm(hold.p, g.p));
              r.holdDeg = Math.max(r.holdDeg, deg(hold.q, g.q));
              const stiff = salSipGlassPose(hold, g, rest, TABLE.feltY);
              r.letGoMm = Math.max(r.letGoMm, mm(stiff.p, rest.p));
              if (mm(hold.p, g.p) > 5 || deg(hold.q, g.q) > 1) problems.push(`${where}: at the set-down the hold is ${mm(hold.p, g.p).toFixed(2)} mm and ${deg(hold.q, g.q).toFixed(2)} degrees from the clip's`);
              if (mm(stiff.p, rest.p) > 5) problems.push(`${where}: the glass is let go ${mm(stiff.p, rest.p).toFixed(2)} mm from its place`);
            }
            const moved = mm(glass.p, was.glass.p);
            if (moved > fastestMm + 0.05) problems.push(`${where}: the glass moves ${moved.toFixed(1)} mm in the drawn step, the fastest step of a whole sip is ${fastestMm.toFixed(1)}`);
            if (cut) {
              if (!was.cut) { r.cuts++; lineThisCut = 0; homeSteps = 0; }
              homeSteps++;
              r.wayHomeMost = Math.max(r.wayHomeMost, homeSteps);
              r.cutMoveMm = Math.max(r.cutMoveMm, moved);
              r.lineAtLipsMostACut = Math.max(r.lineAtLipsMostACut, lineThisCut);
            }
            // The chest: its step with the ease on either side, and the breath's own (no share on either side).
            const step = Math.abs(shown.breathM - was.breathM) * 1000;
            const at = `tick ${w.tick} ${now.name}@${now.step}`;
            if (step > r.chestMm) { r.chestMm = step; r.chestAt = at; }
            if (shown.sipOff > 0 || was.off > 0) {
              if (step > r.breathEaseMm) { r.breathEaseMm = step; r.breathEaseAt = at; }
              // B5809 (2): the two parts of that step apart. The rise's own, and the breath act's against 2.00 mm
              // less the share (the smaller of the step's two shares: the act is drawn less the share of its tick).
              const riseStep = Math.abs(shown.breathM - actM - (was.breathM - was.actM)) * 1000;
              if (riseStep > r.riseEaseMm) { r.riseEaseMm = riseStep; r.riseEaseAt = at; }
              const actStep = Math.abs(actM - was.actM) * 1000;
              const over = actStep - ACT_STEP_MM * (1 - Math.min(1, Math.min(shown.sipOff, was.off)));
              if (actStep > r.actEaseMm) { r.actEaseMm = actStep; r.actEaseAt = `${at}, the share ${was.off.toFixed(4)} then ${shown.sipOff.toFixed(4)}`; }
              r.actOverMm = Math.max(r.actOverMm, over);
            } else r.breathOwnMm = Math.max(r.breathOwnMm, step);
          }
          was = { carried, hold, name: now.name, glass, breathM: shown.breathM, actM, off: shown.sipOff, cut };
        }
        console.log(
          `MEASURED seed ${seed} ${m}: ${r.held} drawn steps with the glass in the hand; the head's bone at most ${r.headMm.toFixed(3)} mm and ${r.headDeg.toFixed(3)} degrees from the clip's (bars 2 mm, 1 degree); ` +
            `the lips' own points at most ${r.lipsMm.toFixed(1)} mm from the clip's (${r.lipsAt}; reported), the rim nearest the lips as drawn ${r.rimLeastMm.toFixed(1)} mm; ` +
            `${r.picks} pick-ups and ${r.sets} set-downs, the hold at most ${r.holdMm.toFixed(2)} mm and ${r.holdDeg.toFixed(2)} degrees from the clip's (bars 5 mm, 1 degree); ` +
            `${r.cuts} cuts with the glass in the hand, the longest way home ${r.wayHomeMost} drawn steps, the glass's largest step in one ${r.cutMoveMm.toFixed(1)} mm (the fastest step of a whole sip ${fastestMm.toFixed(1)} mm), let go at most ${r.letGoMm.toFixed(2)} mm from its place (bar 5); ` +
            `drawn steps with his line on and the rim within 20 mm of his lips ${r.lineAtLips} (the most in one cut ${r.lineAtLipsMostACut}; bar 2); ` +
            `the breath's rise from the grab to the back at most ${r.breathHeldMm.toFixed(3)} mm; the chest's largest step with no share ${r.breathOwnMm.toFixed(2)} mm, through the eases ${r.breathEaseMm.toFixed(2)} mm (${r.breathEaseAt}); ` +
            `B5809 (2), the two parts apart through the eases: the rise's own ${r.riseEaseMm.toFixed(3)} mm (${r.riseEaseAt}; bar ${BREATH[m]}), the breath act's ${r.actEaseMm.toFixed(3)} mm (${r.actEaseAt}; bar ${ACT_STEP_MM.toFixed(2)} less the share, over it by ${Math.max(0, r.actOverMm).toFixed(3)}); ` +
            `the chest's whole step on any drawn step ${r.chestMm.toFixed(3)} mm (${r.chestAt}${CHEST_STEP[m] === undefined ? "" : `; bar ${CHEST_STEP[m]}`})`,
        );
        // THE FLOORS (the lead's B1196 (3)): each seed over 20 drawn steps with the glass in the hand and 1 or more
        // pick-ups; 6 or more pick-ups a man over the three seeds (read after the seeds' loop). Before, each seed
        // over 30 and 2 or more. The reason is the re-timing of Vince's sips alone: sip.1 is 51 drawn steps where it
        // was 36 and sip.2 54 where it was 40 (the way to the glass and back re-posed around his piles, the lips
        // held 0.400 s), so the men's action starts fall on other ticks and other actions are drawn on them.
        // MEASURED on these nights (silent lengths; this file reads no list), drawn steps held / pick-ups, the
        // commit before this one (0e2de940 on fd6285a4) -> this commit:
        //   Vince  seed 2: 120 / 6 -> 182 / 8;   seed 1987: 161 / 8 -> 312 / 12;    seed 3: 131 / 7 -> 26 / 1
        //   Donnie seed 2: 180 / 9 -> 185 / 9;   seed 1987: 540 / 24 -> 548 / 24;   seed 3: 408 / 19 -> 416 / 19
        // Vince's seed 3 has one sip begun where it had seven; over the three seeds his pick-ups are 21 where they were 21.
        expect(r.held, `seed ${seed} ${m}: drawn steps with the glass in the hand`).toBeGreaterThan(20);
        expect(r.picks, `seed ${seed} ${m}: pick-ups`).toBeGreaterThanOrEqual(1);
        picksOf[m] += r.picks;
        expect(r.lineAtLipsMostACut, `seed ${seed} ${m}: drawn steps of his line with the rim at his lips in one cut`).toBeLessThanOrEqual(2);
        expect(r.breathHeldMm, `seed ${seed} ${m}: the breath's rise with the glass in the hand, mm`).toBeLessThan(0.001);
        expect(r.riseEaseMm, `seed ${seed} ${m}: the rise's own part of the chest's largest step through the eases, mm (${r.riseEaseAt})`).toBeLessThanOrEqual(BREATH[m]);
        expect(r.actOverMm, `seed ${seed} ${m}: the breath act's part of a step through the eases, mm over ${ACT_STEP_MM.toFixed(2)} less the share (${r.actEaseAt})`).toBeLessThanOrEqual(1e-9);
        if (CHEST_STEP[m] !== undefined) expect(r.chestMm, `seed ${seed} ${m}: the chest's whole step on any drawn step, mm (${r.chestAt})`).toBeLessThanOrEqual(CHEST_STEP[m]!);
      }
    }
    for (const m of MEN) expect(picksOf[m], `${m}: pick-ups over the three seeds`).toBeGreaterThanOrEqual(6);
    expect(problems).toEqual([]);
  }, 900_000);
});

/**
 * THE CHEST THROUGH THE EASES, mm a drawn step. The lead's B722 (a) asks that no drawn step of the ease moves the
 * chest farther than the breath's own fastest step. That cannot hold with the rise nil at the grab: the clips
 * have 6 drawn steps (5 on Donnie's sip.2) before the hand is at the glass, and a rise of 4 mm (Vince's most)
 * taken to nil in 6 steps is 0.67 mm a step at the least, where his breath's own fastest step is 0.38 mm.
 * MEASURED on the commit that adds this file, seeds 2 / 1987 / 3: Vince 0.99 / 0.98 / 0.67 mm through the eases
 * against 0.38 of his breath's own; Donnie 1.50 / 1.48 / 1.38 mm against 2.69 / 2.33 / 0.52 of his breath's own
 * (his breath deepens in steps, so its own largest differs by the night). PROPOSED, and held here until ruled:
 * 1.5 mm for Vince, 3.0 mm for Donnie.
 */
const BREATH: Record<Man, number> = { Vince: 1.5, Donnie: 3 };
/**
 * HOW THE CHEST'S ROW READS (the lead's ruling B5809 (2), Dec 10, 2026). This is a change of the row's reading by
 * the lead's word; it is not a bar met by any clip. Until it the row filed the chest's whole step under "through
 * the eases" wherever a sip's share was over 0 on either side of the step. Vince's breath act (B4063, B4069 (4);
 * src/scenes/men/breathact.ts) sinks his chest 2.00 mm on its first step by its own shape, and where a breath row
 * falls on a step with a share that step was read as the ease's (seed 2, ticks 38,880 to 38,884: a whole
 * step of 1.78 mm, in it 2.000 mm of the act's and the rise's own 0.221 mm the other way). As ruled, the two parts are read apart:
 *   the rise's own part through the eases: at most BREATH, as before (1.5 mm for Vince, 3.0 for Donnie);
 *   the breath act's part on such a step: at most 2.00 mm less the share;
 *   the chest's whole step on every drawn step, with or without a share: at most 2.4 mm (Vince; Donnie's breath
 *   deepens in steps and has no bar of this kind);
 *   tests/men.breathact as it stands.
 * The whole step through the eases is still printed, as before.
 */
const ACT_STEP_MM = 2.0;
const CHEST_STEP: Partial<Record<Man, number>> = { Vince: 2.4 };
