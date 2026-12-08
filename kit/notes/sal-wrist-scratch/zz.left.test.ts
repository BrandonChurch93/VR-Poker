// SCRATCH, never committed: zz.bones with the counters of cost6_hook.py printed (LEFT lines).
// SCRATCH, never committed (the lead's B3712 (3)): every object under Sal's root after every draw of a whole
// night, as a digest a draw, so two trees can be compared bit for bit. Nothing is refreshed by the scratch:
// the local place, turn and size of every object and its world matrix as the draw left them go into the digest.
// env SEEDS (2,1987,3), TIER (film), LABEL (before); writes /tmp/zz/bones.<LABEL>.<TIER>.<seed>.txt, a line a draw.
// env VALS=<tick,tick,...>: also writes the whole numbers of those draws to /tmp/zz/bonevals.<LABEL>.<TIER>.<seed>.json.
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage } from "../src/core/world";
import { builtSal } from "../src/scenes/sal/built";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = (process.env.SEEDS ?? "2,1987,3").split(",").map(Number);
const TIER = (process.env.TIER ?? "film") as "film" | "rough";
const LABEL = process.env.LABEL ?? "before";
const VALS = new Set((process.env.VALS ?? "").split(",").filter((x) => x !== "").map(Number));
describe(`left ${LABEL} ${TIER}`, () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}`, async () => {
      const read = await readTheList();
      const g = globalThis as any; g.__zzSame = 0; g.__zzDiff = 0; g.__zzDiffMax = 0;
      expect(read.linesTimed).toBeGreaterThan(0);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const root = new THREE.Group();
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: TIER, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
      stage.scene.add(root);
      const sal = await builtSal({ site: "/", standIn: () => { throw new Error("stand-in asked"); }, load: () => joinFromDisk(TIER) })(SAL, stage, ctx);
      const objs: THREE.Object3D[] = [];
      root.traverse((o) => { objs.push(o); });
      const bones = objs.filter((o) => (o as THREE.Bone).isBone).length;
      const per = 3 + 4 + 3 + 16;
      const buf = new Float64Array(objs.length * per);
      const bytes = new Uint8Array(buf.buffer);
      const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = n.engine.world;
      const lines: string[] = [];
      const vals: Record<string, number[]> = {};
      while (!world.game.over) {
        n.engine.step(1);
        const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: TIER, diagnostic: "none", captions: false };
        sal.draw(world, f);
        let j = 0;
        for (const o of objs) {
          buf[j++] = o.position.x; buf[j++] = o.position.y; buf[j++] = o.position.z;
          buf[j++] = o.quaternion.x; buf[j++] = o.quaternion.y; buf[j++] = o.quaternion.z; buf[j++] = o.quaternion.w;
          buf[j++] = o.scale.x; buf[j++] = o.scale.y; buf[j++] = o.scale.z;
          const e = o.matrixWorld.elements;
          for (let q = 0; q < 16; q++) buf[j++] = e[q]!;
        }
        lines.push(`${world.tick} ${createHash("sha1").update(bytes).digest("hex").slice(0, 16)}`);
        if (VALS.has(world.tick)) vals[String(world.tick)] = Array.from(buf);
      }
      sal.dispose?.();
      writeFileSync(`/tmp/zz/bones.${LABEL}.${TIER}.${seed}.txt`, lines.join("\n") + "\n");
      if (VALS.size > 0) writeFileSync(`/tmp/zz/bonevals.${LABEL}.${TIER}.${seed}.json`, JSON.stringify({ names: objs.map((o) => o.name), per, vals }));
      console.log(`LEFT ${TIER} seed ${seed}: the measure after the arm is put back before stage 2: the first measure's two numbers again on ${g.__zzSame} calls, other numbers on ${g.__zzDiff} (the largest difference ${(1000 * g.__zzDiffMax).toFixed(6)} mm)`);
      console.log(`BONES ${LABEL} ${TIER} seed ${seed}: ${lines.length} draws, ${objs.length} objects under Sal's root (${bones} bones), ${per} numbers each; the digest of all draws ${createHash("sha1").update(lines.join("\n")).digest("hex").slice(0, 16)}`);
      expect(lines.length).toBeGreaterThan(1000);
    }, 900_000);
  }
});
