// A LOOK DOES NOT BEGIN TO TURN HIS SHOULDERS WHILE A HOLD IS ON ITS WAY (the lead's B1694 (2), Dec 6, 2026):
// "while a hold of a man's is on its way (from its first step to the tick it stands) a look does not begin to
// turn his shoulders; the eyes and the head may go." Test first; unit rows, no night walked.
//
// The case is the one of tests/scene.sal.b798-holdsteps (the join's file) on seed 2, tick 6688: Sal's look goes
// from the seat to Donnie and a sip of his begins shortly after, so the shoulders turn under the hand that is
// on its way to the glass. Here the same is written into an empty world: the look begun 56, 40, 20 and 0 ticks
// before each of his sips, the sip drawn step by step from rest to its grab (rough).
//
// Rows:
//  (1) on no step of the way is the drawn shoulders' yaw further from 0 than on the sip's first step
//      (0.01 degrees of room, said here and not tuned toward). From 6 steps before the grab the sip's own
//      weight (B707, sipLookWeight) brings the look's turn to 0, as before: that is toward 0, and passes;
//  (2) MEASURED, no bar here: the holds' largest move in one tick on the way (every tick drawn), beside the
//      same sip with the look arrived long before. The bar of 60 mm in one tick is the join's own row,
//      tests/scene.sal.b798-holdsteps, on its nights; it is read on the merge and is not copied here, since
//      in an empty world the cigar is in his mouth and the sip's own clip takes it out with the right hand
//      (231.7 mm in one tick on step 6 by the clip alone, MEASURED), which no night of that row plays;
//      printed too: the shoulders' yaw on the last tick before the sip, drawn from his seat as the action
//      has it, beside the first step's, read from his seat at rest (the step between the two is the cost
//      of a held yaw that does not move with the action's own turn of the head);
//  (3) MEASURED, no bar: the look's whole yaw on the left eye (shoulders and head and eye) on the way's
//      first and last step.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { emptyWorld, type ManState } from "../src/core/world";
import { cardOnWay, onHoldsWay, sinceBodyStep } from "../src/scenes/men/lookhold";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import glass from "../src/scenes/sal/built/glass.json";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { seatedHead } from "../src/scenes/sal/puppet/rest";

type V = [number, number, number];
const clock = clockNumbers(config);
const k = clock.tickHz / clock.puppetStepHz;
const DEG = 180 / Math.PI;
/** Row (1): the room, degrees. */
const YAW_ROOM_DEGREES = 0.01;
const ROWS = glass.performances as Readonly<Record<string, { grab: number; back: number; steps: number }>>;

describe("the rule alone", () => {
  it("a sip's hold is on its way from its first step to the step before its grab", () => {
    const row = { grab: 12 };
    expect(onHoldsWay(0, row)).toBe(true);
    expect(onHoldsWay(11, row)).toBe(true);
    expect(onHoldsWay(12, row)).toBe(false);
    expect(onHoldsWay(-1, row)).toBe(false);
    expect(onHoldsWay(NaN, row)).toBe(false);
    expect(onHoldsWay(3, undefined)).toBe(false);
  });

  // The lead's B2254 (2), Dec 7, 2026: a card of his on its way between row and hand (the table's `stepFanWays`)
  // goes on between two steps of his body, so on those ticks the look does not turn his shoulders. The whole
  // night's row is the table's own, tests/table.fansteps (0 ticks over 5 mm), and is not copied here.
  it("a card is on its way between row and hand while it has a count of the way and no path", () => {
    const card = (data: Record<string, unknown>, more: Record<string, unknown> = {}) => ({ things: { list: [null, { kind: "chip", data: { seat: "Sal", fanUp: 3, spot: "fan" }, where: "table", heldBy: null }, { kind: "card", where: "table", heldBy: null, data, ...more }] } });
    expect(cardOnWay(card({ seat: "Sal", fanUp: 3, spot: "fan" }), "Sal")).toBe(true);
    expect(cardOnWay(card({ seat: "Sal", fanUp: 0, spot: "row" }), "Sal")).toBe(true);
    expect(cardOnWay(card({ seat: "Sal", fanUp: 3, spot: "fan" }), "Donnie")).toBe(false);
    expect(cardOnWay(card({ seat: "Sal", spot: "fan" }), "Sal")).toBe(false);
    expect(cardOnWay(card({ seat: "Sal", fanUp: NaN, spot: "fan" }), "Sal")).toBe(false);
    expect(cardOnWay(card({ seat: "Sal", fanUp: 3, spot: "fan", path: true }), "Sal")).toBe(false);
    expect(cardOnWay(card({ seat: "Sal", fanUp: 3, spot: "deck" }), "Sal")).toBe(false);
    expect(cardOnWay(card({ seat: "Sal", fanUp: 3, spot: "fan" }, { where: "away" }), "Sal")).toBe(false);
    expect(cardOnWay(card({ seat: "Sal", fanUp: 3, spot: "fan" }, { heldBy: "player" }), "Sal")).toBe(false);
    expect(cardOnWay(null, "Sal")).toBe(false);
    expect(cardOnWay({}, "Sal")).toBe(false);
  });

  it("the ticks gone since his body's last step: 0 on the ticks whole puppet steps from his action's start", () => {
    expect([100, 101, 102, 103, 104].map((t) => sinceBodyStep(t, 100, 4))).toEqual([0, 1, 2, 3, 0]);
    expect(sinceBodyStep(99, 100, 4)).toBe(3);
    expect(sinceBodyStep(NaN, 100, 4)).toBe(0);
    expect(sinceBodyStep(101, NaN, 4)).toBe(0);
    expect(sinceBodyStep(101, 100, 1)).toBe(0);
  });
});

