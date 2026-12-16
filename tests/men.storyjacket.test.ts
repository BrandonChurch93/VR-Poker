// A12.04 (Vince, "Out of money": "Don't ask.", detail "from inside the jacket"): THE TOP UP FROM HIS JACKET (the
// lead's B8296, Dec 16, 2026: "add a test for A12.04 (from inside the jacket) as far as possible in a new test
// file, or send me the missing body component needed"). Read on the real engine and the real systems in a night the
// engine plays alone (night.first, seed 1987, the sound's list read), at Vince's first top up, with the three men
// seated from their body files with the reach as on the page, on both tiers. The path: the game's `man_tops_up`
// for his seat; his body starts "top up" and plays vince.action.top-up-his-money.1; the table brings the stacks
// (kind "top_up"), drawn by his hand's steps from the clip's touch step; the talk says the line. Every reading is
// in ticks, steps and millimetres as drawn.
// HELD: the line, the clip whole, no stack drawn before the touch step, every stack under his palm from it, every
// stack lying at the end; and, with src/scenes/men/jacketreach.ts (the lead's B8310, B8368, B8391): his right palm
// behind the jacket's first face from the player's eyes on the steps to the touch, the money first drawn behind the
// jacket's shape on the touch step and out of it with his hand, no tick of his wrist over 60 mm; against the same
// night with the row taken out, his left arm, his action's ticks, the lines and the money's counts the same on
// every tick and his right wrist the same wherever the row's share is 0; and the same drawing where the night is
// entered mid-move with nothing drawn before.
// NOT HELD, said here: the jacket has no panel that opens and lies on his body (MEASURED: the next shape 0 to 10 mm
// behind its face), so "behind its face" is inside his body's shape: his hand passes through the cloth's face. No
// pocket, no cloth moved. One seed. What a headset shows is UNKNOWN.
import * as THREE from "three";
import { beforeAll, describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree, type Tier } from "../src/scenes/men/nightwrists.tool";
import { JACKET_REACH, jacketReachShare, type JacketReachRow } from "../src/scenes/men/jacketreach";
import { TOP_UP_STEPS } from "../src/scenes/men/reach";
import { SEATS } from "../src/scenes/table/layout";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers(config);
/** Ticks between two steps of a man's body. */
const K = Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz));
const SEED = 1987;
const CLIP = "vince.action.top-up-his-money.1";
const [TOUCH] = TOP_UP_STEPS[CLIP]!;
/** The longest hunt for his first top up. MEASURED: world tick 68,462. */
const HUNT = 140_000;
/** Ticks read from the top up. MEASURED: his action ends 106 ticks after it, the line 120. */
const AFTER = 130;
/** A riding stack is no further than this from the middle of his palm, flat, metres (tests/men.topupmoney.test.ts holds 1 mm by its own reader). */
const PALM_MOST_M = 0.005;
/** The control: the jacket's shape is met no further than this from its own front point, mm. */
const CONTROL_MOST_MM = 60;
/** In the jacket: the middle of his palm is at least this far behind the jacket's first face from the eyes on the touch step, mm. MEASURED: IN_MEASURED. */
const IN_LEAST_MM = 40;
/** A hand's way in a tick, at most, mm (the lead's bar, B843 (2); src/scenes/men/reach.ts REACH.stepMostM). */
const STEP_MOST_MM = 60;
/** The player's eyes over his chair (src/scenes/table/layout.ts). */
const EYES = new THREE.Vector3(0, config.seat.eyeHeightM, SEATS.You.at[1]);

