// Run with node --import tsx tests/sal-pose-cost/digest.ts film (and rough).
// Compare the printed digests on both revisions with the same runtime and assets.
import { createHash } from "node:crypto";
import * as THREE from "three";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import type { Stage } from "../../src/core/world";
import { builtSal } from "../../src/scenes/sal/built";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { SAL } from "../../src/scenes/sal/character";
import { readTheList } from "../../src/sound/testing/listread";

const tier = process.argv[2];
if (tier !== "film" && tier !== "rough") throw new Error("Specify film or rough");

// Don't update matrices here: stale ones should fail the comparison. Hash the
// actual doubles (including signed zeros), not rounded or serialized numbers.
function digest(root: THREE.Object3D) {
  const hash = createHash("sha256");
  let frames = 0;
  let data = new Float64Array(8192);
  let offset = 0;
  const visit = (o: THREE.Object3D) => {
    const morph = (o as THREE.Mesh).morphTargetInfluences;
    const size = 44 + (morph?.length ?? 0);
    if (offset + size > data.length) {
      const next = new Float64Array(2 * (offset + size));
      next.set(data);
      data = next;
    }
    o.position.toArray(data, offset);
    o.quaternion.toArray(data, offset + 3);
    o.scale.toArray(data, offset + 7);
    data.set(o.matrix.elements, offset + 10);
    data.set(o.matrixWorld.elements, offset + 26);
    data[offset + 42] = Number(o.visible);
    data[offset + 43] = o.children.length;
    if (morph) data.set(morph, offset + 44);
    offset += size;
  };
  return {
    sample() {
      offset = 0;
      root.traverse(visit);
      hash.update(data.subarray(0, offset));
      frames++;
    },
    report(label: string) {
      console.log(tier, label, frames, hash.digest("hex"));
    },
  };
}

const clips = await joinFromDisk(tier);
const all = digest(clips.root);
for (const [name, clip] of clips.clips) {
  for (let step = 0; step < clip.steps; step++) {
    clips.pose(name, step);
    all.sample();
  }
}
all.report(`${clips.clips.size} clips`);
clips.dispose();

const read = await readTheList();
if (!read.linesTimed) throw new Error("Missing list");
const standIn = (): never => { throw new Error("Unexpected stand-in"); };
const stage = {
  root: new THREE.Group(), scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn,
} as Stage;
stage.scene.add(stage.root);
const man = await joinFromDisk(tier);
const sal = await builtSal({ site: "/", standIn, load: async () => man })(SAL, stage,
  { config, random: createRandom(config.seed), clock: clockNumbers() });
const night = digest(man.root);
const seed = 2;
const { engine } = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
while (!engine.world.game.over) {
  engine.step(1);
  sal.draw(engine.world, {
    tick: engine.world.tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false,
  });
  night.sample();
}
night.report("night.first");
sal.dispose?.();
