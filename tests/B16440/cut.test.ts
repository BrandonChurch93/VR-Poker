import { expect, it } from "vitest";
import { Vector3, type Object3D, type SkinnedMesh } from "three";
import { kindOf } from "../../src/scenes/table/kinds";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Before } from "../../src/core/world";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { system as table } from "../../src/scenes/table";

for (const tier of ["rough", "film"] as const) it(tier + " · left hold returning from a cut sip, fresh seek and reverse", async () => {
  const m = await joinFromDisk(tier);
  try {
    seatSal(m, config);
    const mesh = m.root.getObjectByName("sal_body") as SkinnedMesh;
    const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
    const bones = new Set<number>();
    m.root.getObjectByName("forearm_L")!.traverse(node => bones.add(mesh.skeleton.bones.indexOf(node as typeof mesh.skeleton.bones[number])));
    const vertices: number[] = [];
    for (let i = 0; i < position.count; ++i) {
      let sum = 0;
      for (let j = 0; j < 4; ++j) if (bones.has(skinIndex.getComponent(i, j))) sum += skinWeight.getComponent(i, j);
      if (sum > .5) vertices.push(i);
    }
    expect(vertices.length).toBeGreaterThan(0);
    const size = kindOf("glass").size;
    let deepest = 0;
    const clock = clockNumbers(), k = clock.tickHz / config.clock.puppetStepHz;
    const state = (plain: boolean) => {
      const w = emptyWorld(config, 2);
      table.init(w, { config, random: createRandom(config.seed), clock });
      expect(w.things.list.some(t => t.id === "glass.Sal" && t.where === "table")).toBe(true);
      const before = (action: string, variant: number, since: number): Before => ({ action, variant, since, line: null, lineSince: -1 });
      const deal = before("deal the draw", 0, 2000);
      const idle = before("idle", 0, plain ? 2000 : 2000 + 20 * k);
      const sip = before("sip", 1, plain ? 6000 : idle.since + k);
      const cutAt = sip.since + 3 * k;
      const history = plain ? [idle] : [idle, deal];
      return (step: number) => {
        w.tick = cutAt + step * k;
        Object.assign(w.men.Sal, step < 0
          ? { action: "sip", variant: 1, actionSince: sip.since, actionUntil: sip.since + 4000, cut: false, cutOf: null, before: idle, befores: history, homing: null }
          : { action: "idle", variant: 0, actionSince: cutAt, actionUntil: cutAt + 4000, cut: true, cutOf: sip, before: sip, befores: [sip, ...history], homing: { ...sip, cutAt } });
        m.drawAt(w, w.tick);
        const glass = w.things.list.find(t => t.id === "glass.Sal")!;
        const v = new Vector3();
        m.root.updateMatrixWorld(true);
        for (const i of vertices) {
          mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
          deepest = Math.max(deepest, Math.min(size[0] / 2 - Math.hypot(v.x - glass.p[0], v.z - glass.p[2]), size[1] / 2 - Math.abs(v.y - glass.p[1])));
        }
        const pos = (node: Object3D) => node.getWorldPosition(new Vector3());
        return [pos(m.body.holds.L as unknown as Object3D), pos(m.root.getObjectByName("hand_L")!), pos(m.body.holds.R as unknown as Object3D), pos(m.root.getObjectByName("hand_R")!)];
      };
    };
    const cut = state(false), plain = state(true);
    const steps = Array.from({ length: 11 }, (_, i) => i - 1);
    const seek = cut(2);
    const draw = steps.map(cut), ref = steps.map(plain);
    const distance = (a: Vector3[], b: Vector3[]) => a.map((p, i) => p.distanceTo(b[i]) * 1000);
    const diff = (rows: Vector3[][]) => rows.slice(1).map((r,i) => distance(r,rows[i]));
    const moves = diff(draw), own = diff(ref);
    console.log("steps", JSON.stringify({ tier, moves, own }));
    expect(Math.max(...distance(seek, draw[3]))).toBeLessThan(1e-6);
    for (let i = steps.length - 1; i >= 0; --i) expect(Math.max(...distance(cut(steps[i]), draw[i]))).toBeLessThan(1e-6);
    console.log("glass", { tier, vertices: vertices.length, deepest });
    expect(deepest).toBeLessThanOrEqual(.002);
    for (const [i, row] of moves.entries()) for (const [j, mm] of row.entries()) expect(mm).toBeLessThanOrEqual(60 + own[i][j]);
  } finally {
    m.dispose();
  }
}, 60000);
