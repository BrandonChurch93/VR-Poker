// A MEASURE of the engine's ninth owner (Dec 2, 2026). Not read by the game or by any test.
// npx tsx src/capture/testing/looktick.ts <out folder> [seeds] [review]: every tick of a night, what the look gives for each man, as lines of numbers.
//
// THE LOOK BY THE TICK (the lead's ask of 5:50 PM MT for the naming of join 32; the manager's M92). A whole
// night with `startNight`, or the review hand; nothing is drawn. On every tick, for each man, it calls
// `lookAtTick` of src/faces/live.ts with his slice and his seat (the seat of tests/faces.look.night.test.ts:
// the plain seated head, the frame's forward, up) and writes one line: the tick, the man, where he looks,
// the tick this look began, the tick the look before began and where it looked, then the head's yaw and
// pitch, the shoulders' yaw, the left eye's yaw and pitch and the right eye's, in radians; then the angle the
// stand-in's own head and eyes (pose.ts: `facing`, `eyes`, which draw.ts turns them by) turned since the tick
// before, the same for the two aims alone (from his head to the head's point and to the eyes' point), and
// the look's variant.
// It also counts, with `poseOf`, how far a hand or the head moves on a tick that is not a puppet step.
// The lines are read by a scratch script that is not in git. About 20 s a night.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import type { ManName } from "../../game/events";
import { HEAD_NUMBERS_STATED, liveOf, lookAtTick } from "../../faces";
import type { FaceWorld, Seat } from "../../faces";
import { CHARACTERS, MEN } from "../../scenes/sal/puppet/api";
import { frameOf, headPointNow, plainSeatedHead, poseOf } from "../../scenes/sal/puppet/pose";

type V = readonly [number, number, number];
const MOST_TICKS = 400_000;
const k = config.clock.tickHz / config.clock.puppetStepHz;
const dist = (a: V, b: V): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const seatOf = (man: ManName): Seat => ({ eyes: plainSeatedHead(man, config) as unknown as Seat["eyes"], forward: frameOf(man, config).f as unknown as Seat["forward"], up: [0, 1, 0] });

const run = (which: number | "review", out: string): void => {
  const review = which === "review";
  const night = review ? startNight({ preset: "review.hand", mode: "capture" }) : startNight({ preset: "night.first", seed: which, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const first = world.tick;
  const end = review ? first + 160 * config.clock.tickHz : MOST_TICKS;
  const lines: string[] = [];
  const was: Partial<Record<ManName, { since: number; at: string; prevSince: number; prevAt: string; handL: V; handR: V; head: V; facing: V; eyes: V; headAim: V; eyeAim: V }>> = {};
  let offStep = 0;
  let onStep = 0;
  while (!world.game.over && world.tick < end) {
    night.engine.step(1);
    const tick = world.tick;
    for (const man of MEN) {
      const s = world.men[man];
      const pose = poseOf(s, tick, world.seed, CHARACTERS[man], config);
      const w = was[man];
      let prevSince = w ? w.prevSince : -1;
      let prevAt = w ? w.prevAt : "";
      if (w && s.lookSince !== w.since) {
        prevSince = w.since;
        prevAt = w.at;
      }
      if (w) {
        const m = Math.max(dist(pose.handL as V, w.handL), dist(pose.handR as V, w.handR), dist(pose.head as V, w.head));
        if (tick % k === 0) onStep = Math.max(onStep, m);
        else offStep = Math.max(offStep, m);
      }
      // The stand-in's own head and eyes (pose.ts, drawn by draw.ts): the angle from the tick before, radians.
      const angle = (a: V, b: V): number => Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(a[0], a[1], a[2]) * Math.hypot(b[0], b[1], b[2])))));
      const facing = w ? angle(pose.facing as V, w.facing) : 0;
      const eyes = w ? angle(pose.eyes as V, w.eyes) : 0;
      // The aims alone, as pose.ts `lookAt` makes them: from his head's place to the head's point and to the eyes' point.
      const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const steps = Math.max(0, (Math.floor(tick / k) * k - s.lookSince) / k);
      const eyeU = s.lookVariant === 1 ? Math.min(1, steps / 4) : steps >= 1 ? 1 : 0;
      const from = ((s as unknown as { lookFromStand?: V | null }).lookFromStand ?? s.lookFromPoint) as unknown as V;
      const to = s.lookPoint as unknown as V;
      const eyePoint: V = [from[0] + (to[0] - from[0]) * eyeU, from[1] + (to[1] - from[1]) * eyeU, from[2] + (to[2] - from[2]) * eyeU];
      const headAim = sub(headPointNow(s, tick, k) as V, pose.head as V);
      const eyeAim = sub(eyePoint, pose.head as V);
      const headTurn = w ? angle(headAim, w.headAim) : 0;
      const eyeTurn = w ? angle(eyeAim, w.eyeAim) : 0;
      const look = lookAtTick(world as unknown as FaceWorld, man, tick, config, seatOf(man), HEAD_NUMBERS_STATED);
      const n = (v: number): string => v.toFixed(6);
      lines.push([tick, man, s.lookAt, s.lookSince, prevSince, prevAt, n(look.head.yaw), n(look.head.pitch), n(look.shoulders.yaw), n(look.eyes.left.yaw), n(look.eyes.left.pitch), n(look.eyes.right.yaw), n(look.eyes.right.pitch), n(facing), n(eyes), n(headTurn), n(eyeTurn), s.lookVariant].join(","));
      was[man] = { since: s.lookSince, at: String(s.lookAt), prevSince, prevAt, handL: pose.handL as V, handR: pose.handR as V, head: pose.head as V, facing: pose.facing as V, eyes: pose.eyes as V, headAim, eyeAim };
    }
  }
  const name = review ? "review" : `s${which}`;
  writeFileSync(join(out, `look.${name}.csv`), lines.join("\n") + "\n");
  const L = liveOf(config);
  console.log(`${name}: ticks ${first} to ${world.tick}; ${lines.length} lines; the largest move of a hand or the head (poseOf) on a puppet step ${onStep.toFixed(6)} m, on a tick that is not a step ${offStep.toFixed(6)} m; a look's seconds: eyes ${L.eyeSeconds}, head ${L.headDelaySeconds} + ${L.headSeconds}, shoulders ${L.shoulderDelaySeconds} + ${L.shoulderSeconds}`);
};

const ranByHand = typeof process !== "undefined" && /looktick\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const args = process.argv.slice(2);
  const out = args[0];
  if (!out) throw new Error("name the folder the lines go to");
  mkdirSync(out, { recursive: true });
  const named = args.slice(1).filter((a) => /^\d+$/.test(a) || a === "review").map((a) => (a === "review" ? ("review" as const) : Number(a)));
  for (const which of named.length ? named : [2, 3, 1987, "review" as const]) run(which, out);
}
