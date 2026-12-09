// SAL'S HEAD ON THE STEP HIS LAUGH IS STOPPED UNDER B2.r01 (the lead's B4560 (3), Dec 8, 2026: "Then one row red
// first with the bar that Sal's second's row already holds for the head's turn in one step (no new number...). The
// mend is named after the cause.")
//
// The largest of the stops read over the laugh table and five nights (kit/notes/men-stop-headstep on
// agent/men-roadb-line, 2f0e13a2): Sal's own row B2.r01, his laugh (the clip sal.action.laugh.2) on its step 11
// when the puppet stops it by the row's beats, 48 ticks before the run's end. The harness is the one of
// tests/scene.sal.laugh-stop-headstep.test.ts (Sal's scene's second, 73be8a00e, which reads F1.04): a night that
// waits for the player's move comes to rest, the row is said, the puppet itself begins and stops the laugh; nothing
// is written on his slice by hand. What is read: the turn of body.mount in the room, drawn on every tick, compared
// on every puppet step, to 6 steps after the row.
//
// THE BAR IS NOT NEW: 0.30 rad a drawn puppet step, the lead's B1959 (3); it is BAR_RAD of that file and
// HEAD_STEP_MOST_RAD of tests/men.laughover.test.ts.
//
// The row prints the same step drawn with `laughOver: false` beside it (what the laid-over laugh adds).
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
const ROW = "B2.r01";
const SEED = 5;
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

/** The row said to Sal at rest, drawn on every tick; the mount's turn on every puppet step to 6 steps after the row. */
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

describe(`Sal's head on the step his laugh is stopped under ${ROW}`, () => {
  it(`rough, seed ${SEED}: ${ROW} said by Sal at rest, the puppet stops his laugh inside a run: no drawn puppet step of his head over ${BAR_RAD} rad to the row's end`, async () => {
    const sal = await joinFromDisk("rough");
    seatSal(sal, config);
    const whole = readRow(sal, SEED, true);
    const alone = readRow(sal, SEED, false);
    const most = mostOf(whole.steps);
    const same = alone.steps.find((s) => s.t === most.t);
    console.log(
      `MEASURED B4560 (3) rough seed ${SEED} ${ROW}: the most ${most.rad.toFixed(4)} rad (${lineOf(most)}), bar ${BAR_RAD}; the laugh stopped on the row's tick ${whole.stop?.t} (variant ${whole.stop?.variant}, ${whole.stop?.early} ticks before the run's end); ` +
        `the same step without the laugh laid over ${same?.rad.toFixed(4)} rad; the most without it ${mostOf(alone.steps).rad.toFixed(4)} (${lineOf(mostOf(alone.steps))}); steps over 0.20 rad: ${whole.steps.filter((s) => s.rad > 0.2).map(lineOf).join(" | ")}`,
    );
    // The event is the one meant: the puppet stopped a run of the laugh before the run's own end, under the row.
    expect(whole.stop, "the puppet stopped the laugh under the row").not.toBeNull();
    expect(whole.stop!.early, "the run was stopped before its own end").toBeGreaterThan(0);
    expect(most.rad, `rough seed ${SEED}: ${lineOf(most)}`).toBeLessThanOrEqual(BAR_RAD);
  }, 120_000);
});
