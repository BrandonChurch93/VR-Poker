// B707 + B703 (2) + B1030 (2): Sal's sip look-ease (head/neck/shoulders eased out over grab-6..grab, nil
// grab..back, eased in over back..back+6; eyes keep their share), cut-sip carry-home in hand, and <= 0.30
// rad/step head-turn cap across three WHOLE nights (seeds 1987, 2, 3) with Sal and the table drawn.
// Each seed runs in sequential 22,500-tick parts continuing the same live night (B1251 (2)) so every part
// finishes well under 30,000 ms alone (and inside 60,000 ms under whole-suite contention) with zero wasted
// world re-stepping and identical hold/boundary/cut counts to a straight run.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal, SIP_LOOK_EASE_STEPS, sipLookWeight, type BuiltSal } from "../src/scenes/sal/built/man";
import { BEFORES_LONG_STEPS, BEFORES_MOST, BEFORES_STEPS, beforesAfterStart, spanGiven } from "../src/scenes/sal/puppet/system";
import { builtOnDisk, joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { headOf } from "../src/faces/head";
import { placeOf, TABLE } from "../src/scenes/table/layout";
import { kindOf } from "../src/scenes/table/kinds";
import { system as tableSystem } from "../src/scenes/table";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { createRandom } from "../src/core/random";
import { faceAt } from "../src/faces/face";
import { readTheList } from "../src/sound/testing/listread";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);

const GLASS_ROWS = glassSteps.performances as Readonly<
  Record<string, { grab: number; back: number; steps: number }>
>;

const frameAt = (tick: number): FrameInfo =>
  ({
    tick,
    dt: 1 / config.clock.tickHz,
    tier: "rough",
    view: "seat",
    camera: { position: [0, 1.35, 1.05], target: [0, 1.0, -0.45] },
    vr: false,
    sizes: { width: 640, height: 360 },
  }) as unknown as FrameInfo;

interface SeedPart {
  readonly label: string;
  readonly endTick: number | null;
}

const SEED_PARTS: ReadonlyArray<{ readonly seed: number; readonly parts: ReadonlyArray<SeedPart> }> = [
  {
    seed: 1987,
    parts: [
      { label: "ticks 0..22500", endTick: 22_500 },
      { label: "ticks 22500..45000", endTick: 45_000 },
      { label: "ticks 45000..67500", endTick: 67_500 },
      { label: "ticks 67500..90000", endTick: 90_000 },
      { label: "ticks 90000..end", endTick: null },
    ],
  },
  {
    seed: 2,
    parts: [
      { label: "ticks 0..22500", endTick: 22_500 },
      { label: "ticks 22500..45000", endTick: 45_000 },
      { label: "ticks 45000..end", endTick: null },
    ],
  },
  {
    seed: 3,
    parts: [
      { label: "ticks 0..22500", endTick: 22_500 },
      { label: "ticks 22500..45000", endTick: 45_000 },
      { label: "ticks 45000..67500", endTick: 67_500 },
      { label: "ticks 67500..90000", endTick: 90_000 },
      { label: "ticks 90000..end", endTick: null },
    ],
  },
];

interface SeedRunState {
  night: ReturnType<typeof startNight>;
  stillFace: ReturnType<typeof faceAt>;
  coasterRest: THREE.Vector3;
  prevHeadQ: THREE.Quaternion;
  curHeadQ: THREE.Quaternion;
  drawnHoldP: THREE.Vector3;
  drawnHoldQ: THREE.Quaternion;
  clipHoldP: THREE.Vector3;
  clipHoldQ: THREE.Quaternion;
  drawnMouth: THREE.Vector3;
  clipMouth: THREE.Vector3;
  prevGlassP: THREE.Vector3;
  curGlassP: THREE.Vector3;
  hasPrevHead: boolean;
  hasPrevGlass: boolean;
  lastAction: string;
  lastSince: number;
  stepCount: number;
  postSipTail: number;
  tableDraws: number;
  totalHold: number;
  totalBoundary: number;
  totalCut: number;
  maxWholeSipStepMm: number;
  maxCutStepMm: number;
}

