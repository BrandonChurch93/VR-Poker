// B5498 (1), Dec 9, 2026 (the men's scenes' builder, on scratch; the file of the drawer is Sal's scene's builder's):
// an idle that cuts a sip on the sip's first steps, the sip itself begun out of an idle under 9 steps old.
// Found by a count of every begin of the nights of seeds 2, 1987 and 3 on ab14c7dc (B5459, B5475, B5486): seed
// 1987, tick 106,988: "deal the draw" variant 0 ends into the idle, the idle runs 5 steps, sip variant 2 starts
// and is cut by the idle on its step 1, the glass standing on the felt. Drawn there: his right hold 185.06 mm
// and his left 100.94 mm in one drawn step, hand_R 166.15 mm and hand_L 131.39 mm, with no mix drawn, and
// 0.66 mm the step after.
// Read in the drawer (src/scenes/sal/built/man.ts on ab14c7dc, lines 1434 to 1449): a start in the pose the one
// before held is not eased ("nothing to ease") unless the one before was itself still in its mix out of the one
// before it; that exception looks one entry down the list of starts and no further. Here two starts in a row
// are in the pose of the one before (the sip out of the idle; the idle out of the sip's step 0, which is the
// rest pose), and the idle two entries down was 4 steps into its mix out of "deal the draw": the stop at line
// 1449 ends the chain before it reaches the deal, and the half of the mix still to go lands in one step.
// tests/scene.sal.idle-start binds the start out of the young idle; nothing bound the cut after it.
//   Row 1. For every action that ends into the idle in those three nights (ENDED, the list of
//          tests/scene.sal.idle-start and of tests/scene.sal.plainchange row 7), the idle after it run 1 to 7
//          steps, then a sip of each variant begun with the glass standing on the felt and cut by the idle
//          after 1 step and after each step more while the idle's and the sip's steps together are under 9
//          (every such step is before the sip's grab: the earliest grab is step 12): at every drawn step from
//          the sip's last to START_STEPS into the idle, no wrist (`hand_R`, `hand_L`, in the room) and no hold
//          moves more than 60 mm, unless it moves no more than 60 mm farther than the same idle after the same
//          sip begun out of an idle long begun moves it in that step (drawn on a second body at the same
//          steps). The bar is row 6's of the cutters (B2170 (1)); no new number.
//   Row 2. The case of the night by its name ("deal the draw" variant 0, the idle 5 steps, sip variant 2 cut
//          on its step 1): the same bar, its four numbers printed.
// The state is written as the puppet writes it at the cut: `before` and `cutOf` name the sip, `befores` the sip,
// the idle and the ended action, `homing` the sip with its `cutAt`, `cut` true.
import * as THREE from "three";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";

