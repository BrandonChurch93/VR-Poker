// A SERVED CAN BY A HEADSET'S CONTROLLER, FROM BUYING TO USE (the lead's B8425: "Finish buy-to-use reach and hand
// floor for a player, including quest-like scripted controller input").
// The road: src/hands/sources/controllers.ts, controllerHands: a grip pose, a trigger and a squeeze for each hand and
// the viewer's pose, each tick, as a headset gives them; the night's own systems. Nothing else is given: the thing
// is bought by one press (the plate's own name), then the player leans his own body (the head's pose moves, and the
// shoulders with it: tests/hands.xr-shoulder.test.ts), closes the squeeze on what Sal served, sits back, points the
// controller so that the can's nozzle is on each man's head as drawn, and pulls the trigger. Then he pushes the can
// down at the felt (the hand's floor), and sets it down and opens the squeeze.
// Held, on every tick: the wrist within the arm (0.56 m) of the shoulder under his head; the can's body out of the
// felt; the can held until the squeeze opens. At each man: the nozzle's line within 2 degrees of his head's middle.
// Where the shop's stream is on the tree (src/shop/stream.ts), the events of use the shop heard by each trigger.
// By ticks; no clock is read. The frames are numbers: no headset is in this test, and none is claimed.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandSide, type Pose, type Quat, type Thing, type Vec3 } from "../src/core/world";
import { isAimed } from "../src/hands/grips";
import { add, dist, norm, qConj, qMul, qSlerp, rot, scale, sub } from "../src/hands/math";
import { graspPose, restPose } from "../src/hands/poses";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { GRIP_TO_WRIST, controllerHands, type ControllerState } from "../src/hands/sources/controllers";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { workingEnd } from "../src/shop/things";
import { readTheList } from "../src/sound/testing/listread";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const MEN = ["Sal", "Vince", "Donnie"] as const;
const SEAT: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const STREAM_ON_TREE = existsSync(fileURLToPath(new URL("../src/shop/stream.ts", import.meta.url)));
const gripFor = (wrist: Pose): Pose => ({ p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q });
const fromTo = (a: Vec3, b: Vec3): Quat => {
  const u = norm(a);
  const v = norm(b);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(u[0], u[1], u[2]), new THREE.Vector3(v[0], v[1], v[2]));
  return [q.x, q.y, q.z, q.w];
};
const deg = (a: Vec3, b: Vec3) => (Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180) / Math.PI;
const turnDeg = (a: Quat, b: Quat) => (2 * Math.acos(Math.min(1, Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]))) * 180) / Math.PI;

