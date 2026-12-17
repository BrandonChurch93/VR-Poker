// The name on a print alone is not proof: the shop also names a man within reach, even behind the camera.
// Measure the glass's actual line at shutter time. Only the initial purchase uses a supplied press.
import { beforeAll, describe, expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../src/core/world";
import { add, cross, dist, dot, norm, qAxis, qConj, qMul, qSlerp, rot, scale, sub } from "../src/hands/math";
import { graspPose, restPose } from "../src/hands/poses";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { controllerHands, GRIP_TO_WRIST, type ControllerState } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { moreOf } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { lensOf, manInLens } from "../src/shop/printpicture";
import { readTheList } from "../src/sound/testing/listread";

const men = ["Donnie", "Sal", "Vince"] as const;
const seat: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
beforeAll(async () => { await readTheList(); });

const served = (side: HandSide, xr: boolean) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world;
  const view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    ahead: sub(view.aim, view.from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
  });
  const head: Pose = { p: seat, q: [0, 0, 0, 1] };
  const grip = ({ p, q }: Pose): Pose => ({ p: sub(p, rot(q, GRIP_TO_WRIST)), q });
  const initial = (s: HandSide): ControllerState => ({ grip: grip(restPose(s, config)), squeeze: 0, trigger: 0 });
  const controllers = { left: initial("left"), right: initial("right") };
  const source = xr ? controllerHands(() => ({ head, ...controllers }), stillInputs(0, config)) : mouse;
  let ticks = 0;
  night.setSource({
    name: source.name,
    at(tick, w) {
      const input = source.at(tick, w);
      return ticks++ === 30 ? { ...input, presses: [...input.presses, "shop.buy:camera"] } : input;
    },
  });
  const step = (n: number) => { for (let i = 0; i < n; i++) night.engine.step(1); };
  const camera = () => world.things.list.find(t => t.kind === "camera" && t.id.startsWith("bought."));
  for (let i = 0; i < 2400 && !camera()?.asleep; i++) step(1);
  expect(camera()?.asleep).toBe(true);
  const id = camera()!.id;
  const shape = tablePort.shape(world, id)!;
  const aimed = () => {
    expect(world.hands[side].holds).toBe(id);
    expect(dist(world.hands[side].wrist.p, shoulderOf(side, config))).toBeLessThanOrEqual(arm + 0.002);
    const lens = lensOf(moreOf(world)[side].thing!)!;
    const heads = men.map(man => ({ man, p: world.men[man]!.headDrawn!.p }));
    const forward = rot(lens.q, [0, 0, -1]);
    return { subject: manInLens(lens, heads), forward, lens };
  };
  return { world, step, shape, mouse, aimed, controllers, head, grip };
};

