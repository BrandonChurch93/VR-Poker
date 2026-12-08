// CAN A PLAYER WORK A HELD THING (the lead's B2816, 3).
//
// The shop reads a thing as WORKED on the tick the index finger closes anew while the same hand holds it: the
// source's own pinch (Inputs.hands.<side>.pinch) at or over grabPinch (0.7) after it was at or under releasePinch
// (0.4) during that hold. The hands keep a hold until the hand is open: the pinch at or under 0.4 AND the last three
// fingers' mean curl at or under releaseFist 0.45 (system.ts, isOpen). So a hold by the last three fingers leaves the
// index free, and a hold by the pinch alone ends when the pinch opens.
//
// PLAYED HERE on the real table, night.later, seed 1987, a bought lighter, the right hand brought beside it, onto
// it palm first, closed, lifted, and the index finger then opened and closed twice (FLICKS):
//   a controller: the squeeze takes and holds it, the trigger is the index finger (sources/controllers.ts);
//   a tracked hand that holds by the last three fingers, the index out when it takes;
//   a tracked hand that takes with the whole fist;
//   a tracked hand that holds by the pinch alone.
// The tracked hand is given as the pinch and the five curls a tracked hand's source hands on (sources/tracked.ts
// reads them from the joints); the joints themselves are not played here.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { FiveFingers, HandInput, Inputs, InputSource, Pose, Quat, Vec3, World } from "../src/core/world";
import { lerp3, qSlerp, rot, sub } from "../src/hands/math";
import { palmPointLocal } from "../src/hands/skeleton";
import type { HandPose } from "../src/hands/poses";
import { GRIP_TO_WRIST, controllerHand } from "../src/hands/sources/controllers";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { handsTuning as T } from "../src/hands/tuning";
import { readTheList } from "../src/sound/testing/listread";

const FLICKS = 2;
/** The palm point from the lighter's middle toward the player, and where the hand comes from, metres. */
const PALM_OFF_M = 0.012, FROM_M = 0.1;
/** Ticks: to over the thing, down, a wait, the closing, a wait, the lift, and each opening and closing of the index. */
const TO_OVER = 30, DOWN = 20, WAIT = 3, CLOSE = 6, STAY = 20, LIFT = 20, OPEN = 10, SHUT = 6, AFTER = 30;
const END = TO_OVER + DOWN + WAIT + CLOSE + STAY + LIFT + FLICKS * (OPEN + SHUT) + AFTER;

/** The fingers a way of holding gives: before the closing, closed with the index shut, closed with the index open. */
interface Way {
  name: string;
  /** At phase u of the closing (0 open, 1 closed), the index shut (1) or opened (0) after it: the hand of that tick. */
  hand(pose: Pose, closed: number, index: number, last: HandInput): HandInput;
}
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const tracked = (name: string, shut: { pinch: number; curl: FiveFingers }, indexOpen: { pinch: number; curl: FiveFingers }): Way => ({
  name,
  hand: (pose, closed, index) => {
    const open: FiveFingers = [0.1, 0.1, 0.1, 0.1, 0.1];
    const to = { pinch: mix(indexOpen.pinch, shut.pinch, index), curl: indexOpen.curl.map((c, i) => mix(c, shut.curl[i]!, index)) as FiveFingers };
    return { tracked: true, wrist: pose, pinch: mix(0, to.pinch, closed), curl: open.map((c, i) => mix(c, to.curl[i]!, closed)) as FiveFingers, joints: null };
  },
});
const WAYS: Way[] = [
  {
    name: "a controller: the squeeze holds, the trigger is the index",
    // taken by the squeeze with the trigger out; the trigger then opens and closes
    hand: (pose, closed, index, last) => controllerHand("right", { grip: { p: sub(pose.p, rot(pose.q, GRIP_TO_WRIST)), q: pose.q }, trigger: closed < 1 ? 0 : index, squeeze: closed }, last),
  },
  tracked("a tracked hand: the last three fingers hold, the index out at the take", { pinch: 1, curl: [0.5, 0.6, 0.9, 0.9, 0.9] }, { pinch: 0, curl: [0.5, 0.1, 0.9, 0.9, 0.9] }),
  tracked("a tracked hand: the whole fist takes", { pinch: 1, curl: [0.5, 0.9, 0.9, 0.9, 0.9] }, { pinch: 0, curl: [0.5, 0.1, 0.9, 0.9, 0.9] }),
  tracked("a tracked hand: the pinch alone holds", { pinch: 1, curl: [0.5, 0.5, 0.1, 0.1, 0.1] }, { pinch: 0, curl: [0.3, 0.1, 0.1, 0.1, 0.1] }),
];
/** Which of the ways take with the index shut: the others take with it open. */
const TAKES_SHUT = new Set(["a tracked hand: the whole fist takes", "a tracked hand: the pinch alone holds"]);

