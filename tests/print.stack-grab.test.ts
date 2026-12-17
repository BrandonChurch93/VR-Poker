// B9785: photograph selection from the player's seat. Real orders, falling prints,
// no world edits or named holds. Controllers are input frames, not a headset run.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type Pose, type Vec3 } from "../src/core/world";
import { add, lerp3, qConj, qMul, qSlerp, rot, sub } from "../src/hands/math";
import { graspPose } from "../src/hands/poses";
import { pinchPointLocal } from "../src/hands/skeleton";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";

const snap = 'shop.use:{"item":"camera","kind":"snap","centerMan":null}';
const spacing = Math.round(config.shop.cameraRechargeSeconds * config.clock.tickHz) + 40;
type Mode = "mouse" | "trigger" | "squeeze";
type Night = ReturnType<typeof startNight>;

function controller(n: Night) {
  const e = n.engine, w = e.world, first = stillInputs(w.tick, config);
  let wrist = first.hands.right.wrist, trigger = 0, squeeze = 0;
  n.setSource(controllerHands(() => ({
    head: first.head,
    left: { grip: null, trigger: 0, squeeze: 0 },
    right: { grip: { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q }, trigger, squeeze },
  }), first));
  const move = (to: Pose, ticks: number) => {
    const from = wrist;
    for (let i = 1; i <= ticks; i++) {
      wrist = { p: lerp3(from.p, to.p, i / ticks), q: qSlerp(from.q, to.q, i / ticks) };
      e.step(1);
    }
  };
  const close = (id: string, button: "trigger" | "squeeze", dz = 0) => {
    const g = graspPose("right", config, tablePort.shape(w, id)!);
    g.p = add(g.p, [0, 0, dz]);
    move({ p: add(g.p, [0, 0.10, 0]), q: g.q }, 30);
    move(g, 20);
    const h = w.hands.right.wrist;
    if (button === "trigger") trigger = 1;
    else squeeze = 1;
    return add(h.p, rot(h.q, pinchPointLocal("right")));
  };
  return { move, close, fire: () => { trigger = 1; }, resetTrigger: () => { trigger = 0; }, open: () => { trigger = squeeze = 0; } };
}

// Move the camera by controller before the second snap. No pose is
// assigned to either print: each must reach the table by falling there.
function setAside(n: Night, shift: number, thirdShift?: number) {
  const w = n.engine.world, h = controller(n);
  const camera = w.things.list.find(t => t.kind === "camera" && t.where === "table")!;
  const place = add(camera.p, [0, shift < 0.1 ? 0 : 0.13, shift]);
  h.close(camera.id, "squeeze");
  n.engine.step(60);
  expect(w.hands.right.holds).toBe(camera.id);
  const wrist = w.hands.right.wrist, c = w.things.list.find(t => t.id === camera.id)!;
  const rel = rot(qConj(wrist.q), sub(c.p, wrist.p));
  const q = qConj(qMul(qConj(wrist.q), c.q));
  const p = sub(place, rot(q, rel));
  h.move({ p: add(p, [0, 0.10, 0]), q }, 60);
  h.move({ p, q }, 30);
  n.engine.step(30);
  h.fire();
  n.engine.step(50);
  if (thirdShift !== undefined) {
    h.resetTrigger();
    h.move({ p: add(p, [0, 0.010, thirdShift - shift]), q }, 75);
    n.engine.step(95);
    h.fire();
    n.engine.step(50);
  }
  h.move({ p: add(p, [0.20, 0, 0]), q }, 75);
  n.engine.step(30);
  h.open();
  n.engine.step(250);
  expect(w.hands.right.holds).toBeNull();
}

function mouseDown(n: Night, point: Vec3, lean = true) {
  const e = n.engine, w = e.world, mouse = mouseHands(config, tablePort);
  n.setSource(mouse);
  let x = 0, y = -0.2;
  for (const steps of [36, 18, 12]) {
    const [u, v] = mouse.screenOf(point)!, x0 = x, y0 = y;
    for (let i = 1; i <= steps; i++) {
      x = x0 + (u - x0) * i / steps;
      y = y0 + (v - y0) * i / steps;
      mouse.push(w.tick, { type: "move", x, y });
      e.step(1);
    }
    e.step(12);
  }
  // Outside the unleaned arm. Re-aim from the new eye position.
  if (lean) {
    mouse.push(w.tick, { type: "key", code: "KeyE", down: true });
    e.step(96);
  }
  const [u, v] = mouse.screenOf(point)!;
  expect(Math.max(Math.abs(u), Math.abs(v))).toBeLessThan(1);
  mouse.push(w.tick, { type: "move", x: u, y: v });
  e.step(24);
  mouse.push(w.tick, { type: "down" });
  return [u, v];
}