const played = (item: string) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const side: HandSide = "right";
  const head: Pose = { p: [SEAT[0], SEAT[1], SEAT[2]], q: [0, 0, 0, 1] };
  const want: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const ctrl: Record<HandSide, ControllerState> = {
    left: { grip: gripFor(want.left), trigger: 0, squeeze: 0 },
    right: { grip: gripFor(want.right), trigger: 0, squeeze: 0 },
  };
  const source = controllerHands(() => ({ head, left: ctrl.left, right: ctrl.right }), stillInputs(0, config));
  let calls = 0;
  /** The pinch the controller's trigger gave the game on the last tick (the shop reads the source's own: src/shop/hears.ts). */
  let given = 0;
  night.setSource({
    name: source.name,
    at(tick, w) {
      const i = source.at(tick, w);
      const presses = [...i.presses];
      if (calls === 30) presses.push(`shop.buy:${item}`);
      calls++;
      given = i.hands[side].pinch;
      return { ...i, presses };
    },
  });
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  expect(id, `${item} was served`).not.toBeNull();
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const feltY = tablePort.layout(world).feltY;
  /** The shoulder under the head the headset gives on this tick. */
  const shoulder = (): Vec3 => add(shoulderOf(side, config), sub(head.p, SEAT));
  const read = { wristMost: 0, low: Infinity, lowTick: -1, notHeld: 0, watch: false };
  /** The can as the hand holds it on this tick. */
  const inHand = (): Pose => moreOf(world)[side].thing ?? thing();
  const lowest = (): number => {
    const shape = tablePort.shape(world, id!)!;
    const t = inHand();
    const up = rot(t.q, [0, 1, 0])[1];
    return t.p[1] - (shape.halfHeight * Math.abs(up) + shape.radius * Math.sqrt(Math.max(0, 1 - up * up))) - feltY;
  };
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      if (!read.watch) continue;
      read.wristMost = Math.max(read.wristMost, dist(world.hands[side].wrist.p, shoulder()));
      if (world.hands[side].holds !== id) read.notHeld++;
      const l = lowest();
      if (l < read.low) {
        read.low = l;
        read.lowTick = world.tick;
      }
    }
  };
  /** The controller goes to a wrist's pose, and the head to a place, over `ticks`. */
  const go = (to: Pose, ticks: number, headTo: Vec3 = head.p) => {
    const from = want[side];
    const h0: Vec3 = [head.p[0], head.p[1], head.p[2]];
    for (let i = 1; i <= ticks; i++) {
      const u = i / ticks;
      const s = u * u * (3 - 2 * u);
      want[side] = { p: [from.p[0] + (to.p[0] - from.p[0]) * s, from.p[1] + (to.p[1] - from.p[1]) * s, from.p[2] + (to.p[2] - from.p[2]) * s], q: qSlerp(from.q, to.q, s) };
      head.p = [h0[0] + (headTo[0] - h0[0]) * s, h0[1] + (headTo[1] - h0[1]) * s, h0[2] + (headTo[2] - h0[2]) * s];
      ctrl[side] = { ...ctrl[side], grip: gripFor(want[side]) };
      step(1);
    }
  };
  const set = (what: Partial<ControllerState>) => {
    ctrl[side] = { ...ctrl[side], ...what };
  };
  const headOf = (man: (typeof MEN)[number]): Vec3 => {
    const p = world.men[man]!.headDrawn!.p;
    return [p[0], p[1], p[2]];
  };
  /** The nozzle and its way in the room, as the hand holds the can on this tick. */
  const nozzle = () => {
    const t = inHand();
    return workingEnd({ ...thing(), p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] })!;
  };
  /** The wrist's turn, its place kept, at which the nozzle's line is on a place: the least turn from where it is. */
  const turnedOn = (to: Vec3): Pose => {
    const now = world.hands[side].wrist;
    const end = nozzle();
    const atL = rot(qConj(now.q), sub(end.at, now.p));
    const towardL = rot(qConj(now.q), end.toward);
    let q = want[side].q;
    for (let i = 0; i < 4; i++) q = qMul(fromTo(rot(q, towardL), sub(to, add(want[side].p, rot(q, atL)))), q);
    return { p: want[side].p, q };
  };
  const uses = (): string[] => night.set.shop.dispatchedEvents().map((d) => d.event).filter((e) => e.startsWith("use."));
  return { night, world, side, id: id!, thing, inHand, feltY, shoulder, read, lowest, step, go, set, headOf, nozzle, turnedOn, uses, head, want, given: () => given };
};

beforeAll(async () => {
  await readTheList();
});