describe("instant camera: optical axis from the front glass", () => {
  for (const side of ["right", "left"] as const) {
    it(side + " mouse: both grip and shutter survive turning away and back; each man is inside the lens", () => {
      const { world, mouse, aimed, step, shape } = served(side, false);
      const key = (code: string, down: boolean) => mouse.push(world.tick, { type: "key", code, down });
      const tap = (code: string, after: number) => { key(code, true); step(3); key(code, false); step(after); };
      const point = (p: Vec3, ticks: number) => {
        const xy = mouse.screenOf(p)!;
        expect(Math.max(...xy.map(Math.abs))).toBeLessThan(1);
        mouse.push(world.tick, { type: "move", x: xy[0], y: xy[1] });
        step(ticks);
      };
      step(120);
      if (side === "left") tap("Tab", 10);
      point(shape.p, 34);
      key("KeyE", true); step(65); point(shape.p, 26);
      mouse.push(world.tick, { type: "down" }); step(98);
      key("KeyE", false); step(95);
      const order = side === "left" ? [...men].reverse() : [...men];
      for (const man of order) {
        const target = () => world.men[man]!.headDrawn!.p;
        point(target(), 85);
        for (let i = 0; i < 4; i++) point(target(), 10);
        const { subject, forward, lens } = aimed();
        expect(subject).toBe(man);
        expect(dist(lens.p, target())).toBeGreaterThan(0.5);
        expect(dot(forward, norm(sub(target(), lens.p)))).toBeGreaterThan(Math.cos(2 * Math.PI / 180));
        tap("KeyT", 12);
        expect(world.shop.prints.at(-1)?.subject).toBe(man);
        step(250);
        if (man === order[0]) {
          const print = world.things.list.find(t => t.kind === "print");
          expect(print?.where, "first print clears the rail").toBe("table");
          expect(print?.asleep).toBe(true);
        }
      }
      const before = aimed().forward;
      tap("KeyF", 65);
      expect(aimed().subject).toBeNull();
      expect(dot(before, aimed().forward)).toBeLessThan(0.8);
      tap("KeyT", 12);
      expect(world.shop.prints.at(-1)?.subject).toBeNull();
      for (let i = 0; i < 3; i++) tap("KeyF", 65);
      point(world.men.Sal!.headDrawn!.p, 95);
      expect(aimed().subject).toBe("Sal");
    });

    it(side + " controller: real squeeze, lens faces out of the grip, rotating the wrist reverses the lens without tracking a man", () => {
      const { step, shape, grip, head, controllers, aimed, world } = served(side, true);
      const controller = controllers[side];
      let wrist: Pose = restPose(side, config);
      const move = (to: Pose, ticks: number, eyes: Vec3 = head.p) => {
        const start = head.p;
        for (let i = 1; i <= ticks; i++) {
          const f = i / ticks;
          head.p = add(start, scale(sub(eyes, start), f));
          controller.grip = grip({ p: add(wrist.p, scale(sub(to.p, wrist.p), f)), q: qSlerp(wrist.q, to.q, f) });
          step(1);
        }
        wrist = to;
      };
      const take = graspPose(side, config, shape);
      const shoulder = shoulderOf(side, config);
      const d = sub(take.p, shoulder);
      const lean = scale(norm([d[0], 0, d[2]]), Math.max(0, Math.hypot(...d) - arm + 0.06));
      move({ p: [wrist.p[0], take.p[1] + 0.16, wrist.p[2]], q: take.q }, 30, add(seat, scale(lean, 0.5)));
      move({ p: add(take.p, [0, 0.16, 0]), q: take.q }, 30, add(seat, lean));
      move(take, 24);
      controller.squeeze = 1; step(60);
      move({ p: add(shoulder, [0, 0, -0.33]), q: [0, 0, 0, 1] }, 70, seat); step(16);
      const level = aimed();
      expect(dot(level.forward, [0, 0, -1])).toBeGreaterThan(0.95);
      // Tilt the controller up from level to frame Sal. No head position is sent to the hands.
      const target = norm(sub(world.men.Sal!.headDrawn!.p, level.lens.p));
      const turn = qAxis(norm(cross(level.forward, target)), Math.acos(dot(level.forward, target)));
      move({ p: wrist.p, q: qMul(turn, wrist.q) }, 36); step(12);
      const first = aimed();
      expect(first.subject).toBe("Sal");
      controller.trigger = 1; step(10);
      expect(world.shop.prints.at(-1)?.subject).toBe("Sal");
      controller.trigger = 0; step(180);
      const local = rot(qConj(world.hands[side].wrist.q), first.forward);
      move({ p: wrist.p, q: qMul(wrist.q, qAxis([0, 1, 0], Math.PI)) }, 85); step(16);
      const reversed = aimed();
      expect(reversed.subject).toBeNull();
      expect(dot(first.forward, reversed.forward)).toBeLessThan(-0.95);
      expect(dist(rot(world.hands[side].wrist.q, local), reversed.forward)).toBeLessThan(0.001);
      controller.trigger = 1; step(10);
      expect(world.shop.prints.at(-1)?.subject).toBeNull();
    });
  }
});
