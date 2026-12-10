// look_out_weights_in_play.probe.ts (B5834 (3) One): the largest weight Donnie's two look-out shapes take in a whole night, PRINTED.
// No head file is read, nothing is drawn, nothing is built. Run by look_out_weights_in_play.sh in a scratch checkout that holds
// src/ (copied in as src/capture/testing/zz.look_out.ts, run with tsx, taken out again).
// A whole night as src/capture/testing/looktick.ts steps it: startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }),
// every tick. On every tick, for Donnie: lookAtTick (src/faces/live.ts) with his slice and the seat that looktick.ts and
// tests/faces.look.night.test.ts use (the plain seated head, the frame's forward, up 0,1,0), the numbers HEAD_NUMBERS_STATED; then
// eyeShapes (src/faces/live.ts), the function src/faces/face.ts lays on the eight eyeLook shapes.
// NOT the built man's own seat: src/scenes/donnie/built/man.ts gives faceAt the eyes' place and the head's forward of the drawn body at
// that tick; off the page that is not known, so the turn of the head by the body's pose is not in these numbers.
// Printed, one JSON line a seed: LOOKOUT {seed, ticks, each of eyeLookOutLeft and eyeLookOutRight: largest, the first tick at it, how many
// ticks at it, the look there (lookAt, lookPoint, lookSince, the three from-points), the eight shapes there, the eyes', head's and
// shoulders' turns in degrees there; the largest on a tick where the look is older than the shoulders' delay and seconds (a held look);
// how many ticks stand at or over 0.3, 0.4, 0.5, 0.9}.
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import { HEAD_NUMBERS_STATED, eyeShapes, liveOf, lookAtTick } from "../../faces";
import type { FaceWorld, Seat } from "../../faces";
import { frameOf, plainSeatedHead } from "../../scenes/sal/puppet/pose";

const man = "Donnie" as const;
const MOST_TICKS = 400_000;
const DEG = 180 / Math.PI;
const r4 = (v: number): number => Math.round(v * 10000) / 10000;
const seat: Seat = { eyes: plainSeatedHead(man, config) as unknown as Seat["eyes"], forward: frameOf(man, config).f as unknown as Seat["forward"], up: [0, 1, 0] };
const L = liveOf(config);
const hz = config.clock.tickHz;
const heldFrom = (L.shoulderDelaySeconds + L.shoulderSeconds) * hz;
const NAMES = ["eyeLookOutLeft", "eyeLookOutRight"] as const;
const BARS = [0.3, 0.4, 0.5, 0.9];

const run = (seed: number): void => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const first = world.tick;
  const at: Record<string, { largest: number; ticksAtIt: number; there: unknown; largestHeld: number; heldThere: unknown; atOrOver: Record<string, number> }> = {};
  for (const n of NAMES) at[n] = { largest: -1, ticksAtIt: 0, there: null, largestHeld: -1, heldThere: null, atOrOver: Object.fromEntries(BARS.map((b) => [String(b), 0])) };
  let ticks = 0;
  while (!world.game.over && world.tick < MOST_TICKS) {
    night.engine.step(1);
    const tick = world.tick;
    ticks++;
    const s = world.men[man] as unknown as { lookAt: unknown; lookPoint: number[]; lookSince: number; lookFromPoint?: number[] | null; lookFromEyes?: number[] | null; lookFromShoulders?: number[] | null; tells?: string[]; action?: string };
    const look = lookAtTick(world as unknown as FaceWorld, man, tick, config, seat, HEAD_NUMBERS_STATED);
    const shapes: Record<string, number> = {};
    eyeShapes(look.eyes, HEAD_NUMBERS_STATED, shapes);
    const there = () => ({
      tick, seconds: r4((tick - first) / hz), lookAt: s.lookAt, lookPoint: s.lookPoint.map(r4), lookSince: s.lookSince, ticksIntoTheLook: tick - s.lookSince,
      fromEyes: s.lookFromEyes ? s.lookFromEyes.map(r4) : null, fromHead: s.lookFromPoint ? s.lookFromPoint.map(r4) : null, fromShoulders: s.lookFromShoulders ? s.lookFromShoulders.map(r4) : null,
      action: s.action ?? null, tells: s.tells ?? [], away: look.away, held: look.held,
      shapes: Object.fromEntries(Object.entries(shapes).map(([k, v]) => [k, r4(v)])),
      degrees: { leftEye: [r4(look.eyes.left.yaw * DEG), r4(look.eyes.left.pitch * DEG)], rightEye: [r4(look.eyes.right.yaw * DEG), r4(look.eyes.right.pitch * DEG)], head: [r4(look.head.yaw * DEG), r4(look.head.pitch * DEG)], shoulders: r4(look.shoulders.yaw * DEG) },
    });
    for (const n of NAMES) {
      const v = shapes[n] ?? 0;
      const o = at[n]!;
      for (const b of BARS) if (v >= b - 1e-9) o.atOrOver[String(b)]!++;
      if (v > o.largest + 1e-9) { o.largest = v; o.ticksAtIt = 1; o.there = there(); }
      else if (Math.abs(v - o.largest) <= 1e-9) o.ticksAtIt++;
      if (tick - s.lookSince >= heldFrom && v > o.largestHeld + 1e-9) { o.largestHeld = v; o.heldThere = there(); }
    }
  }
  for (const n of NAMES) { at[n]!.largest = r4(at[n]!.largest); at[n]!.largestHeld = r4(at[n]!.largestHeld); }
  console.log("LOOKOUT " + JSON.stringify({ seed, firstTick: first, lastTick: world.tick, ticks, over: world.game.over, tickHz: hz, heldFromTicks: heldFrom, eyeUse: L.eyeUse, eyeTurnDegrees: HEAD_NUMBERS_STATED.eyeTurnDegrees, seat: { eyes: (seat.eyes as unknown as number[]).map(r4), forward: (seat.forward as unknown as number[]).map(r4) }, ...at }));
};

for (const a of process.argv.slice(2).filter((x) => /^\d+$/.test(x))) run(Number(a));
