// A PEANUT OR THE BOWL (the lead's B8199, Dec 15, 2026: "click the contents for a nut; rim for bowl; both control
// paths"). Seed 2, the player's first asking; the bowl stands on the side table at his right, past the seated arm.
// BY THE REAL MOUSE (src/hands/sources/mouse.ts, NUT): the look turned to the bowl by drags on empty space, E held:
//   - a press on what is in the bowl: the hand goes into the opening and closes naming no thing; the table makes one
//     peanut, the hand holds it, the bowl has not moved and is in no hand; F brings it to the mouth and it is eaten;
//   - a press on the rim (NUT.inM or more from the axis): the hand takes the bowl, and no peanut is made;
//   - from the seat (no lean) a press on the contents: nothing is taken, nothing is made, the bowl has not moved.
// BY CONTROLLER FRAMES (src/hands/sources/controllers.ts; emulated frames, not a headset): the table's grip point
// brought into the opening and the trigger, or the squeeze, closed: one peanut in the hand, the bowl in none.
// Asserted by ticks and the table's own state; millimetres are printed.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, Vec3 } from "../src/core/world";
import { dist } from "../src/hands/math";
import { GRIP_TO_WRIST, controllerHands } from "../src/hands/sources/controllers";
import { NUT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { HAND } from "../src/scenes/table/queries";
import { makeThing } from "../src/scenes/table";

const hz = config.clock.tickHz;
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0];
const start = () => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed: 2, systems });
  const world = engine.world;
  for (let i = 0; i < hz * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const bowl = world.things.list.find((t) => t && t.kind === "peanut_bowl") as Thing;
  const was: Vec3 = [bowl.p[0], bowl.p[1], bowl.p[2]];
  const nuts = () => world.things.list.filter((t) => t && t.kind === "peanut" && t.where !== "away");
  const kindOf = (id: string | null) => (id === null ? null : (world.things.list.find((t) => t && t.id === id)?.kind ?? null));
  const eaten = () => world.things.made["peanut.eaten"] ?? 0;
  return { engine, world, bowl, was, nuts, kindOf, eaten };
};

