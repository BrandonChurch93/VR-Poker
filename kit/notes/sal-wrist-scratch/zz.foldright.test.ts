// SCRATCH debug, never committed: his right wrist on the fold's last steps and the idle's first, the table on and off.
import * as THREE from "three";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
type G = { __zzFoldOff?: boolean };
const g = globalThis as unknown as G;
it("zz foldright", async () => {
  const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
  const out: string[] = [];
  const man = await joinFromDisk("rough");
  seatSal(man, config);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const world = emptyWorld(config, 2);
  tableSystem.init(world, ctx);
  const since = 6000;
  const longIdle: Before = { action: "idle", variant: 0, since: 2000, line: null, lineSince: -1 };
  const names = ["hand_R", "forearm_R", "upper_arm_R", "hand_L"];
  for (const variant of [1, 0]) for (const off of [true, false]) {
    let prev: THREE.Vector3[] | null = null;
    for (let step = 3; step <= 15; step++) {
      g.__zzFoldOff = off;
      const ended: Before = { action: "fold", variant, since, line: null, lineSince: -1 };
      world.tick = since + step * k;
      Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 12
        ? { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: longIdle, befores: [longIdle], homing: null }
        : { action: "idle", variant: 0, actionSince: since + 12 * k, actionUntil: since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });
      man.drawAt(world, world.tick, {});
      man.root.updateMatrixWorld(true);
      g.__zzFoldOff = false;
      const p = names.map((n) => man.root.getObjectByName(n)!.getWorldPosition(new THREE.Vector3()));
      const q = man.root.getObjectByName("hand_R")!.quaternion.toArray().map((v) => v.toFixed(3)).join(",");
      const qf = man.root.getObjectByName("forearm_R")!.quaternion.toArray().map((v) => v.toFixed(3)).join(",");
      out.push(`RIGHT v${variant} table ${off ? "off" : "on "} step ${String(step).padStart(2)} | ${names.map((n, i) => `${n} ${prev ? (p[i]!.distanceTo(prev[i]!) * 1000).toFixed(1).padStart(6) : "     -"}`).join(" | ")} mm | hand_R at (${p[0]!.toArray().map((v) => (v * 1000).toFixed(1)).join(", ")}) | hand_R turn [${q}] forearm_R turn [${qf}]`);
      prev = p;
    }
  }
  console.log(out.join("\n"));
  man.dispose();
}, 600_000);
