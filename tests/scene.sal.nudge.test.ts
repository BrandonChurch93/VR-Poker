// B9193: a player who waits. Read the drawn skin, not the puppet's target or
// the name of a performance: the shipped body used to hold still for both raps.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { seatSal, type BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { actionMarks } from "../src/scenes/sal/puppet/api";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { makeThing } from "../src/scenes/table/things";

const k = clockNumbers().tickHz / config.clock.puppetStepHz;
const position = (node: THREE.Object3D) => node.getWorldPosition(new THREE.Vector3());

// All vertices weighted to his right hand, including the curled knuckles.
const rightSkin = (man: BuiltSal) => {
  const vertices: [THREE.SkinnedMesh, number][] = [];
  man.body.root.traverse((node) => {
    const mesh = node as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const si = mesh.geometry.getAttribute("skinIndex");
    const sw = mesh.geometry.getAttribute("skinWeight");
    const right = mesh.skeleton.bones.map(b => /^(hand|index|middle|ring|little|thumb).*_R$/.test(b.name));
    for (let i = 0; i < si.count; i++) {
      let weight = 0;
      for (let j = 0; j < 4; j++) if (right[si.getComponent(i, j)]) weight += sw.getComponent(i, j);
      if (weight > 0.25) vertices.push([mesh, i]);
    }
  });
  expect(vertices.length).toBeGreaterThan(100);
  return (things: readonly Thing[]) => {
    const boxes = things.filter(t => t.where === "table").map(t => ({
      p: new THREE.Vector3(...t.p), q: new THREE.Quaternion(...t.q).invert(),
      half: new THREE.Vector3(...kindOf(t.kind).size).multiplyScalar(0.5),
    }));
    const p = new THREE.Vector3(), d = new THREE.Vector3();
    let gap = Infinity, rail = Infinity, clearance = Infinity;
    man.root.updateMatrixWorld(true);
    for (const [mesh, i] of vertices) {
      mesh.getVertexPosition(i, p).applyMatrix4(mesh.matrixWorld);
      const r = Math.hypot(p.x, p.z);
      if (r < TABLE.feltRadius) gap = Math.min(gap, p.y - TABLE.feltY);
      else if (r < TABLE.radius) rail = Math.min(rail, p.y - TABLE.feltY - TABLE.railRise);
      for (const b of boxes) {
        d.subVectors(p, b.p).applyQuaternion(b.q);
        clearance = Math.min(clearance, Math.max(Math.abs(d.x) - b.half.x, Math.abs(d.y) - b.half.y, Math.abs(d.z) - b.half.z));
      }
    }
    return { gap, rail, clearance };
  };
};