const played = (way: Way) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let from = -1;
  let rest: Pose | null = null;
  let grasp: HandPose | null = null;
  let over: Pose | null = null;
  let up: Pose | null = null;
  let last: HandInput | null = null;
  let gave = 0;
  const source = {
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:lighter");
      if (from >= 0 && grasp && over) {
        const k = n - from;
        rest ??= inputs.hands.right.wrist;
        let pose: Pose;
        let closed = 0;
        let index = TAKES_SHUT.has(way.name) ? 1 : 0;
        let t = k;
        const part = (len: number) => {
          const u = Math.min(1, Math.max(0, (t + 1) / len));
          t -= len;
          return u;
        };
        const a = part(TO_OVER), b = part(DOWN);
        part(WAIT);
        const c = part(CLOSE);
        part(STAY);
        const d = part(LIFT);
        pose = a < 1 ? { p: lerp3(rest.p, over.p, a), q: qSlerp(rest.q, over.q, a) } : b < 1 || d <= 0 ? { p: lerp3(over.p, grasp.p, b), q: grasp.q } : { p: lerp3(grasp.p, up!.p, d), q: grasp.q };
        closed = c;
        if (t >= 0) {
          // the index opens over OPEN ticks' first tick and stays open, then shuts and stays shut, FLICKS times
          const f = Math.floor(t / (OPEN + SHUT));
          index = f < FLICKS ? (t % (OPEN + SHUT) < OPEN ? 0 : 1) : 0;
        }
        const hand = way.hand(pose, closed, index, last ?? inputs.hands.right);
        inputs.hands.right = hand;
        last = hand;
        gave = hand.pinch;
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource;
  night.setSource(source);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const made = world.things.list.find((t) => !before.has(t.id) && t.id.startsWith("bought"));
    if (made && made.asleep) id = made.id;
  }
  expect(id, "the bought lighter lies on the table").not.toBeNull();
  night.engine.step(120);
  const shape = tablePort.shape(world, id!)!;
  // The lighter stands (MEASURED: radius 6.5 mm, half height 34.7 mm, its axis up). A hand that names no thing is
  // given a whole-hand thing only when its palm faces it (system.ts, palmFacesThing): the scripted take's wrist
  // (graspPose, the palm down beside it) is not given it unnamed (MEASURED: faces false, the palm point 13 mm from
  // its middle). So the wrist is turned a quarter about x, the palm toward the far side of the table, its palm
  // point PALM_OFF_M on the player's side of the lighter's middle, and comes to it from FROM_M nearer the player.
  const q: Quat = [Math.SQRT1_2, 0, 0, Math.SQRT1_2];
  const palmAt: Vec3 = [shape.p[0], shape.p[1], shape.p[2] + PALM_OFF_M];
  grasp = { p: sub(palmAt, rot(q, palmPointLocal("right"))), q, pinch: 0, curl: [0, 0, 0, 0, 0] };
  over = { p: [grasp.p[0], grasp.p[1], grasp.p[2] + FROM_M] as Vec3, q };
  up = { p: [grasp.p[0], grasp.p[1] + 0.1, grasp.p[2]] as Vec3, q };
  from = n;
  let held = 0, tookAt = -1, lostAt = -1, armed = false, worked = 0;
  const workedAt: number[] = [];
  for (let i = 0; i < END; i++) {
    night.engine.step(1);
    const holds = world.hands.right.holds === id;
    if (holds) {
      held++;
      if (tookAt < 0) tookAt = i;
      // the shop's reading, as he states it: the source's pinch at or under 0.4, then at or over 0.7, in one hold
      if (gave <= T.releasePinch) armed = true;
      else if (gave >= T.grabPinch && armed) {
        worked++;
        workedAt.push(i);
        armed = false;
      }
    } else {
      if (tookAt >= 0 && lostAt < 0) lostAt = i;
      armed = false;
    }
  }
  const flicksFrom = TO_OVER + DOWN + WAIT + CLOSE + STAY + LIFT;
  return { held, tookAt, lostAt, worked, workedAt, flicksFrom, grip: world.hands.right.grip };
};

describe("a held lighter worked by the hand that holds it", () => {
  it("a controller and a tracked hand that holds by its last three fingers flick it twice; a hold by the pinch alone ends when the index opens", { timeout: 120_000 }, async () => {
    const read = await readTheList();
    console.log(`[work-held] list read: ${read.said.split("\n")[0]}`);
    const rows = WAYS.map((w) => ({ w, r: played(w) }));
    for (const { w, r } of rows)
      console.log(`[work-held] ${w.name}: taken on tick ${r.tookAt}, held ${r.held} ticks, ${r.lostAt < 0 ? "held to the end" : `let go on tick ${r.lostAt}`} (the index first opens on tick ${r.flicksFrom}); the index closed anew while held ${r.worked} times of ${FLICKS} (ticks ${r.workedAt.join(", ") || "none"})`);
    for (const { w, r } of rows.slice(0, 3)) {
      expect(r.tookAt, `${w.name}: the lighter is taken`).toBeGreaterThanOrEqual(0);
      expect(r.lostAt, `${w.name}: it is held to the end`).toBe(-1);
      expect(r.worked, `${w.name}: closings of the index while it is held`).toBe(FLICKS);
    }
    // AS IT STANDS (not a wish): the pinch alone takes the lighter and lets it go on the tick the index opens
    const alone = rows[3]!.r;
    expect(alone.tookAt, "the pinch alone: the lighter is taken").toBeGreaterThanOrEqual(0);
    expect(alone.lostAt, "the pinch alone: let go when the index opens").toBeGreaterThanOrEqual(alone.flicksFrom);
    expect(alone.lostAt).toBeLessThanOrEqual(alone.flicksFrom + 2);
    expect(alone.worked, "the pinch alone: closings of the index while it is held").toBe(0);
  });
});