const byMouse = (aim: "contents" | "rim", lean: boolean, behind?: "peanut" | "die") => {
  const n = start();
  const { engine, world, bowl } = n;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  let x = 0;
  let y = -0.2;
  const move = (nx: number, ny: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((nx - x0) * i) / ticks;
      y = y0 + ((ny - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      engine.step(1);
    }
  };
  const key = (what: MouseDo, down: boolean) => {
    mouse.push(world.tick, { type: "key", code: code(what), down });
    engine.step(1);
  };
  /** The place pressed: the middle of the rim's plane, or on it NUT.inM + 13 mm from the axis, toward the seat. */
  const at = (): Vec3 => {
    const top = bowl.p[1] + 0.025;
    if (aim === "contents") return [bowl.p[0], top, bowl.p[2]];
    const to = [0 - bowl.p[0], 0.9 - bowl.p[2]]; // the seat's head is over (0, 0.9)
    const l = Math.hypot(to[0], to[1]);
    return [bowl.p[0] + (to[0] / l) * (NUT.inM + 0.013), top, bowl.p[2] + (to[1] / l) * (NUT.inM + 0.013)];
  };
  // the look is turned to the bowl by drags on empty space, as a player's is
  let drags = 0;
  for (; drags < 8; drags++) {
    const sc = mouse.screenOf(at());
    if (!sc || (Math.abs(sc[0]) < 0.5 && Math.abs(sc[1]) < 0.5)) break;
    const dx = Math.max(-0.5, Math.min(0.5, sc[0] * 0.5));
    const dy = Math.max(-0.5, Math.min(0.5, sc[1] * 0.6));
    const x0 = dx > 0 ? -0.2 : 0.2;
    const y0 = dy > 0 ? 0.4 : 0.95;
    move(x0, y0, 6);
    mouse.push(world.tick, { type: "down" });
    engine.step(2);
    move(x0 + dx, y0 + dy, 20);
    mouse.push(world.tick, { type: "up" });
    engine.step(5);
  }
  let sc = mouse.screenOf(at())!;
  move(sc[0], sc[1], 20);
  engine.step(20);
  if (lean) {
    key("lean", true);
    engine.step(60);
    sc = mouse.screenOf(at())!;
    move(sc[0], sc[1], 10);
    engine.step(20);
  }
  if (behind) {
    bowl.data.peanutsLeft = 0;
    // On the side table beyond the far wall, below the rim. Its projected
    // center is closer to the ray than the bowl's center under the opening.
    makeThing(world.things, behind, [bowl.p[0] + 0.076, bowl.p[1] - (behind === "peanut" ? 0.019 : 0.017), bowl.p[2]], { where: "table", id: "behind.bowl" });
  }
  mouse.push(world.tick, { type: "down" });
  let tookAt = -1;
  let took: string | null = null;
  for (let i = 1; i <= 240; i++) {
    engine.step(1);
    if (tookAt < 0 && world.hands.right.holds !== null) {
      tookAt = i;
      took = world.hands.right.holds;
    }
  }
  return { ...n, mouse, key, drags, tookAt, took };
};

describe("a peanut or the bowl, by the real mouse hands", () => {
  for (const kind of ["peanut", "die"] as const) it(`a center press cannot pick the ${kind} behind the empty bowl`, () => {
    const r = byMouse("contents", true, kind);
    expect(r.took).toBeNull();
    expect(r.bowl.data.peanutsLeft).toBe(0);
    expect(r.world.things.list.find(t => t.id === "behind.bowl")?.where).toBe("table");
  });

  it("E held, a press on what is in the bowl: one peanut in the hand, the bowl where it stood; F and it is eaten", () => {
    const r = byMouse("contents", true);
    const movedMm = dist(r.bowl.p, r.was) * 1000;
    console.log(`[mouse nut] contents: ${r.drags} drags, took ${r.took} at +${r.tookAt} ticks, peanuts about ${r.nuts().length}, bowl moved ${movedMm.toFixed(2)} mm`);
    expect(r.kindOf(r.took)).toBe("peanut");
    expect(r.world.hands.right.holds).toBe(r.took);
    expect(r.nuts().length).toBe(1);
    expect(r.bowl.heldBy).toBe(null);
    expect(movedMm).toBe(0);
    const before = r.eaten();
    r.key("turn", true);
    r.key("turn", false);
    let at = -1;
    for (let i = 1; i <= 180; i++) {
      r.engine.step(1);
      if (at < 0 && r.eaten() > before) at = i;
    }
    console.log(`[mouse nut] F: eaten ${before} to ${r.eaten()} at +${at} ticks`);
    expect(r.eaten()).toBe(before + 1);
    expect(r.world.hands.right.holds).toBe(null);
    expect(r.world.hands.left.holds).toBe(null);
  });

  it("E held, a press on the rim: the bowl in the hand, no peanut made", () => {
    const r = byMouse("rim", true);
    console.log(`[mouse nut] rim: took ${r.took} at +${r.tookAt} ticks, peanuts about ${r.nuts().length}`);
    expect(r.kindOf(r.took)).toBe("peanut_bowl");
    expect(r.bowl.heldBy).toBe("right");
    expect(r.nuts().length).toBe(0);
  });

  it("from the seat, a press on the contents: nothing taken, nothing made, the bowl where it stood", () => {
    const r = byMouse("contents", false);
    expect(r.took).toBe(null);
    expect(r.nuts().length).toBe(0);
    expect(dist(r.bowl.p, r.was)).toBe(0);
    expect(r.world.hands.right.holds).toBe(null);
  });
});

describe("a peanut by controller frames (emulated frames; a headset is not read here)", () => {
  for (const button of ["trigger", "squeeze"] as const)
    it(`the grip point in the opening and the ${button} closed: one peanut in the hand, the bowl in none`, () => {
      const n = start();
      const { engine, world, bowl, was } = n;
      const G = HAND.gripOffset;
      const target: Vec3 = [was[0], was[1] + 0.025 + 0.01, was[2]];
      const gripFor = (p: Vec3): Vec3 => [p[0] - G[0] - GRIP_TO_WRIST[0], p[1] - G[1] - GRIP_TO_WRIST[1], p[2] - G[2] - GRIP_TO_WRIST[2]];
      const head = { p: [0.45, 1.2, 0.9] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] };
      const rest: Vec3 = [0.6, 1.05, 0.9];
      const above: Vec3 = [target[0], target[1] + 0.15, target[2]];
      const lerp = (a: Vec3, b: Vec3, k: number): Vec3 => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * Math.max(0, Math.min(1, k))) as Vec3;
      const from = world.tick;
      const frame = (tick: number) => {
        const t = tick - from;
        const at = t < 30 ? lerp(rest, above, t / 30) : t < 50 ? lerp(above, target, (t - 30) / 20) : t < 70 ? target : lerp(target, above, (t - 70) / 30);
        const b = t >= 50 ? 1 : 0;
        return {
          head,
          left: { grip: { p: [-0.25, 0.95, 0.6] as Vec3, q: head.q }, trigger: 0, squeeze: 0 },
          right: { grip: { p: gripFor(at), q: head.q }, trigger: button === "trigger" ? b : 0, squeeze: button === "squeeze" ? b : 0 },
        };
      };
      const idle = { tracked: true, wrist: { p: rest, q: head.q }, pinch: 0, curl: [0.1, 0.1, 0.1, 0.1, 0.1] as [number, number, number, number, number], joints: null };
      engine.setSource(controllerHands(frame as never, { tick: world.tick, head, hands: { left: idle, right: idle }, presses: [] } as never));
      let tookAt = -1;
      let took: string | null = null;
      for (let i = 1; i <= 110; i++) {
        engine.step(1);
        if (tookAt < 0 && world.hands.right.holds !== null) {
          tookAt = i;
          took = world.hands.right.holds;
        }
      }
      console.log(`[controller nut] ${button}: closed at +50, took ${took} at +${tookAt} ticks, bowl moved ${(dist(bowl.p, was) * 1000).toFixed(2)} mm`);
      expect(n.kindOf(took)).toBe("peanut");
      expect(world.hands.right.holds).toBe(took);
      expect(n.nuts().length).toBe(1);
      expect(bowl.heldBy).toBe(null);
      expect(dist(bowl.p, was)).toBe(0);
    });
});
