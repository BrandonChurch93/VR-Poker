import { expect, it } from "vitest";
import { kindOf } from "../../src/scenes/table/kinds";
import { Vector3, type SkinnedMesh, type Object3D } from "three";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, type Before } from "../../src/core/world";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { system as table } from "../../src/scenes/table";

for (const tier of ["rough", "film"] as const) it(tier + " · mixed starts after dealing, both wrists vs plain", async () => {
  const man = await joinFromDisk(tier);
  try {
    seatSal(man, config);
    const mesh = man.root.getObjectByName("sal_body") as SkinnedMesh;
    const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
    const bones = new Set<number>();
    man.root.getObjectByName("forearm_L")!.traverse(node => bones.add(mesh.skeleton.bones.indexOf(node as typeof mesh.skeleton.bones[number])));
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
    const hands = ["hand_L","hand_R"].map(id => man.root.getObjectByName(id)!);
    hands.push(man.body.holds.L as unknown as Object3D, man.body.holds.R as unknown as Object3D);
    const read = (action: string, age: number) => {
      const w = emptyWorld(config, 2);
      table.init(w, { config, random: createRandom(config.seed), clock });
      const prior = (action: string, since: number): Before => ({ action, since, variant: 0, line: null, lineSince: -1 });
      const deal = prior(action, 2000);
      const idle = prior("idle", age ? 2000 + 20 * k : 2000);
      const start = age ? idle.since + age * k : 6000;
      const history = age ? [deal] : [];
      const at = (step: number) => {
        w.tick = start + step * k;
        Object.assign(w.men.Sal, { variant: 0, cut: false, cutOf: null, homing: null }, step < 0
          ? { action: "idle", actionSince: idle.since, actionUntil: start, before: history[0] ?? null, befores: history }
          : { action: "sip", actionSince: start, actionUntil: start + 4000, before: idle, befores: [idle,...history] });
        man.drawAt(w, w.tick);
        const glass = w.things.list.find(t => t.id === "glass.Sal")!;
        const v = new Vector3();
        man.root.updateMatrixWorld(true);
        for (const i of vertices) {
          mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
          deepest = Math.max(deepest, Math.min(size[0] / 2 - Math.hypot(v.x - glass.p[0], v.z - glass.p[2]), size[1] / 2 - Math.abs(v.y - glass.p[1])));
        }
        return hands.map(h => h.getWorldPosition(new Vector3()));
      };
      const seek = at(5);
      const rows = Array.from({ length: 11 }, (_, i) => at(i - 1));
      for (let i = rows.length - 1; i >= 0; --i) {
        const back = at(i - 1);
        for (const [j, p] of rows[i].entries()) {
          expect.soft(back[j].distanceTo(p)).toBeLessThan(1e-9);
          if (i === 6) expect.soft(seek[j].distanceTo(p)).toBeLessThan(1e-9);
        }
      }
      const mm = rows.slice(1).map((row, i) => row.map((v,j) => v.distanceTo(rows[i][j]) * 1000));
      console.log("start " + JSON.stringify({ tier, action, age, mm }));
      return mm;
    };
    const own = read("idle", 0);
    for (const [action, age] of [["deal the draw",1],["dealer draws",1],["dealer draws",2]] as const) {
      const rows = read(action, age);
      for (const [step, row] of rows.entries()) for (const [side, mm] of row.entries())
        expect.soft(mm, action + " " + age + " step " + step + " " + hands[side].name).toBeLessThanOrEqual(60 + own[step][side]);
    }
    console.log("glass", { tier, vertices: vertices.length, deepest });
    expect(deepest).toBeLessThanOrEqual(.002);
  } finally { man.dispose(); }
}, 60000);
