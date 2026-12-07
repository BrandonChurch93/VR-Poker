// B2066 + B2077: Sal's wrists across the end of an action that has no clip, inside the walk home of a
// cut sip. Over the played night of seed 3 on the rough tier (the road of tests/scene.sal.b707-sip-look:
// `startNight`, the built man from disk, `drawAt(world, world.tick)` on every puppet step), no wrist
// (`hand_L`, `hand_R`, in the room) moves more than 60 mm in one drawn step (4 ticks) on the step where
// an action without a clip (one the body's file holds no performance for, drawn as the home pose) ends
// within WALK_HOME_STEPS puppet steps of a cut sip.
// Found by the men's builder (seed 3, "take a fold" over a cut sal.action.sip.2: R 320.5 mm, L 180.1 mm).
// The night runs in sequential 22,500-tick parts continuing the same live night, as b707 does.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import glassSteps from "../src/scenes/sal/built/glass.json";
import { seatSal, TRANSITION_BLEND_STEPS, type BuiltSal } from "../src/scenes/sal/built/man";
import { actFor, playedFor } from "../src/scenes/sal/built/played";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);

const GLASS_ROWS = glassSteps.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;
/** The longest a cut sip can be on its way home: its longest performance, and the ease after it. */
const WALK_HOME_STEPS = Math.max(...Object.values(GLASS_ROWS).map((r) => r.steps)) + TRANSITION_BLEND_STEPS;
const MOST_MM = 60;
const SEED = 3;

interface Part {
  readonly label: string;
  readonly endTick: number | null;
}
const PARTS: readonly Part[] = [
  { label: "ticks 0..22500", endTick: 22_500 },
  { label: "ticks 22500..45000", endTick: 45_000 },
  { label: "ticks 45000..67500", endTick: 67_500 },
  { label: "ticks 67500..90000", endTick: 90_000 },
  { label: "ticks 90000..end", endTick: null },
];

interface Start {
  action: string;
  variant: number;
  actionSince: number;
  lineId: string | null;
  lineSince: number;
  lastLineId: string | null;
}
interface Case {
  tick: number;
  ended: string;
  endedSince: number;
  sip: string;
  sipCutAt: number;
  before: string;
  now: string;
  mmR: number;
  mmL: number;
  fromR: string;
  toR: string;
}

const at = (v: THREE.Vector3): string => `(${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)})`;

describe("B2066 + B2077: Sal's wrists where an action without a clip ends inside a cut sip's walk home", () => {
  let man: BuiltSal | null = null;
  let night: ReturnType<typeof startNight> | null = null;
  let handR: THREE.Object3D | null = null;
  let handL: THREE.Object3D | null = null;
  // The run's own state, carried from one part of the night to the next.
  let last: Start | null = null;
  let walkLeft = 0; // puppet steps left of the newest cut sip's longest walk home
  let sip = "";
  let sipCutAt = -1;
  let hasPrev = false;
  let prevShown = "";
  const prevR = new THREE.Vector3();
  const prevL = new THREE.Vector3();
  const curR = new THREE.Vector3();
  const curL = new THREE.Vector3();
  const cases: Case[] = [];
  let cutSips = 0;

  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("rough");
    seatSal(man, config);
    handR = man.root.getObjectByName("hand_R") ?? null;
    handL = man.root.getObjectByName("hand_L") ?? null;
    night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
  });

  afterAll(() => {
    man?.dispose();
  });

  for (let partIndex = 0; partIndex < PARTS.length; partIndex++) {
    const part = PARTS[partIndex]!;
    const isLastPart = partIndex === PARTS.length - 1;
    built(
      `seed ${SEED} ${part.label}: no wrist moves over ${MOST_MM} mm in the drawn step where a clip-less action ends inside a cut sip's walk home`,
      () => {
        expect(handR, "the body has a bone hand_R").not.toBeNull();
        expect(handL, "the body has a bone hand_L").not.toBeNull();
        const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
        const world = night!.engine.world;
        const partCases: Case[] = [];

        while (!world.game.over && (part.endTick === null || world.tick < part.endTick)) {
          night!.engine.step(k);
          const sal = world.men.Sal;
          const started = last === null || sal.action !== last.action || sal.actionSince !== last.actionSince;
          const ended = started ? last : null;
          if (started) {
            if (sal.cut && sal.cutOf?.action === "sip") {
              cutSips++;
              walkLeft = WALK_HOME_STEPS;
              sip = playedFor("sip", sal.cutOf.variant, man!.names).name ?? "sip (no performance)";
              sipCutAt = sal.actionSince;
              hasPrev = false;
            }
            last = {
              action: sal.action,
              variant: sal.variant,
              actionSince: sal.actionSince,
              lineId: sal.lineId ?? null,
              lineSince: sal.lineSince,
              lastLineId: sal.lastLineId ?? null,
            };
          }
          if (walkLeft <= 0) {
            hasPrev = false;
            continue;
          }
          walkLeft--;

          const shown = man!.drawAt(world, world.tick);
          handR!.getWorldPosition(curR);
          handL!.getWorldPosition(curL);
          const shownNow = `${shown.now.name}@${shown.now.step} ${shown.now.as}`;
          if (hasPrev && ended !== null && ended.action !== "idle") {
            const clip = actFor(ended, k, man!.names) ?? playedFor(ended.action, ended.variant, man!.names).name;
            if (clip === null) {
              partCases.push({
                tick: world.tick,
                ended: `${ended.action} (variant ${ended.variant})`,
                endedSince: ended.actionSince,
                sip,
                sipCutAt,
                before: prevShown,
                now: shownNow,
                mmR: prevR.distanceTo(curR) * 1000,
                mmL: prevL.distanceTo(curL) * 1000,
                fromR: at(prevR),
                toR: at(curR),
              });
            }
          }
          prevR.copy(curR);
          prevL.copy(curL);
          prevShown = shownNow;
          hasPrev = true;
        }

        for (const c of partCases) {
          console.log(
            `MEASURED seed=${SEED} tick=${c.tick}: "${c.ended}" (since ${c.endedSince}) ended ${(c.tick - c.sipCutAt) / k} steps after ${c.sip} was cut at ${c.sipCutAt}; shown before ${c.before}, now ${c.now}; hand_R ${c.mmR.toFixed(1)} mm ${c.fromR} -> ${c.toR}; hand_L ${c.mmL.toFixed(1)} mm`,
          );
        }
        cases.push(...partCases);
        console.log(
          `MEASURED seed=${SEED} ${part.label} (endTick=${world.tick}, over=${world.game.over}): cases=${partCases.length} cum(cases=${cases.length} cutSips=${cutSips})`,
        );

        for (const c of partCases) {
          expect(c.mmR, `seed ${SEED} tick ${c.tick} hand_R step (mm) at the end of "${c.ended}" after cut ${c.sip}`).toBeLessThanOrEqual(MOST_MM);
          expect(c.mmL, `seed ${SEED} tick ${c.tick} hand_L step (mm) at the end of "${c.ended}" after cut ${c.sip}`).toBeLessThanOrEqual(MOST_MM);
        }
        if (isLastPart) {
          expect(world.game.over, `seed ${SEED} reached night end`).toBe(true);
          expect(cases.length, `seed ${SEED} whole night: clip-less actions that ended inside a cut sip's walk home`).toBeGreaterThanOrEqual(1);
        }
      },
      60_000,
    );
  }
});
