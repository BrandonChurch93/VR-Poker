// SAL'S HEAD ON THE STEP HIS LAUGH IS STOPPED BY THE ROW'S BEATS (the lead's B4342 (4), Dec 8, 2026: "Sal's head
// steps 0.3030 rad at tick 57712 in tests/men.headcost's reading (12 steps over 0.20 rad). A row seen red first;
// no mend before the print says which part writes it.")
//
// The find is the holds' builder's (night.first seed 2, the film man, the list read; his head's mount turns
// 0.3030 rad between ticks 57708 and 57712). There Sal says his own row F1.04 (a sound, 213 ticks, beats 15 to
// 178) from tick 57527; his second run of the laugh (variant 1, the clip sal.action.laugh.2) is on its step 18
// when the puppet stops the laugh by the row's beats (src/scenes/men/laughs.ts: stopAt = the last beat 178 + 5 =
// 183, the first puppet step at or after it is the row's tick 185), 20 ticks before that run's own end.
//
// These rows make the same event without walking 57,712 ticks of a night: a night that waits for the player's
// move comes to rest, F1.04 is said to Sal, and the puppet itself begins and stops his laugh. Nothing is written
// on his slice by hand. MEASURED (this file, Dec 8): seeds 1987 and 3 give the same step as the night, 0.3030 rad
// on the row's tick 185, the film man and the rough man alike (seeds 2, 5 and 9 pick other runs: 0.1541 to
// 0.2055 rad).
//
// The bar is not new: 0.30 rad a drawn puppet step, the lead's B1959 (3) (tests/faces.sal-laugh-pitch-ease.test.ts
// BAR_RAD) and tests/men.laughover.test.ts HEAD_STEP_MOST_RAD. What is read: the turn of body.mount in the room
// (the holds' builder's reading), drawn on every tick, compared on every puppet step.
//
// Each row prints the two parts of the step: the same night drawn with `laughOver: false` (the laugh laid over
// his rest left out; what stays is the face's own head pitch let go on the stop), and the difference.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { gameSystem } from "../src/game/system";
import { laidSizeOf } from "../src/scenes/men/laughover";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const ROW = "F1.04";
/** The lead's B1959 (3): no drawn puppet step of his head over this. */
const BAR_RAD = 0.3;
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);