interface Row {
  at: number; action: string; since: number; until: number; name: string; step: number; as: string;
  /** His right wrist and the middle of his right palm from the jacket's front point (ManState.own.jacket), mm; null where he has no such point. */
  wristMm: number | null; palmMm: number | null;
  /** How far the wrist went from the tick before, mm. */
  wristStepMm: number;
  hidden: number; rides: number; lies: number; other: number;
  /** The furthest a riding stack is drawn from the middle of his palm, flat (the wad is a column under it), mm. */
  offPalmMm: number;
  /** The nearest drawn stack to the jacket's front point, mm. */
  stackJacketMm: number | null;
  /** From the player's eyes to each drawn stack: how many have the jacket's own shape before them, and how many have it anywhere on the line. */
  behindJacket: number; jacketOnLine: number; drawn: number;
  /** The first thing on the line from the eyes to the middle of the palm, and how far before the palm, mm. */
  first: string;
  /** The control: on the line from the eyes to the jacket's front point, how far the jacket's shape is met from that point, mm; null where it is not met. */
  controlMm: number | null;
  /** From the eyes: how far the middle of his palm is behind the jacket's first face on its line, mm (under 0: before it); null where the jacket is not on the line. And the least of the riding stacks' own. */
  palmBehindMm: number | null; stackBehindLeastMm: number | null;
  /** His left arm as drawn: the turns of upper_arm_L, forearm_L and hand_L in their parents (12 numbers) and his left wrist in the room, metres. And his right wrist in the room. */
  leftTurns: number[]; leftWrist: [number, number, number]; rightWrist: [number, number, number];
  /** Every stack of the top up as drawn: its id, its part (hidden, rides, lies, ...) and its place, metres. */
  stacks: { id: string; part: string; p: number[] }[];
}
interface Read { tier: Tier; tick: number; dollars: number; firstTonight: boolean; rows: Row[]; lines: { at: number; id: string; speaker: string; end: number }[]; meshes: string[] }
const reads: Partial<Record<Tier, Read>> = {};
/** The control: the same read with no row in jacketreach.ts for the clip. */
const controls: Partial<Record<Tier, Read>> = {};
/** The steps of the clip a night is entered on with nothing of the top up drawn before (the first: the step before the touch, his hand in the jacket). */
const ENTER_STEPS = [TOUCH - 1, TOUCH, TOUCH + 1, TOUCH + 4, TOUCH + 8] as const;
interface Entered { at: number; step: number; name: string; rightWrist: number[]; leftWrist: number[]; stacks: { id: string; part: string; p: number[] }[] }
const entered: Partial<Record<Tier, Entered[]>> = {};

/** The same night gone to without one drawing of his body; drawn then on the first tick of each of ENTER_STEPS only. */
const readEntered = async (tier: Tier): Promise<Entered[]> => {
  const seated = await seatThree(tier);
  try {
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never);
    const world = night.engine.world as World;
    let found = false;
    for (let i = 0; i < HUNT && !world.game.over && !found; i++) {
      night.engine.step(1);
      for (const e of world.game.happenings) if (e.kind === "man_tops_up" && e.man === "Vince") found = true;
    }
    if (!found) throw new Error(`no top up of Vince's in ${HUNT} ticks`);
    const t0 = world.tick;
    const root = seated.men.Vince.root;
    const bone = (name: string): THREE.Object3D => {
      let k: THREE.Object3D | null = null;
      root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === name) k = o; });
      if (!k) throw new Error(`Vince: no bone ${name}`);
      return k;
    };
    const right = bone("hand_R"), left = bone("hand_L");
    const out: Entered[] = [];
    for (const step of ENTER_STEPS) {
      for (let i = 0; i < AFTER && !(world.men.Vince.action === "top up" && world.tick - world.men.Vince.actionSince === step * K); i++) night.engine.step(1);
      const d = seated.men.Vince.drawAt(world, world.tick);
      root.updateMatrixWorld(true);
      const stacks = world.things.list.filter((t: Thing) => t.kind === "stack" && t.data.mvSeat === "Vince" && Number(t.data.mvFirst) >= t0 && t.data.mvKind === "top_up").map((t: Thing) => {
        const on = drawnOnMove(world, t, world.tick);
        return on?.hidden ? { id: String(t.id), part: "hidden", p: [] } : { id: String(t.id), part: on ? on.part : "lies", p: [...(on ? on.p : t.p)] };
      });
      out.push({ at: world.tick - t0, step: d.now?.step ?? -1, name: d.now?.name ?? "", rightWrist: right.getWorldPosition(new THREE.Vector3()).toArray(), leftWrist: left.getWorldPosition(new THREE.Vector3()).toArray(), stacks });
    }
    return out;
  } finally {
    seated.leave();
  }
};

