import { readFileSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../src/core/config";
import { makeActorStudy } from "../../src/capture/studies/actors";

// CPU geometry checks. Parse the actual shipped vertices, skin, inverse
// binds and morph tracks. No DOM image decoding or WebGL in this test.
function disk() {
  return vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async url => {
    const bytes = readFileSync("public" + url);
    const loader = new GLTFLoader().register(() => ({
      name: "geometry-only", loadTexture: async () => new T.Texture(),
    }));
    return loader.parseAsync(Uint8Array.from(bytes).buffer, "");
  });
}
afterEach(() => { vi.restoreAllMocks(); });

const box = (actor: T.Object3D) => new T.Box3().setFromObject(actor, true);
const roots = (scene: T.Scene) => scene.children.filter(o => o instanceof T.Group);
const pos = (actor: T.Object3D, name: string) => actor.getObjectByName(name)!.getWorldPosition(new T.Vector3());

const tiers = ["rough", "film"] as const;
it.each(tiers.flatMap(tier => ["sal", "vince", "donnie"].map(man => ({ tier, man }))))("$tier $man: the four actual morph poses, in F order", async ({ tier, man }) => {
  const files = disk();
  const study = await makeActorStudy(man + ".faces", config, tier, "/");
  try {
    expect(files.mock.calls.map(c => c[0])).toEqual(["body","head"].map(k => "/assets/men/" + man + "-" + k + "." + tier + ".glb"));
    const cells = roots(study.scene);
    expect(cells.map(c => c.name.split(".")[1])).toEqual(config.faces.expressions.order);
    const weights = cells.map(actor => {
      let skin: T.Mesh | undefined;
      // Donnie's separate teeth also have a jaw track; inspect the full facial surface.
      actor.traverse(o => { if (o instanceof T.Mesh && o.morphTargetDictionary?.browDownRight !== undefined) skin = o; });
      const mesh = skin!;
      return (name: string) => mesh.morphTargetInfluences![mesh.morphTargetDictionary![name]];
    });
    expect(weights[1]("jawOpen")).toBeGreaterThan(weights[0]("jawOpen"));
    expect(weights[2]("browDownRight")).toBeGreaterThan(weights[0]("browDownRight"));
    expect(weights[3]("browOuterUpLeft")).toBeGreaterThan(weights[3]("browOuterUpRight"));
    for (const eye of ["eyeball_L", "eyeball_R"]) {
      const at = (i: number) => cells[i].getObjectByName(eye)!.quaternion;
      expect(at(0).angleTo(at(3))).toBeGreaterThan(0.1);
    }
    cells.forEach((actor, i) => {
      const p = pos(actor, man + "_head_mount").project(study.camera);
      expect(p.x * (i % 2 ? 1 : -1)).toBeGreaterThan(0.1);
      expect(p.y * (i < 2 ? 1 : -1)).toBeGreaterThan(0.1);
      expect(Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z))).toBeLessThan(1);
    });
  } finally { study.dispose(); }
}, 60000);

it.each(tiers.flatMap(tier => ["men.lineup", "sal.sheet", "vince.sheet", "donnie.sheet"].map(name => ({ tier, name }))))("$tier $name: standing rigs, floor and frame", async ({ tier, name }) => {
  disk();
  const study = await makeActorStudy(name, config, tier, "/");
  try {
    const models = roots(study.scene);
    const lineup = name === "men.lineup";
    expect(models.map(a => a.name.split(".")[lineup ? 0 : 1])).toEqual(lineup ? ["Vince","Sal","Donnie"] : ["front","side","back"]);
    if (!lineup) expect(models.map(m => m.rotation.y)).toEqual([0, name === "sal.sheet" ? Math.PI / 2 : -Math.PI / 2, Math.PI]);
    const boxes = models.map(box);
    console.log(tier, name, "standing height m", boxes.map(b => b.max.y.toFixed(4)));
    if (lineup) {
      expect(boxes[0].max.y).toBeGreaterThan(boxes[2].max.y);
      expect(boxes[2].max.y).toBeGreaterThan(boxes[1].max.y);
    }
    models.forEach((actor,i) => {
      const bounds = boxes[i];
      expect(bounds.min.y).toBeCloseTo(0, 5);
      expect(actor.scale.toArray()).toEqual([1,1,1]);
      expect(actor.position.z).toBe(0);
      if (i) expect(bounds.min.x).toBeGreaterThan(boxes[i-1].max.x);
      for (const side of ["L","R"]) {
        const hip = pos(actor, "thigh_" + side), knee = pos(actor, "shin_" + side), ankle = pos(actor, "foot_" + side);
        expect(hip.y - knee.y).toBeGreaterThan(0.2);
        expect(knee.y - ankle.y).toBeGreaterThan(0.2);
        expect(Math.abs(ankle.y - pos(actor, "foot_L").y)).toBeLessThan(0.005);
      }
      actor.traverse(o => { if (o.name.includes("standin")) throw new Error(o.name); });
    });
    for (const aspect of [2400/1792, 16/9, 9/16]) {
      study.frame(aspect);
      expect(study.camera.focus).toBe(study.camera.position.z);
      for (const b of boxes) for (const p of [b.min, b.max]) {
        const ndc = p.clone().project(study.camera);
        expect(Math.max(...ndc.toArray().map(Math.abs))).toBeLessThan(1);
      }
    }
    expect(() => study.frame(0)).toThrow();
  } finally { study.dispose(); study.dispose(); }
  expect(study.scene.children).toHaveLength(0);
}, 60000);

it("rejects unknown names and missing assets without an alternate model", async () => {
  const load = vi.spyOn(GLTFLoader.prototype, "loadAsync").mockRejectedValue(new Error("no file"));
  await expect(makeActorStudy("sal.seat", config, "film", "/")).rejects.toThrow("Unknown");
  expect(load).not.toHaveBeenCalled();
  await expect(makeActorStudy("vince.faces", config, "preview", "/sub/")).rejects.toThrow("no file");
  expect(load.mock.calls.map(c => c[0])).toEqual(["/sub/assets/men/vince-body.film.glb"]);
});