describe("Sal nudges the waiting player", () => {
  // 1987: the ease out of a sip is just ending. 42: his roll under the approach.
  // 96: the second wait starts with his hand unusually far from the spot and hands off to a sip.
  const waits = [["rough", 5, 1], ["film", 5, 1], ["rough", 1987, 1], ["film", 42, 1], ["film", 96, 2]] as const;
  for (const [set, seed, nth] of waits) it.skipIf(!builtOnDisk(set))(`${set} seed ${seed}: two downbeats on the actual marks, one sound, then release`, async () => {
    const { engine } = startNight({ preset: "night.first", seed, mode: "live", autoplay: false });
    const w = engine.world;
    for (let i = 0; i < nth; i++) {
      while (w.tick < 5000 && w.men.Sal.action === "nudge") engine.step();
      while (w.tick < 5000 && w.men.Sal.action !== "nudge") engine.step();
    }
    const start = w.men.Sal.actionSince;
    expect(w.men.Sal.action).toBe("nudge");
    expect(w.men.Sal.actionUntil - start).toBe(12 * k);
    const knocks = actionMarks(w, "Sal").filter(m => m.mark === "knock").map(m => m.tick);
    expect(knocks).toEqual([start + 14, start + 34]);
    const man = await joinFromDisk(set);
    try {
      seatSal(man, config);
      const skin = rightSkin(man);
      const wrist = man.root.getObjectByName("hand_R")!;
      const steps: ReturnType<typeof skin>[] = [];
      let moved = 0, held = 0;
      let last, lastHold;
      for (let tick = start; tick <= start + 13 * k; tick++) {
        engine.step(tick - w.tick);
        man.drawAt(w, tick);
        const at = position(wrist), hold = position(man.body.holds.R);
        if ((tick - start) % k === 0) {
          steps.push(skin(w.things.list));
          if (last && lastHold) {
            moved = Math.max(moved, at.distanceTo(last));
            held = Math.max(held, hold.distanceTo(lastHold));
          }
        } else {
          expect(at.distanceTo(last!)).toBeLessThan(0.00001);
          expect(hold.distanceTo(lastHold!)).toBeLessThan(0.00001);
        }
        last = at;
        lastHold = hold;
      }
      const plays = w.sound.events.filter(e => e.action === "play" && e.id === "table.knock" && e.source === "seat:Sal" && e.tick >= start);
      expect(plays.map(e => e.tick)).toEqual([knocks[0]]);
      expect(w.men.Sal.action).toBe(nth === 2 ? "sip" : "idle");
      const gaps = steps.map(s => s.gap);
      const worst = (key: "rail" | "clearance") => Math.min(...steps.map(s => s[key]));
      console.log({ set, seed, start, knocks, gapsMm: gaps.map(g => +(g * 1000).toFixed(2)), moved, held, rail: worst("rail"), clearance: worst("clearance") });
      expect(gaps.flatMap((g, i) => g <= 0.002 ? [i] : [])).toEqual(knocks.map(t => Math.floor((t - start) / k)));
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(-0.0001);
      expect(gaps[6]).toBeGreaterThan(0.025);
      expect(Math.max(held, moved)).toBeLessThanOrEqual(0.06);
      expect(worst("rail")).toBeGreaterThan(0);
      expect(worst("clearance")).toBeGreaterThan(0);
    } finally {
      man.dispose();
    }
  }, 60_000);

  it.skipIf(!builtOnDisk("rough"))("no pull on the fan or look, no second rap after a cut, no claim on a delivery", async () => {
    const { engine } = startNight({ preset: "night.first", seed: 5, mode: "live", autoplay: false });
    const w = engine.world;
    while (w.tick < 5000 && w.men.Sal.action !== "nudge") engine.step();
    const s = w.men.Sal, start = s.actionSince;
    expect(s.action).toBe("nudge");
    const man = await joinFromDisk("rough");
    try {
      seatSal(man, config);
      const pose = (tick: number) => {
        man.drawAt(w, tick);
        return { right: position(man.body.holds.R), fan: position(man.body.holds.L), head: position(man.body.head) };
      };
      const down = pose(start + 14);
      const obstacle = makeThing(w.things, "glass", [-0.16, TABLE.feltY + 0.043, -0.43]);
      const blocked = pose(start + 14);
      expect(blocked.right.y - down.right.y).toBeGreaterThan(0.07);
      expect(blocked.head.distanceTo(down.head)).toBeLessThan(1e-6);
      expect(blocked.fan.distanceTo(down.fan)).toBeLessThan(1e-6);
      obstacle.where = "away";
      pose(start + 34);
      expect(pose(start + 14)).toEqual(down);

      const cut = start + 15;
      s.before = { action: "nudge", variant: 0, since: start, span: 12 * k, line: null, lineSince: 0 };
      s.cut = true;
      s.cutOf = { ...s.before };
      s.action = "idle";
      s.actionSince = cut;
      s.actionUntil = cut + 40;
      let prev = down.right;
      for (let tick = cut; tick <= start + 35; tick += k) {
        const next = pose(tick).right;
        expect(next.distanceTo(prev)).toBeLessThan(0.06);
        if (tick >= cut + 2 * k) expect(next.y - down.right.y).toBeGreaterThan(0.07);
        prev = next;
      }
      s.action = "serve";
      w.shop.serve = { uid: "bought.cut", item: "glass", phase: "reaching_under", since: cut };
      const serving = pose(cut + k);
      s.before = null;
      s.cutOf = null;
      s.cut = false;
      expect(pose(cut + k).right.distanceTo(serving.right)).toBeLessThan(0.001);
    } finally {
      man.dispose();
    }
  }, 60_000);
});