const readTier = async (tier: Tier, without = false): Promise<Read> => {
  // The control's read: the same night with the jacket's row taken out of the table (the road is made on the first drawing of the top up).
  const table = JACKET_REACH as Record<string, JacketReachRow>;
  const row0 = table[CLIP]!;
  if (without) delete table[CLIP];
  const seated = await seatThree(tier);
  try {
    const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never);
    const world = night.engine.world as World;
    let found: { dollars: number; firstTonight: boolean } | null = null;
    for (let i = 0; i < HUNT && !world.game.over && !found; i++) {
      night.engine.step(1);
      for (const e of world.game.happenings) if (e.kind === "man_tops_up" && e.man === "Vince") found = { dollars: e.dollars, firstTonight: e.firstTonight };
    }
    if (!found) throw new Error(`no top up of Vince's in ${HUNT} ticks`);
    const out: Read = { tier, tick: world.tick, ...found, rows: [], lines: [], meshes: [] };
    const root = seated.men.Vince.root;
    const jacket: THREE.Object3D[] = [];
    root.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      out.meshes.push(o.name);
      if (/jacket/i.test(o.name)) jacket.push(o);
    });
    const bone = (name: string): THREE.Object3D => {
      let k: THREE.Object3D | null = null;
      root.traverse((o) => { if ((o as THREE.Bone).isBone && o.name === name) k = o; });
      if (!k) throw new Error(`Vince: no bone ${name}`);
      return k;
    };
    const wrist = bone("hand_R"), knuckle = bone("middle_1_R");
    const left = ["upper_arm_L", "forearm_L", "hand_L"].map(bone);
    const ray = new THREE.Raycaster();
    const was = new THREE.Vector3();
    for (let n = 0; n <= AFTER; n++) {
      if (n > 0) night.engine.step(1);
      for (const l of world.talk.started) out.lines.push({ at: world.tick - out.tick, id: l.lineId, speaker: l.speaker, end: l.endTick - out.tick });
      const s = world.men.Vince;
      const d = seated.men.Vince.drawAt(world, world.tick);
      root.updateMatrixWorld(true);
      const w = wrist.getWorldPosition(new THREE.Vector3());
      const palm = knuckle.getWorldPosition(new THREE.Vector3()).add(w).multiplyScalar(0.5);
      const j = s.own?.jacket ? new THREE.Vector3(...s.own.jacket) : null;
      const row: Row = {
        at: n, action: s.action, since: s.actionSince - out.tick, until: s.actionUntil - out.tick, name: d.now?.name ?? "", step: d.now?.step ?? -1, as: d.now?.as ?? "",
        wristMm: j ? w.distanceTo(j) * 1000 : null, palmMm: j ? palm.distanceTo(j) * 1000 : null, wristStepMm: n > 0 ? w.distanceTo(was) * 1000 : 0,
        hidden: 0, rides: 0, lies: 0, other: 0, offPalmMm: 0, stackJacketMm: null, behindJacket: 0, jacketOnLine: 0, drawn: 0, first: "", controlMm: null, palmBehindMm: null, stackBehindLeastMm: null, leftTurns: [], leftWrist: [0, 0, 0], rightWrist: [w.x, w.y, w.z], stacks: [],
      };
      was.copy(w);
      row.leftTurns = left.flatMap((b) => b.quaternion.toArray());
      row.leftWrist = left[2]!.getWorldPosition(new THREE.Vector3()).toArray() as [number, number, number];
      const stacks = world.things.list.filter((t: Thing) => t.kind === "stack" && t.data.mvSeat === "Vince" && Number(t.data.mvFirst) >= out.tick && t.data.mvKind === "top_up");
      // Read against the shapes on the first tick of each step only (a step is drawn the same on its ticks).
      const looks = d.now?.name === CLIP && (world.tick - s.actionSince) % K === 0;
      if (looks) {
        // The shapes' own bounds as posed on this step (a skinned shape's kept bounds are of another pose).
        root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (m.isSkinnedMesh) { m.computeBoundingSphere(); m.computeBoundingBox(); }
        });
        if (j) {
          ray.set(EYES, j.clone().sub(EYES).normalize());
          const hit = ray.intersectObjects(jacket, true)[0];
          row.controlMm = hit ? Math.abs(hit.distance - j.distanceTo(EYES)) * 1000 : null;
        }
      }
      for (const t of stacks) {
        const on = drawnOnMove(world, t, world.tick);
        if (on?.hidden) { row.hidden++; row.stacks.push({ id: String(t.id), part: "hidden", p: [] }); continue; }
        const part = on ? on.part : "lies";
        const p = new THREE.Vector3(...(on ? on.p : t.p));
        row.stacks.push({ id: String(t.id), part, p: p.toArray() });
        if (part === "rides") { row.rides++; row.offPalmMm = Math.max(row.offPalmMm, Math.hypot(p.x - palm.x, p.z - palm.z) * 1000); }
        else if (part === "lies" || part === "landed") row.lies++;
        else row.other++;
        if (j) row.stackJacketMm = Math.min(row.stackJacketMm ?? Infinity, p.distanceTo(j) * 1000);
        if (looks && part === "rides") {
          row.drawn++;
          const far = p.distanceTo(EYES);
          ray.set(EYES, p.clone().sub(EYES).normalize());
          const hits = ray.intersectObjects(jacket, true);
          if (hits.length > 0) row.jacketOnLine++;
          if (hits.some((h) => h.distance < far)) row.behindJacket++;
          const by = hits[0] ? (far - hits[0].distance) * 1000 : -Infinity;
          row.stackBehindLeastMm = Math.min(row.stackBehindLeastMm ?? Infinity, by);
        }
      }
      if (looks) {
        ray.set(EYES, palm.clone().sub(EYES).normalize());
        const hit = ray.intersectObject(root, true)[0];
        const face = ray.intersectObjects(jacket, true)[0];
        row.palmBehindMm = face ? (palm.distanceTo(EYES) - face.distance) * 1000 : null;
        row.first = hit ? `${hit.object.name} ${((palm.distanceTo(EYES) - hit.distance) * 1000).toFixed(0)} mm before it` : "nothing";
      }
      out.rows.push(row);
    }
    return out;
  } finally {
    seated.leave();
    table[CLIP] = row0;
  }
};