const there = builtOnDisk("rough");
const built = it.skipIf(!there);
const MOST_MM = 60;
/** Drawn steps of the idle that are read: the mix's 9. */
const START_STEPS = 9;
/** The idle's ages at the sip's start, in puppet steps. */
const IDLE_STEPS: readonly number[] = [1, 2, 3, 4, 5, 6, 7];
/** The sip's variants. */
const SIPS: readonly number[] = [0, 1, 2];
/** The case of the night (seed 1987, tick 106,988). */
const NAMED = `"deal the draw" variant 0, the idle 5 steps, sip variant 2 cut on its step 1`;
/** Every action that ends into the idle in the nights of seeds 2, 1987 and 3 (the list of tests/scene.sal.idle-start). */
const ENDED: readonly { action: string; variant: number; steps: number }[] = [
  { action: "ante", variant: 0, steps: 13 },
  { action: "ante", variant: 1, steps: 13 },
  { action: "ante", variant: 2, steps: 13 },
  { action: "break a roll", variant: 0, steps: 13 },
  { action: "call", variant: 0, steps: 13 },
  { action: "call", variant: 1, steps: 13 },
  { action: "call", variant: 2, steps: 13 },
  { action: "call for the cards", variant: 0, steps: 13 },
  { action: "call the ante", variant: 0, steps: 6 },
  { action: "deal", variant: 0, steps: 72 },
  { action: "deal", variant: 1, steps: 72 },
  { action: "deal", variant: 2, steps: 72 },
  { action: "deal the draw", variant: 0, steps: 20 },
  { action: "dealer draws", variant: 0, steps: 20 },
  { action: "fold", variant: 0, steps: 12 },
  { action: "fold", variant: 1, steps: 12 },
  { action: "fold", variant: 2, steps: 12 },
  { action: "gather the cards", variant: 0, steps: 27 },
  { action: "knock", variant: 1, steps: 10 },
  { action: "knock", variant: 2, steps: 10 },
  { action: "laugh", variant: 2, steps: 24 },
  { action: "lean back", variant: 0, steps: 22 },
  { action: "lean back", variant: 1, steps: 22 },
  { action: "lean back", variant: 2, steps: 22 },
  { action: "lean in", variant: 0, steps: 15 },
  { action: "look at his cards", variant: 0, steps: 20 },
  { action: "look at his cards", variant: 1, steps: 20 },
  { action: "look at his cards", variant: 2, steps: 20 },
  { action: "match the keys", variant: 0, steps: 13 },
  { action: "nudge", variant: 0, steps: 12 },
  { action: "offer the keys hand", variant: 0, steps: 18 },
  { action: "puff his cigar", variant: 0, steps: 44 },
  { action: "puff his cigar", variant: 1, steps: 54 },
  { action: "puff his cigar", variant: 2, steps: 46 },
  { action: "pull in the pot", variant: 0, steps: 27 },
  { action: "pull in the pot", variant: 1, steps: 27 },
  { action: "pull in the pot", variant: 2, steps: 27 },
  { action: "push a bet", variant: 0, steps: 13 },
  { action: "push a bet", variant: 1, steps: 13 },
  { action: "push a bet", variant: 2, steps: 13 },
  { action: "push the pot", variant: 0, steps: 34 },
  { action: "raise", variant: 0, steps: 14 },
  { action: "raise", variant: 1, steps: 14 },
  { action: "raise", variant: 2, steps: 14 },
  { action: "read a hand", variant: 0, steps: 13 },
  { action: "show his cards", variant: 0, steps: 18 },
  { action: "show his cards", variant: 1, steps: 18 },
  { action: "show his cards", variant: 2, steps: 18 },
  { action: "shuffle", variant: 0, steps: 57 },
  { action: "shuffle", variant: 1, steps: 57 },
  { action: "shuffle", variant: 2, steps: 57 },
  { action: "square the deck", variant: 0, steps: 44 },
  { action: "take a fold", variant: 0, steps: 13 },
  { action: "take the keys", variant: 0, steps: 18 },
  { action: "wave it back", variant: 0, steps: 12 },
];

type Part = "hand_R" | "hand_L" | "hold R" | "hold L";
const PARTS: readonly Part[] = ["hand_R", "hand_L", "hold R", "hold L"];

interface Over {
  label: string;
  part: Part;
  mm: number;
  own: number;
  step: number;
}

