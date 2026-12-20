import { expect, it } from "vitest";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { Inputs } from "../../src/core/world";
import { scriptFor } from "../../src/hands/player-script";
import { headLean, shoulderFor, SLEEVE } from "../../src/hands/sleeve";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { trackedHand } from "../../src/hands/sources/tracked";
import { tablePort } from "../../src/hands/table-port";
import { TABLE } from "../../src/scenes/table/layout";
import { kindOf } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { homeOf } from "../../src/scenes/table/queries";
import { readTheList } from "../../src/sound/testing/listread";

// Distinct visit, not a re-run of B14906. Hold the player's view on his
// money well past the reachable deadline. Only then turn to the right.
it("same-side fingers, visible wait, first fully hidden horizontal exit during a live turn", async () => {
  await readTheList();
  const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const aspect = 16 / 9, fy = eyesFovDegrees(config, aspect);
  const camera = new THREE.PerspectiveCamera(fy, aspect, .05, 60);
  const fx = 2 * THREE.MathUtils.radToDeg(Math.atan(aspect * Math.tan(THREE.MathUtils.degToRad(fy / 2))));
  const watch = new THREE.Quaternion(), right = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.26, -1.46, 0, "YXZ"));
  const ease = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u*u*(3-2*u); };
  let start = -1;
  setSource({ name: hands.name, at(tick, world) {
    const raw = hands.at(tick, world);
    if (start < 0) return raw;
    const dt = tick - start, { left, right: r } = raw.hands;
    if (dt <= 36) watch.set(...raw.head.q);
    const q = watch.clone().slerp(right, ease((dt-360)/70)).toArray();
    const lean = .145*ease(dt/30)*(1-ease((dt-57)/36));
    const input: Inputs & { desktopFovXDegrees: number } = {
      tick, head: { p: [0, config.seat.eyeHeightM, .9-lean], q },
      hands: { left: trackedHand("left", left.joints, left), right: trackedHand("right", r.joints, r) },
      desktopFovYDegrees: fy, desktopFovXDegrees: fx, presses: [],
    };
    return input;
  }});
  const wait = (ready: () => boolean) => {
    while (!ready() && w.tick < 4500) engine.step(1);
    expect(ready()).toBe(true);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => hands.idle() && w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  const t = moneyOf(w.things, "You").filter(t => t.kind === "stack" && t.where === "table" && t.asleep)
    .sort((a,b) => b.p[1] - a.p[1])[0]!;
  const [x, z] = homeOf(w.things, t)!.at;
  const pile = new THREE.Vector3(x, t.p[1], z);
  const radius = Math.hypot(...kindOf("stack").size) / 2;
  const ledger = () => JSON.stringify([w.game.stepNumber, w.game.pending, w.game.view!.potDollars,
    worthOf(potOf(w.things)), worthOf(moneyOf(w.things, "You")), w.game.view!.seats.You.dollars]);
  const before = ledger();
  start = w.tick;
  hands.add([{ do:"take", hand:"left", thing:t.id }, { do:"toss", hand:"left", toward:[-.32,1.31] }, { do:"rest", hand:"left" }]);
  let held = -1, edge = -1, released = -1, floor = -1, settled = -1, first = -1, landed = -1, receipts = 0;
  let peakArm = 0, lastClearance = 0;
  const origin = new THREE.Vector3();
  const notes: unknown[] = [];
  for (let i=0; i<480; i++) {
    const tick = w.tick;
    engine.step(1);
    for (const side of ["left","right"] as const) {
      const wrist = w.hands[side].wrist, lean = headLean(w);
      const shoulder = shoulderFor(side, { ...wrist, lean: lean ?? undefined, withHead: !!lean }, config);
      peakArm = Math.max(peakArm, new THREE.Vector3(...shoulder).distanceTo(new THREE.Vector3(...wrist.p)));
    }
    expect(ledger()).toBe(before);
    expect(w.things.list.filter(o => o.id === t.id)).toHaveLength(1);
    expect(t.owner).toBe("You");
    expect(t.data.spot).toBe("pile");
    expect(w.hands.moves).toEqual([]);
    expect(w.things.happened.some(e => e.id === t.id && e.what === "came_back")).toBe(false);
    expect(t.where).not.toBe("man");
    for (const man of Object.values(w.men)) expect(man.handback?.id).not.toBe(t.id);
    if (held < 0 && t.heldBy === "left" && w.hands.left.holds === t.id) held = tick;
    if (held < 0) continue;
    if (edge < 0 && Math.hypot(t.p[0], t.p[2]) > TABLE.radius) edge = tick;
    if (released < 0 && !t.heldBy) released = tick;
    if (t.where === "floor" && floor < 0) floor = tick;
    if (t.where === "floor" && t.asleep && settled < 0) { settled = tick; origin.set(...t.p); }
    if (settled < 0) continue;
    camera.position.set(...w.hands.head.p);
    camera.quaternion.set(...w.hands.head.q);
    camera.updateMatrixWorld(true);
    const field = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const clearance = (p: THREE.Vector3) => -Math.min(...field.planes.map(plane => plane.distanceToPoint(p)));
    const home = clearance(pile), source = clearance(origin);
    if (first < 0 && home > radius && source > radius) {
      first = tick;
      const ndc = pile.clone().project(camera).toArray();
      notes.push({ tick, lastClearance, home, source, ndc, actual: [...t.p] });
      expect(ndc[0]).toBeLessThan(-1);
      expect(Math.abs(ndc[1])).toBeLessThan(1);
    }
    lastClearance = home;
    if (first < 0) {
      expect(t.where).toBe("floor");
      expect(t.p).toEqual(origin.toArray());
      expect(t.data.stackExit).toBe(edge);
    } else {
      if (landed < 0) landed = tick;
      expect(t.where).toBe("table");
      expect(t.asleep).toBe(true);
      expect(t.data.stackExit).toBeUndefined();
      expect(t.data.stackLiftTicks).toBeUndefined();
      expect(t.data.path).toBe(false);
      expect(pile.distanceTo(new THREE.Vector3(...t.p))).toBeLessThan(1e-6);
      receipts += w.things.happened.filter(e => e.id === t.id && e.what === "landed" && e.speed === 0 && e.on === "felt").length;
    }
  }
  console.log("SEAT18", JSON.stringify({ start, held, edge, released, floor, settled, first, landed, receipts, peakArm,
    origin:origin.toArray(), pile:pile.toArray(), radius, fx, fy, notes, before, after:ledger() }));
  expect(hands.skipped).toEqual([]);
  expect(peakArm).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM);
  expect(held >= 0 && held < edge && edge < released && released < floor && floor <= settled).toBe(true);
  expect(first - edge).toBeGreaterThan(config.clock.tickHz * config.shop.returnSeconds);
  expect(landed).toBe(first);
  expect(receipts).toBe(1);
}, 60000);