beforeAll(async () => {
  await readTheList();
  for (const tier of ["rough", "film"] as const) {
    reads[tier] = await readTier(tier);
    controls[tier] = await readTier(tier, true);
    entered[tier] = await readEntered(tier);
  }
}, 600_000);

const clipRows = (r: Read) => r.rows.filter((row) => row.name === CLIP && row.as === "PLAYS");
const stepsOf = (r: Read) => [...new Set(clipRows(r).map((row) => row.step))];
const onStep = (r: Read, step: number) => clipRows(r).filter((row) => row.step === step);

for (const tier of ["rough", "film"] as const) {
  describe(`A12.04, ${tier}: Vince tops up`, () => {
    const r = () => reads[tier]!;

    test("the game tops him up for the first time tonight, and he says A12.04 once, begun inside his top up", () => {
      const said = r().lines.filter((l) => l.id === "A12.04");
      const act = r().rows.find((row) => row.action === "top up")!;
      console.log(`MEASURED A12.04, ${tier}, seed ${SEED}: man_tops_up (${r().dollars} dollars) read at world tick ${r().tick}; his "top up" from +${act.since} to +${act.until}; lines in the ${AFTER} ticks after: ${r().lines.map((l) => `+${l.at} ${l.id} ${l.speaker} (to +${l.end})`).join(", ")}; his shapes: ${r().meshes.join(", ")}`);
      expect(r().firstTonight).toBe(true);
      expect(said.map((l) => l.speaker)).toEqual(["Vince"]);
      expect(said[0].at).toBeGreaterThanOrEqual(act.since);
      expect(said[0].at).toBeLessThan(act.until);
    });

    test("his body plays the top up's clip whole: every step from the first to the last, in order, each for its ticks", () => {
      const steps = stepsOf(r());
      const act = r().rows.find((row) => row.action === "top up")!;
      expect(steps).toEqual(Array.from({ length: steps.length }, (_, i) => i));
      expect(steps.length * K, "the clip's steps against his action's ticks").toBe(act.until - act.since);
      for (const step of steps) expect(onStep(r(), step).length, `ticks drawn on step ${step}`).toBe(K);
    });

    test("no stack of the top up is drawn before the touch step; from it every stack rides under his palm", () => {
      const stacks = Math.round(r().dollars / config.game.stackValue);
      const before = clipRows(r()).filter((row) => row.step < TOUCH);
      const touch = onStep(r(), TOUCH);
      console.log(`MEASURED A12.04 money, ${tier}: ${stacks} stacks; hidden on every tick before step ${TOUCH} (+${touch[0].at}); on it ${touch[0].rides} ride, the furthest ${touch[0].offPalmMm.toFixed(1)} mm from the middle of his palm`);
      for (const row of r().rows.filter((x) => x.at < touch[0].at)) expect([row.rides, row.lies, row.other], `+${row.at}: stacks drawn before the touch`).toEqual([0, 0, 0]);
      expect(before.length).toBe(TOUCH * K);
      for (const row of touch) {
        expect([row.hidden, row.rides], `+${row.at}`).toEqual([0, stacks]);
        expect(row.offPalmMm / 1000, `+${row.at}: a riding stack from the middle of his palm`).toBeLessThanOrEqual(PALM_MOST_M);
      }
      for (const row of clipRows(r()).filter((x) => x.step >= TOUCH)) expect(row.offPalmMm / 1000, `+${row.at}`).toBeLessThanOrEqual(PALM_MOST_M);
    });

    test("his right hand goes into the jacket: the middle of his palm is before the jacket's face on the clip's first step, behind it on the step before the touch and on the touch step, and no tick's way is over the bar", () => {
      const rows = clipRows(r());
      const first = onStep(r(), 0)[0], pre = onStep(r(), TOUCH - 1)[0], touch = onStep(r(), TOUCH)[0];
      const most = Math.max(...rows.map((row) => row.wristStepMm));
      const inSteps = stepsOf(r()).filter((s) => (onStep(r(), s)[0].palmBehindMm ?? -1) > 0);
      console.log(`MEASURED A12.04 hand, ${tier}: from the eyes the middle of his palm against the jacket's first face (over 0: behind it), mm, by step: ${stepsOf(r()).map((s) => `${s}:${onStep(r(), s)[0].palmBehindMm?.toFixed(0) ?? "none"}`).join(" ")}; behind it on steps ${inSteps.join(", ")}; his right wrist's longest way in a tick ${most.toFixed(1)} mm (at +${rows.find((row) => row.wristStepMm === most)!.at}, step ${rows.find((row) => row.wristStepMm === most)!.step}); the wrist from the jacket's front point on the touch step ${touch.wristMm?.toFixed(1)} mm`);
      expect(first.palmBehindMm === null || first.palmBehindMm < 0, "the clip's first step: his hand is not in the jacket").toBe(true);
      expect(pre.palmBehindMm, "the step before the touch").not.toBeNull();
      expect(pre.palmBehindMm!, "the step before the touch: behind the jacket's face, mm").toBeGreaterThan(0);
      expect(touch.palmBehindMm, "the touch step").not.toBeNull();
      expect(touch.palmBehindMm!, "the touch step: behind the jacket's face, mm").toBeGreaterThanOrEqual(IN_LEAST_MM);
      // one go in and one come out: the steps it is behind the face are one run, the touch step in it
      expect(inSteps, "the steps his palm is behind the jacket's face").toEqual(Array.from({ length: inSteps.length }, (_, i) => inSteps[0]! + i));
      expect(inSteps[inSteps.length - 1]!, "his hand is out of the jacket before the clip's last step").toBeLessThan(stepsOf(r()).length - 1);
      expect(most, "his right wrist's longest way in a tick, mm").toBeLessThanOrEqual(STEP_MOST_MM);
    });

    test("the money is first drawn behind the jacket's shape from the seat on the touch step, every stack of it, and comes out with his hand", () => {
      const stacks = Math.round(r().dollars / config.game.stackValue);
      const touch = onStep(r(), TOUCH)[0];
      const rows = clipRows(r()).filter((row) => row.drawn > 0);
      const out = rows.find((row) => row.step > TOUCH && row.behindJacket === 0);
      console.log(`MEASURED A12.04 inside, ${tier}: on the touch step (+${touch.at}) ${touch.behindJacket} of ${touch.drawn} riding stacks have the jacket's shape before them from the eyes, the least ${touch.stackBehindLeastMm?.toFixed(0)} mm behind its first face; riding stacks behind it by step: ${rows.map((row) => `${row.step}:${row.behindJacket}/${row.drawn}`).join(" ")}; the first step none is behind it: ${out ? out.step : "none"}; the first thing on the line to his palm on the touch step: ${touch.first}`);
      expect([touch.drawn, touch.behindJacket], "the touch step: riding stacks drawn, and behind the jacket's shape").toEqual([stacks, stacks]);
      expect(touch.stackBehindLeastMm!, "the touch step: the least any stack is behind the jacket's first face, mm").toBeGreaterThan(0);
      expect(out, "a later step with the money in his hand and none of it behind the jacket").toBeDefined();
      expect(out!.rides, "the money is still in his hand when it is out of the jacket").toBe(stacks);
    });

    test("against the same night without the jacket's row: his left arm and the fan's hand are drawn the same on every tick, and so are the game, the line and the money's counts", () => {
      const c = controls[tier]!;
      expect(c.rows.length).toBe(r().rows.length);
      let turn = 0, wristMm = 0;
      for (let i = 0; i < c.rows.length; i++) {
        const a = r().rows[i]!, b = c.rows[i]!;
        for (let j = 0; j < a.leftTurns.length; j++) turn = Math.max(turn, Math.abs(a.leftTurns[j]! - b.leftTurns[j]!));
        wristMm = Math.max(wristMm, Math.hypot(a.leftWrist[0] - b.leftWrist[0], a.leftWrist[1] - b.leftWrist[1], a.leftWrist[2] - b.leftWrist[2]) * 1000);
        expect([a.action, a.since, a.until, a.name, a.step, a.as, a.hidden, a.rides, a.lies, a.other], `+${a.at}`).toEqual([b.action, b.since, b.until, b.name, b.step, b.as, b.hidden, b.rides, b.lies, b.other]);
      }
      console.log(`MEASURED A12.04 left arm, ${tier}, over ${c.rows.length} ticks against the control: the turns of upper_arm_L, forearm_L, hand_L differ by ${turn.toExponential(1)} at most (a turn's number), his left wrist by ${wristMm.toFixed(4)} mm; his action, its ticks, the clip's step and the counts of the money hidden, riding, lying are the same on every tick; the lines the same`);
      expect(turn).toBeLessThanOrEqual(1e-9);
      expect(wristMm).toBeLessThanOrEqual(1e-4);
      expect(r().lines).toEqual(c.lines);
      expect([r().tick, r().dollars, r().firstTonight]).toEqual([c.tick, c.dollars, c.firstTonight]);
    });

    test("against the same night without the row: his right wrist is the carry's own wherever the row's share is 0, and on the control the hand and the money are before the jacket", () => {
      const c = controls[tier]!;
      const ct = c.rows.find((row) => row.name === CLIP && row.as === "PLAYS" && row.step === TOUCH)!;
      let sameMm = 0, moved = 0;
      const by: string[] = [];
      for (let i = 0; i < c.rows.length; i++) {
        const a = r().rows[i]!, b = c.rows[i]!;
        const off = Math.hypot(a.rightWrist[0] - b.rightWrist[0], a.rightWrist[1] - b.rightWrist[1], a.rightWrist[2] - b.rightWrist[2]) * 1000;
        const on = a.name === CLIP && a.as === "PLAYS";
        // The reach lays its road in over 4 steps before the touch (REACH.easeSteps), so the row is drawn from step TOUCH - 3.
        const has = on && a.step > TOUCH - 4 && jacketReachShare(CLIP, a.step) > 0;
        if (has) moved = Math.max(moved, off);
        else sameMm = Math.max(sameMm, off);
        if (on && (a.at - a.since) % K === 0 && off > 1e-3) by.push(`${a.step}:${off.toFixed(1)}`);
      }
      console.log(`MEASURED A12.04 release, ${tier}: his right wrist against the control, mm, on the steps it differs: ${by.join(" ")}; the most ${moved.toFixed(1)} mm; on every other tick of the ${c.rows.length} read ${sameMm.toFixed(4)} mm at most. The control on the touch step: the palm ${ct.palmBehindMm?.toFixed(0)} mm against the jacket's face (under 0: before it), ${ct.behindJacket} of ${ct.drawn} stacks behind it`);
      expect(sameMm, "where the row's share is 0 the wrist is the carry's, mm").toBeLessThanOrEqual(1e-3);
      expect(moved, "the row moves the wrist, mm").toBeGreaterThan(20);
      expect(ct.palmBehindMm === null || ct.palmBehindMm < 0, "the control: the palm is before the jacket's face").toBe(true);
      expect(ct.behindJacket, "the control: no stack behind the jacket").toBe(0);
    });

    test("entered on a tick with nothing of the top up drawn before (the step before the touch first, his hand in the jacket), his hands and every stack are drawn where the night drawn from its start has them", () => {
      const e = entered[tier]!;
      expect(e.map((x) => [x.name, x.step])).toEqual(ENTER_STEPS.map((st) => [CLIP, st]));
      let wristMm = 0, stackMm = 0, n = 0;
      for (const x of e) {
        const row = r().rows.find((y) => y.at === x.at)!;
        expect([row.name, row.step], `+${x.at}`).toEqual([x.name, x.step]);
        wristMm = Math.max(wristMm, Math.hypot(...x.rightWrist.map((v, i) => v - row.rightWrist[i]!)) * 1000, Math.hypot(...x.leftWrist.map((v, i) => v - row.leftWrist[i]!)) * 1000);
        expect(x.stacks.map((t) => [t.id, t.part]), `+${x.at}: every stack's part`).toEqual(row.stacks.map((t) => [t.id, t.part]));
        for (let i = 0; i < x.stacks.length; i++) {
          if (x.stacks[i]!.p.length === 0) continue;
          n++;
          stackMm = Math.max(stackMm, Math.hypot(...x.stacks[i]!.p.map((v, j) => v - row.stacks[i]!.p[j]!)) * 1000);
        }
      }
      console.log(`MEASURED A12.04 entered, ${tier}: drawn first on +${e[0]!.at} (step ${e[0]!.step}), then on ${e.slice(1).map((x) => `+${x.at} (step ${x.step})`).join(", ")} only; against the night drawn on every tick: his two wrists ${wristMm.toFixed(4)} mm apart at most, ${n} drawn stacks ${stackMm.toFixed(4)} mm at most, every stack's part the same`);
      expect(wristMm).toBeLessThanOrEqual(1e-3);
      expect(stackMm).toBeLessThanOrEqual(1e-3);
    });

    test("at the action's end every stack of the top up lies", () => {
      const stacks = Math.round(r().dollars / config.game.stackValue);
      const act = r().rows.find((row) => row.action === "top up")!;
      // On the first tick after the action all of them lie. MEASURED on b36a6909d: the ante of the next hand takes one
      // of them a tick later (its kind is then "ante", no top up's), so the read is on that one tick, and after it
      // none of the top up's is in the air again.
      const end = r().rows.find((row) => row.at === act.until + 1)!;
      expect([end.hidden, end.rides, end.other, end.lies]).toEqual([0, 0, 0, stacks]);
      for (const row of r().rows.filter((x) => x.at > act.until + 1)) expect([row.hidden, row.rides, row.other], `+${row.at}`).toEqual([0, 0, 0]);
    });

    test("the control: from the player's eyes the jacket's own shape is met at its front point on every step", () => {
      const rows = clipRows(r()).filter((row) => row.first);
      const off = rows.map((row) => row.controlMm);
      console.log(`MEASURED A12.04 control, ${tier}: on the line from the eyes to the jacket's front point the jacket's shape is met ${Math.min(...off.map((v) => v ?? Infinity)).toFixed(1)} to ${Math.max(...off.map((v) => v ?? Infinity)).toFixed(1)} mm from the point, on ${off.filter((v) => v !== null).length} of ${rows.length} steps`);
      expect(rows.length).toBe(stepsOf(r()).length);
      for (const row of rows) {
        expect(row.controlMm, `step ${row.step}: the jacket's shape on the line to its own front point`).not.toBeNull();
        // MEASURED 0.0 to 46.3 mm (film), 0.6 to 27.7 mm (rough): the point is a bone's, the cloth lies before it.
        expect(row.controlMm!, `step ${row.step}`).toBeLessThanOrEqual(CONTROL_MOST_MM);
      }
    });
  });
}