describe("B707 + B703 (2): Sal sip look-ease, cut-sip carry-home, and <= 0.30 rad head turn", () => {
  built("eases look out over grab-6..grab, holds nil on grab..back, eases in over back..back+6, and keeps eyes on target", async () => {
    const man = await joinFromDisk("rough");
    seatSal(man, config);
    const w = emptyWorld(config, 2);
    const wide = structuredClone(faceAt({ man: "Sal", world: w, tick: 0, config }));
    wide.head = { yaw: (28 * Math.PI) / 180, pitch: (14 * Math.PI) / 180, roll: 0 };
    wide.shoulders = { yaw: (12 * Math.PI) / 180 };

    for (const [name, row] of Object.entries(GLASS_ROWS)) {
      expect(sipLookWeight(row.grab - SIP_LOOK_EASE_STEPS, row)).toBe(1);
      expect(sipLookWeight(row.grab - 3, row)).toBeGreaterThan(0);
      expect(sipLookWeight(row.grab - 3, row)).toBeLessThan(1);
      for (let s = row.grab; s <= row.back; s++) {
        expect(sipLookWeight(s, row), `${name}@${s}`).toBe(0);
      }
      expect(sipLookWeight(row.back + 3, row)).toBeGreaterThan(0);
      expect(sipLookWeight(row.back + 3, row)).toBeLessThan(1);
      expect(sipLookWeight(row.back + SIP_LOOK_EASE_STEPS, row)).toBe(1);

      const mid = Math.floor((row.grab + row.back) / 2);
      const shown = man.drawAt(w, 0, { play: { name, step: mid }, face: wide });
      expect(shown.look).toBe(0);
      expect(Math.abs(shown.face.eyes.left.yaw)).toBeGreaterThan(0.1);
    }
    man.dispose();
  });

  let sharedMan: BuiltSal | null = null;
  let sharedClipMan: BuiltSal | null = null;
  let tableReady = false;
  const seedRuns = new Map<number, SeedRunState>();

  beforeAll(async () => {
    if (!there) return;
    // The lead's B2713 (2), Dec 7, 2026: the three nights are played with the list read (as Sal's head's
    // builder did in a8a05bd70), so every spoken row has its sound's length and not its silent one.
    await readTheList();
    sharedMan = await joinFromDisk("rough");
    seatSal(sharedMan, config);
    sharedClipMan = await joinFromDisk("rough");
    seatSal(sharedClipMan, config);
    const tableScene = new THREE.Scene();
    const tableRoot = new THREE.Group();
    tableScene.add(tableRoot);
    tableScene.add(sharedMan.root);
    const ctx: Ctx = { config, random: createRandom(2), clock: clockNumbers(config) };
    const stage = {
      root: tableRoot,
      scene: tableScene,
      camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
      tier: "rough",
      standIn: (_id: string, o: THREE.Object3D) => o,
    } as Stage;
    await tableSystem.build!(stage, ctx);
    tableReady = true;
  });

  afterAll(() => {
    sharedMan?.dispose();
    sharedClipMan?.dispose();
    seedRuns.clear();
  });

  const getOrCreateRun = (seed: number): SeedRunState => {
    let run = seedRuns.get(seed);
    if (run) return run;
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const stillFace = structuredClone(faceAt({ man: "Sal", world, tick: 0, config }));
    stillFace.head = { yaw: 0, pitch: 0, roll: 0 };
    stillFace.shoulders = { yaw: 0 };
    stillFace.breath = { ...stillFace.breath, chest: 0 };
    const gAt = placeOf("glass.Sal").at;
    const gKind = kindOf("glass");
    run = {
      night,
      stillFace,
      coasterRest: new THREE.Vector3(gAt[0], TABLE.feltY + gKind.size[1] / 2, gAt[1]),
      prevHeadQ: new THREE.Quaternion(),
      curHeadQ: new THREE.Quaternion(),
      drawnHoldP: new THREE.Vector3(),
      drawnHoldQ: new THREE.Quaternion(),
      clipHoldP: new THREE.Vector3(),
      clipHoldQ: new THREE.Quaternion(),
      drawnMouth: new THREE.Vector3(),
      clipMouth: new THREE.Vector3(),
      prevGlassP: new THREE.Vector3(),
      curGlassP: new THREE.Vector3(),
      hasPrevHead: false,
      hasPrevGlass: false,
      lastAction: "",
      lastSince: -1,
      stepCount: 0,
      postSipTail: 0,
      tableDraws: 0,
      totalHold: 0,
      totalBoundary: 0,
      totalCut: 0,
      maxWholeSipStepMm: 0,
      maxCutStepMm: 0,
    };
    seedRuns.set(seed, run);
    return run;
  };

  for (const { seed, parts } of SEED_PARTS) {
    for (let partIndex = 0; partIndex < parts.length; partIndex++) {
      const part = parts[partIndex]!;
      const isLastPart = partIndex === parts.length - 1;
      built(
        `seed ${seed} ${part.label} (Sal + table drawn): hold <= 5 mm / 1 deg, mouth <= 2 mm, cut speed <= whole sip, max head step <= 0.30 rad`,
        async () => {
          const man = sharedMan!;
          const clipMan = sharedClipMan!;
          expect(tableReady).toBe(true);

          const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
          const run = getOrCreateRun(seed);
          const world = run.night.engine.world;

          let maxHeadRad = 0;
          let maxHoldMm = 0;
          let maxHoldDeg = 0;
          let maxMouthMm = 0;
          let partHold = 0;
          let partBoundary = 0;
          let partCut = 0;

          while (!world.game.over && (part.endTick === null || world.tick < part.endTick)) {
            run.night.engine.step(k);
            run.stepCount++;
            const sal = world.men.Sal;
            const isSipAction = sal.action === "sip";
            if (isSipAction) run.postSipTail = 90;
            else if (run.postSipTail > 0) run.postSipTail--;
            const actionChanged = sal.action !== run.lastAction || sal.actionSince !== run.lastSince;
            if (actionChanged) {
              run.lastAction = sal.action;
              run.lastSince = sal.actionSince;
            }
            const nearSip = isSipAction || run.postSipTail > 0;
            if (!nearSip && !actionChanged && run.stepCount % 16 !== 0) {
              run.hasPrevHead = false;
              continue;
            }

            const shown = man.drawAt(world, world.tick);
            man.head.root.getWorldQuaternion(run.curHeadQ);

            if (run.hasPrevHead) {
              const ang = run.prevHeadQ.angleTo(run.curHeadQ);
              if (ang > maxHeadRad) maxHeadRad = ang;
            }
            run.prevHeadQ.copy(run.curHeadQ);
            run.hasPrevHead = true;

            const row = shown.now.as === "PLAYS" ? GLASS_ROWS[shown.now.name] : undefined;
            const isHeld = Boolean(row && shown.now.step > row.grab && shown.now.step < row.back);
            const isBoundary = Boolean(row && (shown.now.step === row.grab || shown.now.step === row.back));
            const isCut = isHeld && sal.action !== "sip";

            if (isHeld || isBoundary) {
              man.body.holds.L.getWorldPosition(run.drawnHoldP);
              man.body.holds.L.getWorldQuaternion(run.drawnHoldQ);
              clipMan.drawAt(world, world.tick, { play: shown.now, face: run.stillFace });
              clipMan.body.holds.L.getWorldPosition(run.clipHoldP);
              clipMan.body.holds.L.getWorldQuaternion(run.clipHoldQ);

              const holdMm = run.drawnHoldP.distanceTo(run.clipHoldP) * 1000;
              const holdDeg = (run.drawnHoldQ.angleTo(run.clipHoldQ) * 180) / Math.PI;
              if (isBoundary) {
                partBoundary++;
                run.totalBoundary++;
                if (holdMm > maxHoldMm) maxHoldMm = holdMm;
                if (holdDeg > maxHoldDeg) maxHoldDeg = holdDeg;
              }
              if (isHeld) {
                partHold++;
                run.totalHold++;
                if (isCut) {
                  partCut++;
                  run.totalCut++;
                }
                run.drawnMouth.set(0, -0.055, 0.085).applyMatrix4(man.head.root.matrixWorld);
                run.clipMouth.set(0, -0.055, 0.085).applyMatrix4(clipMan.head.root.matrixWorld);
                const mouthMm = run.drawnMouth.distanceTo(run.clipMouth) * 1000;
                if (mouthMm > maxMouthMm) maxMouthMm = mouthMm;
              }
              if (run.tableDraws < 10) {
                tableSystem.draw!(world, frameAt(world.tick));
                run.tableDraws++;
              }
            }

            if (isHeld) {
              man.body.holds.L.getWorldPosition(run.curGlassP);
            } else {
              run.curGlassP.copy(run.coasterRest);
            }
            if (run.hasPrevGlass) {
              const stepMm = run.prevGlassP.distanceTo(run.curGlassP) * 1000;
              if (isCut) {
                if (stepMm > run.maxCutStepMm) run.maxCutStepMm = stepMm;
              } else if (isHeld) {
                if (stepMm > run.maxWholeSipStepMm) run.maxWholeSipStepMm = stepMm;
              }
            }
            run.prevGlassP.copy(run.curGlassP);
            run.hasPrevGlass = true;
          }

          console.log(
            `MEASURED seed=${seed} ${part.label} (endTick=${world.tick}, over=${world.game.over}): maxHeadRad=${maxHeadRad.toFixed(4)} maxHoldMm=${maxHoldMm.toFixed(3)} maxHoldDeg=${maxHoldDeg.toFixed(3)} maxMouthMm=${maxMouthMm.toFixed(3)} part(hold=${partHold} boundary=${partBoundary} cut=${partCut}) cum(hold=${run.totalHold} boundary=${run.totalBoundary} cut=${run.totalCut})`,
          );

          expect(maxHeadRad, `seed ${seed} ${part.label} max head turn per step (rad)`).toBeLessThanOrEqual(0.3);
          expect(maxHoldMm, `seed ${seed} ${part.label} max pick-up/set-down hold pos error (mm)`).toBeLessThanOrEqual(5);
          expect(maxHoldDeg, `seed ${seed} ${part.label} max pick-up/set-down hold angle error (deg)`).toBeLessThanOrEqual(1);
          expect(maxMouthMm, `seed ${seed} ${part.label} max held-step mouth pos error (mm)`).toBeLessThanOrEqual(2);
          if (isLastPart) {
            expect(world.game.over, `seed ${seed} reached night end`).toBe(true);
            // B1071 (2): per-night floors at half of today's whole-night counts rounded down
            // (today: seed 2 = 81/6/16, seed 3 = 231/15/54, seed 1987 = 353/22/79).
            // Seed 3's three floors counted again by the joiner on next20's last tree 4a9d9ac8 (the lead's
            // B2087 (4)) by the same rule, half of the night's counts rounded down: 196/14/25 gives 98/7/12 where
            // 115/7/27 stood. Seeds 2 and 1987 stay. Mover: the talk's 26f44378 (the join's merge a7c24d7b), which
            // moves seed 3's played night (it ends on tick 96,416 here where 96,388 stood). MEASURED by the joiner
            // by halving: 23e7abd1 (before that merge) reads hold 165, boundary 16, cut 30; a7c24d7b and 47464872
            // (the talk's 7f67aa38) read hold 196, boundary 14, cut 25. The bars of the row (5 mm, 1 deg, 2 mm,
            // 0.30 rad) are untouched.
            const floorBySeed: Record<number, { hold: number; boundary: number; cut: number }> = {
              2: { hold: 40, boundary: 3, cut: 8 },
              3: { hold: 98, boundary: 7, cut: 12 },
              1987: { hold: 176, boundary: 11, cut: 39 },
            };
            const floor = floorBySeed[seed]!;
            expect(run.totalHold, `seed ${seed} whole-night held-sip samples >= ${floor.hold}`).toBeGreaterThanOrEqual(
              floor.hold,
            );
            expect(
              run.totalBoundary,
              `seed ${seed} whole-night boundary samples >= ${floor.boundary}`,
            ).toBeGreaterThanOrEqual(floor.boundary);
            expect(run.totalCut, `seed ${seed} whole-night cut-sip samples >= ${floor.cut}`).toBeGreaterThanOrEqual(
              floor.cut,
            );
            if (run.totalCut > 0 && run.maxWholeSipStepMm > 0) {
              expect(
                run.maxCutStepMm,
                `seed ${seed} whole-night cut glass step <= fastest whole-sip tick`,
              ).toBeLessThanOrEqual(run.maxWholeSipStepMm + 1e-6);
            }
            seedRuns.delete(seed);
          }
        },
        60_000,
      );
    }
  }

  // The lead's B2476 (3), Dec 7, 2026: `befores` holds 16 starts at the most (`BEFORES_MOST`). By his B2622 (1)
  // the rule no longer throws where a 17th would have to be kept: it keeps the newest 16 and the oldest goes
  // (tests/scene.sal.befores-knocks). This row read how long the list ever is on the three nights: under 16.
  // The lead's B5479 (1), Dec 9, 2026: the bar becomes the thing itself. Donnie's own count (46 puppet steps,
  // src/scenes/donnie/character.ts) fills his list with starts of his business that carry nothing (seed 3: 16
  // at tick 52120, 19 with no most), so the length is not what an eye could see. What an eye could see is a
  // bone moved by a start that the most let go. So: the three nights are played again here; on every tick
  // each man's list is written a second time by the same rule with NO most (the row checks its own writing
  // against the game's wherever the game's list is not full); on every puppet step each built man (rough) is
  // drawn twice, by two men of his own, one handed the world as it stands and one handed his slice with the
  // lists of no most: both wrists, both holds and the head the same to 0.1 mm. The longest lists are
  // printed, not barred.
  // The lead's B5564 (1), (2) and B5570 (2), Dec 9, 2026: the game's entry carries the ticks its action was
  // given (`span`, the pace mend, tests/scene.sal.ended-pace) and a drawer reads it, so the row's own writing
  // carries the key too: by the puppet's own rule called from src (`spanGiven`), not written here a second
  // time and not copied from the game's entry. No number of the row moved; the compare is whole as it was.
  // Two choices, the men's scenes' builder's, left standing by the lead: (a) the rule is fed with the man's
  // slice as it stood after the tick BEFORE the start (this row sees a slice between ticks only); (b) the
  // night's first entry, written before this row's first step (the idle not yet begun, no span), is taken
  // as it stands. Printed: the starts read, the starts whose span is unlike the game's (barred: none) and
  // the entries with no span with their ticks (red if one falls after the row's first step).
  // The weakness of (a), named by Sal's scene's second builder and written here as words on the lead's
  // B5693 (5), Dec 9, 2026: the row knows a start by the game's `before` being a new object, and that test
  // holds only while the row reads the live engine's world; a world handed over as a copy between ticks
  // would read as a start on every tick.
  built(
    "no start the most (16) lets go moves a built man: three nights, each man drawn with the game's list and with no most, wrists, holds and head the same to 0.1 mm on every puppet step (rough)",
    async () => {
      type Before = { since: number; action: string; variant: number; span?: number };
      type Slice = { action: string; actionSince: number; actionUntil: number; before: Before | null; befores: Before[]; beforesLong: Before[] };
      interface Drawer { root: THREE.Object3D; bones: readonly THREE.Object3D[]; body: { holds: { L: THREE.Object3D; R: THREE.Object3D } }; drawAt(world: unknown, tick: number): unknown }
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const makeSal = async (): Promise<Drawer> => { const m = await joinFromDisk("rough"); seatSal(m, config); return m as unknown as Drawer; };
      const makeVince = async (): Promise<Drawer> => {
        const b = await parseGlb(repoPath("public", "assets", "men", "vince-body.rough.glb"));
        const h = await parseGlb(repoPath("public", "assets", "men", "vince-head.rough.glb"));
        const m = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head: headOf("Vince", "rough", h.scene), lines } as never);
        seatVince(m, config);
        return m as unknown as Drawer;
      };
      const makeDonnie = async (): Promise<Drawer> => {
        const b = await parseGlb(repoPath("public", "assets", "men", "donnie-body.rough.glb"));
        const h = await parseGlb(repoPath("public", "assets", "men", "donnie-head.rough.glb"));
        const m = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", "rough", h.scene), lines } as never);
        seatDonnie(m, config);
        return m as unknown as Drawer;
      };
      const MEN = [
        { name: "Sal", keep: SAL.beforesKeepSteps ?? BEFORES_STEPS, own: await makeSal(), bare: await makeSal() },
        { name: "Vince", keep: VINCE.beforesKeepSteps ?? BEFORES_STEPS, own: await makeVince(), bare: await makeVince() },
        { name: "Donnie", keep: DONNIE.beforesKeepSteps ?? BEFORES_STEPS, own: await makeDonnie(), bare: await makeDonnie() },
      ] as const;
      const POINTS = ["hand_R", "hand_L", "head", "hold R", "hold L"] as const;
      const pointsOf = (m: Drawer): THREE.Object3D[] => {
        const bone = (n: string): THREE.Object3D => { const o = m.bones.find((x) => x.name === n); if (!o) throw new Error(`no bone named ${n}`); return o; };
        return [bone("hand_R"), bone("hand_L"), bone("head"), m.body.holds.R, m.body.holds.L];
      };
      const at = MEN.map((m) => ({ own: pointsOf(m.own), bare: pointsOf(m.bare) }));
      const a = new THREE.Vector3();
      const b = new THREE.Vector3();
      // `beforesAfterStart` (src/scenes/sal/puppet/system.ts) with its one line of the most left out.
      const noMost = (starts: readonly Before[], T: number, keepSteps: number): Before[] => {
        const list: Before[] = [];
        let above = T;
        for (const s of starts) {
          list.push(s);
          if (above - s.since >= keepSteps * k) break;
          above = s.since;
        }
        return list;
      };
      const said: string[] = [];
      let startsRead = 0;
      let firstsRead = 0;
      const spanUnlike: string[] = [];
      const noSpan: string[] = [];
      const noSpanAfter: string[] = [];
      let worstMm = 0;
      let worstAt = "";
      let stepsDiffer = 0;
      let stepsDrawn = 0;
      for (const { seed } of SEED_PARTS) {
        const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
        const world = night.engine.world;
        // `taken` is the game's entry this row took last (the game writes another object at every start it
        // records); `since` and `until` are the man's slice as it stood after the tick before.
        const bare = MEN.map((m) => {
          const s = world.men[m.name] as unknown as Slice;
          return { list: [] as Before[], long: [] as Before[], taken: null as Before | null, since: s.actionSince, until: s.actionUntil, bitten: false, mostOwn: 0, mostBare: 0, tickBare: -1, differ: 0, mm: 0, mmAt: "" };
        });
        // One entry of the row's own writing, laid over its lists and held against the game's.
        const lay = (m: (typeof MEN)[number], i: number, own: Before, game: Before): void => {
          const s = world.men[m.name] as unknown as Slice;
          const sh = bare[i]!;
          sh.taken = game;
          startsRead++;
          if (own.span !== game.span) spanUnlike.push(`seed ${seed} ${m.name} tick ${world.tick} ("${game.action}" since ${game.since}): the game's ${game.span}, the rule's ${own.span}`);
          if (own.span === undefined) noSpan.push(`seed ${seed} ${m.name} tick ${world.tick} ("${own.action}" since ${own.since})`);
          const T = s.actionSince;
          sh.list = noMost([own, ...sh.list], T, m.keep);
          const long: Before[] = [];
          for (const x of [own, ...sh.long]) {
            long.push(x);
            if (long.length >= sh.list.length && T - x.since >= BEFORES_LONG_STEPS * k) break;
          }
          sh.long = long;
          // The row's own writing against the game's: the game's list is this one's newest BEFORES_MOST.
          expect(s.befores, `seed ${seed} ${m.name} tick ${world.tick}: the game's list is the newest ${BEFORES_MOST} of the list with no most`).toEqual(sh.list.slice(0, BEFORES_MOST));
          // The long list: the same, until the most first bites; from there the game's is the head of this one.
          if (sh.list.length > BEFORES_MOST) sh.bitten = true;
          expect(s.beforesLong, `seed ${seed} ${m.name} tick ${world.tick}: the long list`).toEqual(sh.bitten ? sh.long.slice(0, s.beforesLong.length) : sh.long);
          if (s.befores.length > sh.mostOwn) sh.mostOwn = s.befores.length;
          if (sh.list.length > sh.mostBare) { sh.mostBare = sh.list.length; sh.tickBare = world.tick; }
        };
        // (b): the night's first entry, written before this row's first step, as it stands.
        MEN.forEach((m, i) => {
          const s = world.men[m.name] as unknown as Slice;
          if (!s.before) return;
          firstsRead++;
          lay(m, i, { ...s.before }, s.before);
        });
        while (!world.game.over) {
          for (let n = 0; n < k && !world.game.over; n++) {
            night.engine.step(1);
            MEN.forEach((m, i) => {
              const s = world.men[m.name] as unknown as Slice;
              const sh = bare[i]!;
              // (a): the two numbers the rule is fed with are the slice's as it stood after the tick before.
              const since = sh.since;
              const until = sh.until;
              sh.since = s.actionSince;
              sh.until = s.actionUntil;
              if (!s.before || s.before === sh.taken) return;
              // The entry's span: the puppet's own rule, called, and never the game's entry's own key.
              const { span: _theGames, ...rest } = s.before;
              const own: Before = { ...rest, ...spanGiven(since, until) };
              if (own.span === undefined) noSpanAfter.push(`seed ${seed} ${m.name} tick ${world.tick} ("${own.action}" since ${own.since})`);
              lay(m, i, own, s.before);
            });
          }
          MEN.forEach((m, i) => {
            const s = world.men[m.name] as unknown as Slice;
            const sh = bare[i]!;
            const differs = sh.list.length !== s.befores.length || sh.long.length !== s.beforesLong.length;
            if (differs) { sh.differ++; stepsDiffer++; }
            m.own.drawAt(world, world.tick);
            m.own.root.updateMatrixWorld(true);
            m.bare.drawAt(differs ? { ...world, men: { ...world.men, [m.name]: { ...s, befores: sh.list, beforesLong: sh.long } } } : world, world.tick);
            m.bare.root.updateMatrixWorld(true);
            stepsDrawn++;
            for (let p = 0; p < POINTS.length; p++) {
              const mm = at[i]!.own[p]!.getWorldPosition(a).distanceTo(at[i]!.bare[p]!.getWorldPosition(b)) * 1000;
              if (mm > sh.mm) { sh.mm = mm; sh.mmAt = `${POINTS[p]} at tick ${world.tick}`; }
            }
          });
        }
        MEN.forEach((m, i) => {
          const sh = bare[i]!;
          said.push(`seed ${seed} ${m.name}: longest ${sh.mostOwn}, with no most ${sh.mostBare}${sh.mostBare > BEFORES_MOST ? ` (that length first at tick ${sh.tickBare})` : ""}, the two lists differ on ${sh.differ} puppet steps, the farthest apart ${sh.mm.toFixed(3)} mm${sh.mm > 0 ? ` (${sh.mmAt})` : ""}`);
          if (sh.mm > worstMm) { worstMm = sh.mm; worstAt = `seed ${seed} ${m.name} ${sh.mmAt}`; }
        });
      }
      console.log(
        `MEASURED the span of every entry of the row's own writing, by the puppet's rule (spanGiven) fed with the slice after the tick before the start: starts read ${startsRead} (${firstsRead} of them the nights' first entries, taken as they stand), the span unlike the game's on ${spanUnlike.length}${spanUnlike.length ? ` (the first: ${spanUnlike[0]})` : ""}; entries with no span ${noSpan.length}: ${noSpan.join("; ")}`,
      );
      console.log(`MEASURED befores, the three nights, every man drawn twice on every puppet step (rough; ${stepsDrawn} draws of two, the lists differing on ${stepsDiffer}); the most ${BEFORES_MOST}: ${said.join("; ")}`);
      expect(spanUnlike, "starts whose span by the rule is unlike the game's").toEqual([]);
      expect(noSpanAfter, "entries with no span written after the row's first step").toEqual([]);
      expect(worstMm, `the farthest a wrist, a hold or the head is drawn from where it is drawn with no most (${worstAt})`).toBeLessThanOrEqual(0.1);
    },
    900_000,
  );

  // B2622 (1): starts one puppet step apart, each begun inside the mix of the one before: 16 are kept, and
  // where a 17th would have to be kept the rule keeps the newest 16 (it threw there till B2622).
  it("the rule keeps 16 starts that fall inside each other's mix, and keeps the newest 16 where a 17th would have to be kept", () => {
    const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
    const T = 4000;
    const starts = (n: number): { since: number }[] => Array.from({ length: n }, (_, i) => ({ since: T - (i + 1) * k }));
    expect(BEFORES_MOST).toBe(16);
    expect(beforesAfterStart(starts(16), T, k).length).toBe(16);
    expect(() => beforesAfterStart(starts(17), T, k)).not.toThrow();
    expect(beforesAfterStart(starts(17), T, k)).toEqual(starts(17).slice(0, 16));
    expect(beforesAfterStart(starts(40), T, k)).toEqual(starts(40).slice(0, 16));
    // And a start that had run its 9 steps ends the chain: it is kept, nothing under it is.
    const whole = [{ since: T - 2 * k }, { since: T - (2 + BEFORES_STEPS) * k }, { since: T - 40 * k }];
    expect(beforesAfterStart(whole, T, k)).toEqual(whole.slice(0, 2));
    // Three starts inside each other's 9 steps, the newest begun 9 steps after the middle one: all three.
    const three = [{ since: T - 6 * k }, { since: T - 9 * k }, { since: T - 81 * k }];
    expect(beforesAfterStart(three, T, k)).toEqual(three);
  });
});
