import * as THREE from "three";
import { readFileSync } from "node:fs";
import { it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
it("dbg2", async () => {
  const man = await joinFromDisk("rough"); seatSal(man, config);
  const k = 4;
  const night = JSON.parse(readFileSync("/tmp/state_77284.json", "utf8"));
  const skip = new Set(["action", "variant", "actionSince", "actionUntil", "cut", "cutOf", "before", "befores", "homing"]);
  const fields = Object.keys(night).filter((f) => !skip.has(f));
  const L = man.root.getObjectByName("hand_L")!;
  for (const group of [[], fields, ...fields.map((f) => [f])]) {
    const world = emptyWorld(config, 2);
    tableSystem.init(world, { config, random: createRandom(config.seed), clock: clockNumbers() } as Ctx);
    const variant = 2, c = 11, sipSince = 77216, cutAt = sipSince + c * k;
    const sipB: Before = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
    const s = world.men.Sal as unknown as Record<string, unknown>;
    const base = JSON.stringify(s);
    for (const f of group) s[f] = JSON.parse(JSON.stringify(night[f]));
    Object.assign(s, { action: "deal the draw", variant: 0, actionSince: cutAt, actionUntil: cutAt + 80, cut: true, cutOf: sipB, before: sipB, befores: [sipB], homing: { ...sipB, cutAt } });
    const p = new THREE.Vector3(), q = new THREE.Vector3();
    const out: string[] = [];
    for (let a = 2; a <= 7; a++) {
      const tick = cutAt + a * k; world.tick = tick; man.drawAt(world, tick); L.getWorldPosition(q);
      if (a > 2) out.push(`+${a} ${(p.distanceTo(q) * 1000).toFixed(1)}`);
      p.copy(q);
    }
    console.log(`FIELDS ${group.length === fields.length ? "ALL" : group.join(",") || "none"}: ${out.join("  ")}${group.length === 1 ? "  night " + JSON.stringify(night[group[0]!]).slice(0, 80) + " row " + JSON.stringify(JSON.parse(base)[group[0]!])?.slice(0, 60) : ""}`);
  }
}, 120000);