/** A night that waits for the player's move, stepped until nobody speaks and no action of the game runs for 180 ticks. */
const nightAtRest = (seed: number) => {
  const talk = talkJoin({ lineSeconds: manifestSeconds });
  const game = gameSystem({ hook: talk.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
  const engine = createEngine({ seed, mode: "capture", preset: "night.first", config, systems, autoplay: false });
  const w = engine.world;
  let still = 0;
  for (let i = 0; i < 40_000 && still < 180; i++) {
    engine.step(1);
    const T = w.tick;
    const busy = w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) || w.talk.coming.some((l) => l.cutTick === null) || (["Sal", "Vince", "Donnie"] as const).some((m) => safeActionOf(w.men[m].action).kind === "game");
    still = busy ? 0 : still + 1;
  }
  expect(still, "the night came to rest").toBe(180);
  return { engine, w };
};

interface Step {
  /** Ticks since the row's first tick. */
  t: number;
  rad: number;
  clip: string;
  action: string;
  variant: number;
  laid: number;
}
interface Read {
  steps: Step[];
  /** The step the puppet stopped the laugh on: his action is idle, the laugh is in `before`, the row still sounds. */
  stop: { t: number; variant: number; early: number } | null;
}

type Man = Awaited<ReturnType<typeof joinFromDisk>>;

/** F1.04 said to Sal at rest, drawn on every tick; the mount's turn on every puppet step to 6 steps after the row. */
const readRow = (sal: Man, seed: number, laughOver: boolean): Read => {
  const { engine, w } = nightAtRest(seed);
  const m = w.men.Sal;
  expect(sayLine(w, ROW), `${ROW} is said`).toBe(true);
  const steps: Step[] = [];
  let stop: Read["stop"] = null;
  let was: THREE.Quaternion | null = null, said = false, laughUntil = 0;
  for (let i = 0; i < 600; i++) {
    const wasLaughing = m.action === "laugh" && m.lineId === ROW;
    if (wasLaughing) laughUntil = m.actionUntil;
    engine.step(1);
    if (m.lineId === ROW) said = true;
    if (stop === null && wasLaughing && m.action === "idle" && m.lineId === ROW && m.before?.action === "laugh") stop = { t: w.tick - m.lineSince, variant: m.before.variant, early: laughUntil - w.tick };
    const shown = laughOver ? sal.drawAt(w as never, w.tick) : sal.drawAt(w as never, w.tick, { laughOver: false });
    if (w.tick % K !== 0) continue;
    sal.root.updateMatrixWorld(true);
    const q = sal.body.mount.getWorldQuaternion(new THREE.Quaternion());
    if (was !== null && said) steps.push({ t: w.tick - m.lineSince, rad: was.angleTo(q), clip: `${shown.now.name.replace("sal.action.", "")}.${shown.now.step}`, action: m.action, variant: m.variant, laid: laidSizeOf(sal.root) });
    was = q;
    if (said && m.lineId === null && w.tick > m.lineUntil + 6 * K) break;
  }
  expect(said, `Sal says ${ROW}`).toBe(true);
  return { steps, stop };
};

const mostOf = (steps: readonly Step[]): Step => steps.reduce((a, b) => (b.rad > a.rad ? b : a));
const lineOf = (s: Step): string => `+${s.t} ${s.clip} "${s.action}" v${s.variant} laid ${s.laid.toFixed(2)}: ${s.rad.toFixed(4)}`;

describe(`Sal's head on the step his laugh is stopped by the beats of ${ROW}`, () => {
  for (const tier of ["film", "rough"] as const) {
    for (const seed of [1987, 3]) {
      it(`${tier}, seed ${seed}: ${ROW} said to Sal at rest, the puppet stops his laugh inside a run: no drawn puppet step of his head over ${BAR_RAD} rad to the row's end`, async () => {
        const sal = await joinFromDisk(tier);
        seatSal(sal, config);
        const whole = readRow(sal, seed, true);
        const alone = readRow(sal, seed, false);
        const most = mostOf(whole.steps);
        const same = alone.steps.find((s) => s.t === most.t);
        const over20 = whole.steps.filter((s) => s.rad > 0.2);
        console.log(
          `MEASURED B4342 (4) ${tier} seed ${seed} ${ROW}: the most ${most.rad.toFixed(4)} rad (${lineOf(most)}), bar ${BAR_RAD}; the laugh stopped on the row's tick ${whole.stop?.t} (variant ${whole.stop?.variant}, ${whole.stop?.early} ticks before the run's end); ` +
            `the same step without the laugh laid over ${same?.rad.toFixed(4)} rad, so the laid-over laugh adds ${(most.rad - (same?.rad ?? 0)).toFixed(4)}; the most without it ${mostOf(alone.steps).rad.toFixed(4)} (${lineOf(mostOf(alone.steps))}); ` +
            `steps over 0.20 rad: ${over20.length} (${over20.map(lineOf).join(" | ")}); steps over 0.08 rad after the stop: ${whole.steps.filter((s) => whole.stop !== null && s.t > whole.stop.t && s.rad > 0.08).map(lineOf).join(" | ")}`,
        );
        // The event is the one meant: the puppet stopped a run of the laugh before the run's own end, under the row.
        expect(whole.stop, "the puppet stopped the laugh under the row").not.toBeNull();
        expect(whole.stop!.early, "the run was stopped before its own end").toBeGreaterThan(0);
        expect(most.rad, `${tier} seed ${seed}: ${lineOf(most)}`).toBeLessThanOrEqual(BAR_RAD);
      });
    }
  }
});