describe("a served can by a headset's controller, from buying to use (B8425)", () => {
  for (const item of ["hairspray", "extinguisher"] as const) {
    it(`the ${item}: leaned to and taken by the squeeze, aimed at each man from the arm, squeezed by the trigger, kept out of the felt, set down`, () => {
      const n = played(item);
      const { world, side } = n;
      expect(isAimed({ kind: n.thing().kind })).toBe(true);
      const shape = tablePort.shape(world, n.id)!;
      // THE TAKE: the wrist that takes it where it lies; the body leans by as much as that is past the arm
      const take = graspPose(side, config, shape);
      const S = shoulderOf(side, config);
      const past = dist(take.p, S) - (ARM_M - 0.06);
      const lean: Vec3 = past > 0 ? scale(norm([take.p[0] - S[0], 0, take.p[2] - S[2]]), past) : [0, 0, 0];
      n.read.watch = false;
      // (up first, then over it, then down on it: an open hand brought straight across would push it along)
      const lay: Vec3 = [shape.p[0], shape.p[1], shape.p[2]];
      n.go({ p: [n.want[side].p[0], take.p[1] + 0.16, n.want[side].p[2]], q: take.q }, 30, add(SEAT, scale(lean, 0.5)));
      n.go({ p: add(take.p, [0, 0.16, 0]), q: take.q }, 30, add(SEAT, lean));
      n.go({ p: take.p, q: take.q }, 24);
      expect(dist(n.thing().p, lay), "the open hand moved the thing as it came to it, metres").toBeLessThan(0.002);
      const reached = dist(world.hands[side].wrist.p, n.shoulder());
      n.set({ squeeze: 1 });
      let took = -1;
      for (let i = 0; i < 90 && took < 0; i++) {
        n.step(1);
        if (world.hands[side].holds === n.id) took = i;
      }
      expect(took, "ticks from the squeeze to the hold").toBeGreaterThanOrEqual(0);
      n.step(30);
      n.read.watch = true;
      // SIT BACK with it: the can's middle before the shoulder, over the felt
      const tookQ = world.hands[side].wrist.q;
      const carried: Vec3 = [S[0] - 0.02, n.feltY + shape.halfHeight + 0.09, S[2] - 0.36];
      n.go({ p: add(n.want[side].p, sub(carried, n.inHand().p)), q: n.want[side].q }, 50, SEAT);
      n.step(10);
      console.log(
        `${item} by a controller: the body leant ${(Math.hypot(...lean) * 1000).toFixed(0)} mm for the take (the thing lay ${dist(shape.p, S).toFixed(3)} m from the seat's shoulder); the wrist ${reached.toFixed(3)} m from the shoulder under the head at the take; held ${took} ticks after the squeeze`,
      );
      expect(Math.hypot(...lean), "the body's lean for the take, metres").toBeLessThan(0.45);
      // AT EACH MAN
      const order = item === "extinguisher" ? ([...MEN, "Sal"] as const) : MEN;
      const heard: string[][] = [];
      for (const man of order) {
        n.go(n.turnedOn(n.headOf(man)), 30);
        n.step(10);
        n.go(n.turnedOn(n.headOf(man)), 8);
        n.step(12);
        const end = n.nozzle();
        const to = sub(n.headOf(man), end.at);
        const offDeg = deg(to, end.toward);
        const alongM = to[0] * end.toward[0] + to[1] * end.toward[1] + to[2] * end.toward[2];
        const usesBefore = n.uses().length;
        const pinchBefore = n.given();
        n.set({ trigger: 1 });
        n.step(12);
        const pinchHeld = n.given();
        n.set({ trigger: 0 });
        n.step(20);
        heard.push(n.uses().slice(usesBefore));
        console.log(
          `  at ${man} (tick ${world.tick}): nozzle ${offDeg.toFixed(2)} deg off the middle of his head as drawn, ${alongM.toFixed(3)} m along; wrist turned ${turnDeg(tookQ, world.hands[side].wrist.q).toFixed(1)} deg from the take's, ` +
            `${dist(world.hands[side].wrist.p, n.shoulder()).toFixed(3)} m from the shoulder; pinch ${pinchBefore.toFixed(2)} -> ${pinchHeld.toFixed(2)} by the trigger; the body's lowest point ${(n.lowest() * 1000).toFixed(1)} mm over the felt`,
        );
        expect(offDeg, `${man}: the nozzle's line off the middle of his head, degrees`).toBeLessThan(2);
        expect(alongM).toBeGreaterThan(0.5);
        expect(pinchHeld).toBe(1);
        expect(world.hands[side].holds).toBe(n.id);
      }
      console.log(
        `${item}: by the trigger at ${order.join(", ")} the shop heard ${heard.map((h) => h.join(" ") || "nothing").join(" | ")}` +
          `${STREAM_ON_TREE ? "" : " (src/shop/stream.ts is not on this tree: nothing is held of what the shop hears)"}`,
      );
      if (STREAM_ON_TREE) {
        if (item === "hairspray") expect(heard).toEqual(order.map((man) => [`use.hairspray.spray.${man.toLowerCase()}`]));
        else expect(heard).toEqual([[], ["use.extinguisher.blast.vince"], ["use.extinguisher.blast.donnie"], ["use.extinguisher.blast.sal"]]);
      }
      const lowAimed = n.read.low;
      // THE HAND'S FLOOR: the controller pushed 0.25 m down, the can still turned on Sal: the body stays out of the felt
      const up = n.want[side];
      n.go({ p: add(up.p, [0, -0.25, 0]), q: up.q }, 30);
      n.step(20);
      const pushed = { low: n.lowest(), drawnOver: world.hands[side].wrist.p[1] - n.want[side].p[1] };
      console.log(
        `${item}: aimed, the body's lowest point ${(lowAimed * 1000).toFixed(1)} mm over the felt at the least; the controller pushed 250 mm down: the body ${(pushed.low * 1000).toFixed(2)} mm over the felt, ` +
          `the drawn wrist ${(pushed.drawnOver * 1000).toFixed(1)} mm over the controller's; the least over the felt on any held tick ${(n.read.low * 1000).toFixed(2)} mm (tick ${n.read.lowTick})`,
      );
      expect(n.read.low, "the body's lowest point over the felt on every held tick, metres").toBeGreaterThanOrEqual(-0.001);
      expect(pushed.drawnOver, "the drawn wrist is held over the controller's while it is pushed into the table, metres").toBeGreaterThan(0.02);
      // SET DOWN: upright again, its foot on the felt, and the squeeze opened
      n.go(up, 20);
      const upright = qMul(fromTo(rot(n.inHand().q, [0, 1, 0]), [0, 1, 0]), n.want[side].q);
      n.go({ p: n.want[side].p, q: upright }, 30);
      n.step(10);
      // (a clear place on the felt before the shoulder, as a player looks for one: the nearest to the hand that is
      //  the thing's own width and 20 mm clear of everything else on the table, and inside the felt)
      const layout = tablePort.layout(world);
      const rOnFelt = (layout.feltRadius ?? layout.tableRadius) - shape.radius - 0.03;
      const here = n.inHand().p;
      let down: Vec3 | null = null;
      for (let ix = -20; ix <= 20; ix++) {
        for (let iz = -20; iz <= 20; iz++) {
          const c: Vec3 = [S[0] + ix * 0.02, here[1], S[2] - 0.3 + iz * 0.02];
          if (Math.hypot(c[0], c[2]) > rOnFelt || Math.hypot(c[0] - S[0], c[2] - S[2]) > 0.52) continue;
          const clear = world.things.list.every((o) => {
            if (o.id === n.id) return true;
            const os = tablePort.shape(world, o.id);
            return Math.hypot(o.p[0] - c[0], o.p[2] - c[2]) > shape.radius + (os ? os.radius : 0.05) + 0.02;
          });
          if (clear && (!down || dist(c, here) < dist(down, here))) down = c;
        }
      }
      expect(down, "a clear place on the felt within the arm").not.toBeNull();
      if (!down) return;
      n.go({ p: add(n.want[side].p, sub(down, n.inHand().p)), q: n.want[side].q }, 30);
      n.step(10);
      n.go({ p: add(n.want[side].p, [0, -(n.lowest() - 0.004), 0]), q: n.want[side].q }, 30);
      n.step(10);
      const usesBefore = n.uses().length;
      const heldFor = n.read.notHeld;
      n.read.watch = false;
      const from = n.inHand().p;
      n.set({ squeeze: 0 });
      let fastest = 0;
      for (let i = 0; i < 120; i++) {
        const was: Vec3 = [n.thing().p[0], n.thing().p[1], n.thing().p[2]];
        n.step(1);
        fastest = Math.max(fastest, dist(n.thing().p, was) * config.clock.tickHz);
      }
      const t = n.thing();
      console.log(
        `${item}: wrist at most ${n.read.wristMost.toFixed(3)} m from the shoulder under the head (arm ${ARM_M} m); ${heldFor} held ticks without it; the squeeze opened: holds ${world.hands[side].holds}, ` +
          `asleep ${t.asleep === true}, up.y ${rot(t.q, [0, 1, 0])[1].toFixed(3)}, went ${(dist(t.p, from) * 1000).toFixed(1)} mm at ${fastest.toFixed(2)} m/s at the most, ${dist(t.p, S).toFixed(3)} m from the shoulder; the shop heard ${n.uses().slice(usesBefore).join(" ") || "nothing"}`,
      );
      expect(n.read.wristMost).toBeLessThanOrEqual(ARM_M + 0.002);
      expect(heldFor).toBe(0);
      expect(world.hands[side].holds).toBeNull();
      expect(t.asleep).toBe(true);
      expect(rot(t.q, [0, 1, 0])[1]).toBeGreaterThan(0.99);
      expect(dist(t.p, from)).toBeLessThan(0.05);
      expect(n.uses().slice(usesBefore)).toEqual([]);
    });
  }
});