describe("B5498 (1): an idle that cuts a sip on its first steps, the sip begun out of an idle under 9 steps old, the glass standing on the felt", () => {
  let man: BuiltSal | null = null;
  let plainMan: BuiltSal | null = null;

  beforeAll(async () => {
    if (!there) return;
    man = await joinFromDisk("rough");
    plainMan = await joinFromDisk("rough");
    seatSal(man, config);
    seatSal(plainMan, config);
  });

  afterAll(() => {
    man?.dispose();
    plainMan?.dispose();
  });

  interface Read {
    over: Over[];
    all: number;
    /** The named case's greatest step of each part on the tick of the cut. */
    named: Record<Part, number>;
  }
  let kept: Read | null = null;
  const read = (): Read => {
    if (kept) return kept;
    kept = ((): Read => {
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const world = emptyWorld(config, 2);
      const plainWorld = emptyWorld(config, 2);
      tableSystem.init(world, ctx);
      tableSystem.init(plainWorld, ctx);
      expect(world.things.list.some((t) => t.id === "glass.Sal" && t.where === "table"), "the glass stands on the felt").toBe(true);
      const partsOf = (m: BuiltSal): Record<Part, THREE.Object3D> => ({
        hand_R: m.root.getObjectByName("hand_R")!,
        hand_L: m.root.getObjectByName("hand_L")!,
        "hold R": m.body.holds.R as unknown as THREE.Object3D,
        "hold L": m.body.holds.L as unknown as THREE.Object3D,
      });
      const parts = partsOf(man!);
      const plainParts = partsOf(plainMan!);
      const vec = (): Record<Part, THREE.Vector3> => ({ hand_R: new THREE.Vector3(), hand_L: new THREE.Vector3(), "hold R": new THREE.Vector3(), "hold L": new THREE.Vector3() });
      const cur = vec();
      const prev = vec();
      const over: Over[] = [];
      const named: Record<Part, number> = { hand_R: 0, hand_L: 0, "hold R": 0, "hold L": 0 };
      let all = 0;
      const since = 2000;
      for (const sip of SIPS) {
        for (let sipSteps = 1; sipSteps <= 7; sipSteps++) {
          // The same idle after the same sip begun out of an idle long begun: what it moves each part in each step.
          const own: Record<Part, number[]> = { hand_R: [], hand_L: [], "hold R": [], "hold L": [] };
          {
            const sipAt = since + 4000;
            const cutAt = sipAt + sipSteps * k;
            const longIdle: Before = { action: "idle", variant: 0, since, line: null, lineSince: -1 };
            const sipB: Before = { action: "sip", variant: sip, since: sipAt, line: null, lineSince: -1 };
            for (let tick = cutAt - k; tick <= cutAt + START_STEPS * k; tick += k) {
              plainWorld.tick = tick;
              const ps = plainWorld.men.Sal as unknown as Record<string, unknown>;
              if (tick < cutAt) Object.assign(ps, { action: "sip", variant: sip, actionSince: sipAt, actionUntil: sipAt + 4000, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null });
              else Object.assign(ps, { action: "idle", variant: 0, actionSince: cutAt, actionUntil: cutAt + 4000, cut: true, cutOf: sipB, before: sipB, befores: [sipB, longIdle], homing: { ...sipB, cutAt } });
              plainMan!.drawAt(plainWorld, tick);
              for (const p of PARTS) {
                plainParts[p].getWorldPosition(cur[p]);
                if (tick >= cutAt) own[p].push(cur[p].distanceTo(prev[p]) * 1000);
                prev[p].copy(cur[p]);
              }
            }
          }
          for (const ended of ENDED) {
            for (const idleSteps of IDLE_STEPS) {
              if (idleSteps + sipSteps >= 9) continue;
              all++;
              const idleAt = since + ended.steps * k;
              const sipAt = idleAt + idleSteps * k;
              const cutAt = sipAt + sipSteps * k;
              const endedB: Before = { action: ended.action, variant: ended.variant, since, line: null, lineSince: -1 };
              const idleB: Before = { action: "idle", variant: 0, since: idleAt, line: null, lineSince: -1 };
              const sipB: Before = { action: "sip", variant: sip, since: sipAt, line: null, lineSince: -1 };
              const label = `"${ended.action}" variant ${ended.variant}, the idle ${idleSteps} steps, sip variant ${sip} cut on its step ${sipSteps}`;
              let hasPrev = false;
              for (let tick = cutAt - k; tick <= cutAt + START_STEPS * k; tick += k) {
                world.tick = tick;
                const s = world.men.Sal as unknown as Record<string, unknown>;
                if (tick < cutAt) Object.assign(s, { action: "sip", variant: sip, actionSince: sipAt, actionUntil: sipAt + 4000, cut: false, cutOf: null, before: idleB, befores: [idleB, endedB], homing: null });
                else Object.assign(s, { action: "idle", variant: 0, actionSince: cutAt, actionUntil: cutAt + 4000, cut: true, cutOf: sipB, before: sipB, befores: [sipB, idleB, endedB], homing: { ...sipB, cutAt } });
                man!.drawAt(world, tick);
                for (const p of PARTS) {
                  parts[p].getWorldPosition(cur[p]);
                  if (hasPrev) {
                    const mm = cur[p].distanceTo(prev[p]) * 1000;
                    const step = (tick - cutAt) / k;
                    const ownMm = own[p][step] ?? 0;
                    if (label === NAMED && step === 0) named[p] = mm;
                    if (mm > MOST_MM && mm > ownMm + MOST_MM) over.push({ label, part: p, mm, own: ownMm, step });
                  }
                  prev[p].copy(cur[p]);
                }
                hasPrev = true;
              }
            }
          }
        }
      }
      const sorted = over.slice().sort((a, b) => b.mm - b.own - (a.mm - a.own));
      const cuts = new Set(over.map((o) => o.label)).size;
      const by = PARTS.map((p) => `${p} in ${new Set(over.filter((o) => o.part === p).map((o) => o.label)).size}`).join(", ");
      const onTheTick = over.filter((o) => o.step === 0).length;
      console.log(
        `MEASURED an idle cutting a sip begun out of an idle under 9 steps old: ${cuts} of ${all} cuts with a step over ${MOST_MM} mm that is more than ${MOST_MM} mm over the plain cut's own (${over.length} steps, ${onTheTick} of them on the tick of the cut; ${by}); the largest: ${sorted.slice(0, 4).map(say).join("; ") || "none"}`,
      );
      console.log(`MEASURED the case of the night, ${NAMED}, on the tick of the cut: ${PARTS.map((p) => `${p} ${named[p].toFixed(2)} mm`).join(", ")}`);
      return { over: sorted, all, named };
    })();
    return kept;
  };
  const say = (o: Over): string => `${o.label}, ${o.part} ${o.mm.toFixed(1)} mm (the plain cut's own ${o.own.toFixed(1)} mm) in the idle's step ${o.step}`;
  const cutsOf = (part: Part): number => new Set(read().over.filter((o) => o.part === part).map((o) => o.label)).size;
  const worstOf = (part: Part): string =>
    read()
      .over.filter((o) => o.part === part)
      .slice(0, 6)
      .map(say)
      .join("; ");
  const clause = `it does not move over ${MOST_MM} mm in a drawn step and more than ${MOST_MM} mm over the plain cut's own`;
  /** 55 ended actions, 3 sips, 28 pairs of the idle's and the sip's steps under 9 together. */
  const allRead = (): void => expect(read().all, "cuts read").toBe(ENDED.length * SIPS.length * 28);

  for (const part of PARTS) {
    const whose = part === "hand_R" ? "right wrist" : part === "hand_L" ? "left wrist" : part === "hold R" ? "right hold" : "left hold";
    built(
      `row 1, his ${whose}: where the idle cuts a sip on its first steps and the sip began out of an idle under 9 steps old, ${clause}`,
      () => {
        allRead();
        expect(cutsOf(part), `cuts with a step of ${part} over the bar: ${worstOf(part)}`).toBe(0);
      },
      600_000,
    );
  }
  built(
    `row 2, the case of the night (seed 1987, tick 106,988: ${NAMED}): no wrist and no hold moves over ${MOST_MM} mm on the tick of the cut`,
    () => {
      allRead();
      const n = read().named;
      const said = PARTS.map((p) => `${p} ${n[p].toFixed(2)} mm`).join(", ");
      for (const p of PARTS) expect(n[p], `${p} on the tick of the cut (${said}; the night drew hold R 185.06, hold L 100.94, hand_R 166.15, hand_L 131.39 mm on ab14c7dc)`).toBeLessThanOrEqual(MOST_MM);
    },
    600_000,
  );
  built(
    `row 3 (B5516 (2)), by name: after "lean back" variant 2, the idle 1 step, a sip cut on its step 1 by the idle: his right hold moves no step over ${MOST_MM} mm and more than ${MOST_MM} mm over the plain cut's own`,
    () => {
      allRead();
      const its = read().over.filter((o) => o.part === "hold R" && o.label.startsWith(`"lean back" variant 2, the idle 1 steps`));
      expect(its.length, `steps over the bar: ${its.map(say).join("; ")} (63.7 and 63.2 mm in the idle's steps 4 and 5 on 20df2b6b)`).toBe(0);
    },
    600_000,
  );
});
