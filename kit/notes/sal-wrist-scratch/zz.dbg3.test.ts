import * as THREE from "three";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
it("dbg3", async () => {
  const man = await joinFromDisk("rough"); seatSal(man, config);
  const k = 4;
  const [action, variant, steps] = (process.env.ENDED ?? "fold:1:12").split(":");
  const world = emptyWorld(config, 2);
  if (!process.env.NOGLASS) tableSystem.init(world, { config, random: createRandom(config.seed), clock: clockNumbers() } as Ctx);
  const since = 2000, idleAt = since + Number(steps) * k;
  const endedB: Before = { action: action!, variant: Number(variant), since, line: null, lineSince: -1 };
  const H = man.root.getObjectByName(process.env.DBGHAND ?? "hand_L")!;
  const p = new THREE.Vector3(), c = new THREE.Vector3();
  for (let tick = idleAt - 2 * k; tick <= idleAt + Number(process.env.UPTO ?? 9) * k; tick += k) {
    world.tick = tick;
    const s = world.men.Sal as unknown as Record<string, unknown>;
    if (tick < idleAt) Object.assign(s, { action, variant: Number(variant), actionSince: since, actionUntil: process.env.UNTIL ? since + Number(process.env.UNTIL) : idleAt, cut: false, cutOf: null, before: null, befores: [], homing: null });
    else Object.assign(s, { action: "idle", variant: 0, actionSince: idleAt, actionUntil: idleAt + 4000, cut: false, cutOf: null, before: endedB, befores: [endedB], homing: null });
    console.log(`== t${(tick - idleAt) / k}`);
    const shown = man.drawAt(world, tick);
    H.getWorldPosition(c);
    console.log(`t${(tick - idleAt) / k} ${shown.now.name}@${shown.now.step} ${shown.now.as} step ${(p.distanceTo(c) * 1000).toFixed(1)} pos ${c.x.toFixed(3)},${c.y.toFixed(3)},${c.z.toFixed(3)}`);
    p.copy(c);
  }
}, 120000);