describe("Sal (rough): a look begun shortly before a sip", () => {
  it("the shoulders' yaw does not leave the first step's on the hold's way, on any of his sips", async () => {
    const sal = (await joinFromDisk("rough")) as BuiltSal;
    seatSal(sal, config);
    const world = emptyWorld(config, 2);
    const s = world.men.Sal as ManState;
    const seat: V = [frameOf("You", config).seat[0], config.seat.eyeHeightM, frameOf("You", config).seat[2]];
    const donnie = seatedHead("Donnie", config) as V;
    const T0 = 4000;
    const variants = ACTIONS["sip"]?.variants ?? 1;
    const names = Object.keys(ROWS);
    const variantOf = (name: string): number => {
      const n = Number(name.split(".").pop());
      for (let v = 0; v < Math.max(variants, names.length); v++) if ((v % names.length) + 1 === n) return v;
      throw new Error(`no variant plays ${name}`);
    };
    const rest = { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 };
    const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
    const lookTo = (from: V, to: V, since: number): void => {
      Object.assign(s, { lookAt: "Donnie", lookPoint: [...to], lookFromPoint: [...from], lookFromEyes: [...from], lookFromShoulders: [...from], lookFromStand: [...from], lookSince: since, lookUntil: since + 100000 });
    };
    const holds = (): { L: THREE.Vector3; R: THREE.Vector3 } => {
      sal.root.updateMatrixWorld(true);
      const b = (sal as unknown as { body: { holds: { L: THREE.Object3D; R: THREE.Object3D } } }).body;
      return { L: b.holds.L.getWorldPosition(new THREE.Vector3()), R: b.holds.R.getWorldPosition(new THREE.Vector3()) };
    };
    const bad: string[] = [];
    const said: string[] = [];
    for (const name of names) {
      const row = ROWS[name]!;
      const variant = variantOf(name);
      /** The sip drawn from rest to its grab under a look begun `before` ticks before it (null: arrived long ago). */
      const walk = (before: number | null): { yaw: number[]; step: number[]; whole: number[]; last: number } => {
        if (before === null) lookTo(donnie, donnie, T0 - 100000);
        else lookTo(seat, donnie, T0 - before);
        write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * k, before: null, befores: [], cut: false, cutOf: null });
        let last = NaN;
        for (let t = T0 - 2 * k; t < T0; t++) last = (sal.drawAt(world as never, t) as unknown as { face?: { shoulders: { yaw: number } } }).face?.shoulders.yaw ?? NaN;
        let was = holds();
        const out = { yaw: [] as number[], step: [] as number[], whole: [] as number[], last: last * DEG };
        // every tick drawn, as tests/scene.sal.b798-holdsteps draws a night: the bar is mm in one tick
        for (let t = T0; t < T0 + row.grab * k; t++) {
          write({ action: "sip", variant, actionSince: T0, actionUntil: T0 + row.steps * k, before: rest, befores: [rest], cut: false, cutOf: null });
          const shown = sal.drawAt(world as never, t) as unknown as { face?: { shoulders: { yaw: number }; head: { yaw: number }; eyes: { left: { yaw: number } } } };
          const now = holds();
          if ((t - T0) % k === 0) {
            out.yaw.push((shown.face?.shoulders.yaw ?? NaN) * DEG);
            out.whole.push(((shown.face?.shoulders.yaw ?? NaN) + (shown.face?.head.yaw ?? NaN) + (shown.face?.eyes.left.yaw ?? NaN)) * DEG);
          }
          out.step.push(Math.max(was.L.distanceTo(now.L), was.R.distanceTo(now.R)) * 1000);
          was = now;
        }
        return out;
      };
      const alone = walk(null);
      for (const before of [56, 40, 20, 0]) {
        const got = walk(before);
        const first = Math.abs(got.yaw[0]!);
        const most = Math.max(...got.yaw.map((y) => Math.abs(y)));
        const at = got.yaw.findIndex((y) => Math.abs(y) === most);
        const far = Math.max(...got.step);
        const farAt = got.step.indexOf(far);
        said.push(`${name.split(".action.")[1]}, the look begun ${before} ticks before: the shoulders' yaw ${got.last.toFixed(2)} on the tick before the sip, then ${got.yaw.map((y) => y.toFixed(2)).join(" ")}; the holds' largest move in one tick ${far.toFixed(1)} mm (tick ${farAt} of the sip; with the look arrived long before ${Math.max(...alone.step).toFixed(1)} mm); the look's whole yaw on the left eye ${got.whole[0]!.toFixed(1)} to ${got.whole[got.whole.length - 1]!.toFixed(1)}`);
        expect(got.yaw.every((y) => Number.isFinite(y)), `${name}: every yaw a number`).toBe(true);
        if (most > first + YAW_ROOM_DEGREES) bad.push(`${name}, the look begun ${before} ticks before: the shoulders' yaw ${first.toFixed(2)} on the first step, ${most.toFixed(2)} on step ${at}`);
      }
    }
    console.log(`MEASURED Sal rough, a look from the seat to Donnie begun before a sip, the sip's steps from its first to its grab, degrees:\n  ${said.join("\n  ")}`);
    expect(bad).toEqual([]);
  }, 120000);
});