function run(mode: Mode, count: number, lower: boolean, shift = 0) {
  const script = [{ tick: 30, presses: ["shop.buy:camera"] },
    ...Array.from({ length: count }, (_, i) => ({ tick: 960 + i * spacing, presses: [snap] }))];
  const n = startNight({ preset: "night.later", seed: 1987, script });
  const e = n.engine, w = e.world;
  e.step(960 + (count - 1) * spacing + 300);
  if (shift) setAside(n, shift);
  const pile = w.things.list.filter(t => t.kind === "print" && t.where === "table").sort((a, b) => b.p[1] - a.p[1]);
  const before = pile.map(t => [t.id, ...t.p.map(x => Math.round(x * 1e5) / 100)]);
  expect(pile.length).toBe(shift ? 2 : Math.min(count, config.shop.printsKept));
  expect(pile.every(t => t.asleep && t.heldBy === null)).toBe(true);
  const top = pile[0], aim = shift ? pile.find(t => t.id === "made.1")! : lower ? pile[pile.length - 1] : top;
  if (!shift) {
    expect(top.id).toBe("made." + count);
    for (const t of pile) expect(Math.hypot(t.p[0] - top.p[0], t.p[2] - top.p[2])).toBeLessThan(0.001);
  } else {
    const newer = pile.find(t => t !== aim)!;
    const dz = newer.p[2] - aim.p[2];
    expect(Math.abs(dz - shift)).toBeLessThan(0.005);
    expect(Math.abs(newer.p[0] - aim.p[0])).toBeLessThan(0.005);
    if (shift < 0.088) expect(newer.p[1]).toBeGreaterThan(aim.p[1]);
  }
  const want = shift ? aim.id : top.id;
  // The shifted print begins 23.5 mm behind the old centre. The ray is
  // 32 mm behind it; the grasp's pinch is 26.25 mm in front of its aim.
  const edge = shift === 0.03;
  // For a covered pile press the visible TOP face, both at centre and
  // 5 mm toward the player. Neither asks the mouse to aim below a surface.
  const face = shift ? aim : top;
  const point = mode === "mouse"
    ? mouseDown(n, add(face.p, [0, 0.00025, edge ? -0.032 : lower && !shift ? 0.005 : 0]))
    : controller(n).close(aim.id, mode, edge ? -0.058 : 0);
  if (edge && mode !== "mouse") {
    expect(point[2] - aim.p[2]).toBeLessThan(-0.0235);
    expect(point[2] - aim.p[2]).toBeGreaterThan(-0.0535);
  }
  const held = () => w.hands.right.holds ?? w.hands.left.holds;
  const start = w.tick;
  while (!held() && w.tick - start < 300) e.step(1);
  const row = JSON.stringify({ count, shift, mode, aim: mode === "mouse" ? face.id : aim.id, lower, want, held: held(), start, dt: w.tick - start, point, before });
  console.log("[print.stack-grab]", row);
  expect(held(), row).toBe(want);
}

describe.each(["mouse", "trigger", "squeeze"] as const)("developed print by %s", mode => {
  // B9805: #2 steps forward and #3 steps partway back. Neither reach
  // touches #2, but #3 hides only one of the two points on #1.
  for (const dz of [-0.032, -0.045]) it("selects the visible staircase layer at offset " + dz, () => {
    const n = startNight({ preset: "night.later", seed: 1987, script: [
      { tick: 30, presses: ["shop.buy:camera"] }, { tick: 960, presses: [snap] },
    ] });
    const e = n.engine, w = e.world;
    e.step(1260);
    setAside(n, 0.030, 0.014);
    const pile = w.things.list.filter(t => t.kind === "print" && t.where === "table").sort((a, b) => a.p[1] - b.p[1]);
    expect(pile.map(t => t.id)).toEqual(["made.1", "made.2", "made.3"]);
    expect(pile.every(t => t.asleep && !t.heldBy)).toBe(true);
    const [bottom, middle, top] = pile;
    const want = dz === -0.032 ? top : bottom;
    const target: Vec3 = [bottom.p[0], want.p[1] + 0.00025, bottom.p[2] + dz];
    if (mode === "mouse") mouseDown(n, target);
    const point = mode === "mouse" ? target : controller(n).close(bottom.id, mode, dz - 0.02625);
    const covers = (p: Vec3) => Math.abs(p[0] - point[0]) < 0.044 && Math.abs(p[2] - point[2]) < 0.0535;
    expect(covers(bottom.p)).toBe(true);
    expect(covers(middle.p)).toBe(false);
    expect(covers(top.p)).toBe(want === top);
    const start = w.tick;
    while (!w.hands.right.holds && !w.hands.left.holds && w.tick - start < 300) e.step(1);
    const held = w.hands.right.holds ?? w.hands.left.holds;
    console.log("[staircase]", { mode, dz, point, held, dt: w.tick - start });
    expect(held).toBe(want.id);
  }, 60_000);
  it("takes the only print", () => run(mode, 1, false), 60_000);
  for (const count of [2, 8]) {
    it("takes the top after " + count + " snaps", () => run(mode, count, false), 60_000);
    it("cannot take through the top after " + count + " snaps", () => run(mode, count, true), 60_000);
  }
  it("takes the exposed side of the lower print", () => run(mode, 1, true, 0.030), 60_000);
  it("takes a separated older print", () => run(mode, 1, true, 0.135), 60_000);
});

it("a seated press without leaning cannot take the distant print", () => {
  const n = startNight({ preset: "night.later", seed: 1987, script: [
    { tick: 30, presses: ["shop.buy:camera"] }, { tick: 960, presses: [snap] },
  ] });
  n.engine.step(1260);
  const w = n.engine.world, print = w.things.list.find(t => t.kind === "print")!;
  mouseDown(n, add(print.p, [0, 0.00025, 0]), false);
  for (let i = 0; i < 300; i++) {
    n.engine.step(1);
    if (w.hands.left.holds || w.hands.right.holds) throw Error("unleaned grab at " + w.tick);
  }
}, 60_000);
