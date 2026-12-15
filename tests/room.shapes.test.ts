// The room's shapes as Blender made them (public/models/room/room.<set>.glb, by pipeline/blender/room/build_room.py),
// read and built without a browser: nothing is rendered here. What is checked: the files are there and small enough to
// be hosted, each holds every object the room draws, the rough set is inside the share of the budget the room builder
// proposed, every part still flags itself as a stand-in, and draw() places what moves from the world alone.
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import partsFile from "../parts/PARTS.json";
import { clockNumbers, config } from "../src/core/config";
import { STAND_IN_COLOUR, STAND_IN_MARK, markStandIn, standInsSeen } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { PRESS, beads, door, fan, lamp, lampPlaces, neon, places, shell, system } from "../src/scenes/room";
import { PROPOSED_SHARE, SHAPE_NAMES, buildRoomShapes, loadShapes, shapeFile, shapeSetOf, type RoomShapes, type ShapeSet } from "../src/scenes/room/shapes";
import { buildFanRodGeometry, buildFanRotorGeometry } from "../src/scenes/room/fan";

const clock = clockNumbers();
const ctx = (seed: number): Ctx => ({ config, random: createRandom(seed), clock });
const stageOf = (): Stage => {
  const root = new THREE.Group();
  const scene = new THREE.Scene();
  scene.add(root);
  return { root, scene, camera: new THREE.PerspectiveCamera(), tier: "rough", standIn: (id, object) => markStandIn(id, object) };
};
const frameOf = (world: World, more: Partial<FrameInfo> = {}): FrameInfo => ({ tick: world.tick, shutter: 0, next: null, frame: -1, seed: world.seed, tier: "rough", diagnostic: "none", captions: false, ...more });
const run = (ticks: number, presses: Record<number, string> = {}, seed: number = config.seed): World => {
  const world = emptyWorld(config, seed);
  const c = ctx(seed);
  system.init(world, c);
  for (let tick = 0; tick < ticks; tick++) {
    const inputs = stillInputs(tick, config);
    if (presses[tick]) inputs.presses.push(presses[tick]);
    system.step(world, inputs, tick, c);
    world.tick = tick + 1;
  }
  return world;
};
const pathOf = (set: ShapeSet) => resolve(__dirname, "../public", shapeFile(set));
const read = async (set: ShapeSet): Promise<RoomShapes> => {
  const bytes = readFileSync(pathOf(set));
  return loadShapes(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer, set);
};
const boxOf = (mesh: THREE.Mesh): THREE.Box3 => {
  mesh.updateWorldMatrix(true, false);
  mesh.geometry.computeBoundingBox();
  return (mesh.geometry.boundingBox as THREE.Box3).clone().applyMatrix4(mesh.matrixWorld);
};
/** Everything draw() sets, as one string: every matrix, every instance and every number of the plain material. */
const picture = (stage: Stage): string => {
  stage.root.updateMatrixWorld(true);
  const out: string[] = [];
  stage.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    out.push(mesh.matrixWorld.elements.map((v) => v.toFixed(6)).join(","));
    const instanced = mesh as unknown as THREE.InstancedMesh;
    if (instanced.isInstancedMesh) out.push(Array.from(instanced.instanceMatrix.array, (v) => v.toFixed(6)).join(","));
    const material = mesh.material as THREE.ShaderMaterial & THREE.MeshBasicMaterial;
    if (material.uniforms) out.push(JSON.stringify(Object.fromEntries(Object.entries(material.uniforms).map(([k, u]) => [k, u.value]))));
    else out.push(material.color.getHexString() + material.opacity);
  });
  return out.join("|");
};

describe("the room's shapes from Blender", () => {
  const sets = {} as Record<ShapeSet, RoomShapes>;
  beforeAll(async () => {
    sets.rough = await read("rough");
    sets.film = await read("film");
  });

  it("are two files a page can be given: under the size a hosted file may be, the film set no lighter than the rough", () => {
    for (const set of ["rough", "film"] as const) expect(statSync(pathOf(set)).size / 2 ** 20, set).toBeLessThan(config.repo.hostedFileMaxMb);
    expect(sets.film.total).toBeGreaterThanOrEqual(sets.rough.total);
    expect(shapeSetOf("rough")).toBe("rough");
    expect(shapeSetOf("preview")).toBe("film");
    expect(shapeSetOf("film")).toBe("film");
  });

  it("hold every object the room draws and nothing else, each with normals and no material of its own", () => {
    for (const set of ["rough", "film"] as const) {
      expect([...sets[set].meshes.keys()].sort(), set).toEqual([...SHAPE_NAMES].sort());
      for (const [name, mesh] of sets[set].meshes) {
        expect(mesh.geometry.getAttribute("normal"), `${set} ${name}`).toBeDefined();
        expect(sets[set].triangles[name], `${set} ${name}`).toBeGreaterThan(0);
        expect((mesh.material as THREE.MeshStandardMaterial).map ?? null, `${set} ${name}`).toBeNull();
      }
    }
  });

  it("keep the rough set inside the share of the budget the room builder proposed", () => {
    // The curtain is one strand drawn beads.strands times: its triangles count that many times, its draw call once.
    const drawn = sets.rough.total + sets.rough.triangles["room.beads.strand"] * (beads.strands - 1);
    expect(drawn).toBeLessThanOrEqual(PROPOSED_SHARE.triangles);
    expect(PROPOSED_SHARE.triangles).toBeLessThan(config.budgets.rough.triangles);
    const stage = stageOf();
    buildRoomShapes(stage, ctx(config.seed), sets.rough);
    let draws = 0;
    stage.root.traverse((o) => void ((o as THREE.Mesh).isMesh && draws++));
    expect(draws).toBeLessThanOrEqual(PROPOSED_SHARE.drawCalls + 3); // the three sheets that stand in for the smoke are not the room's shapes
    expect(PROPOSED_SHARE.drawCalls).toBeLessThan(config.budgets.rough.drawCalls);
  });

  it("stand where layout.ts says: the shell around the room, the fan at its hub, the lamp hanging from its pivot to its rim", () => {
    const walls = boxOf(sets.rough.meshes.get("room.walls") as THREE.Mesh);
    expect(walls.min.x).toBeLessThan(shell.xLeft + 0.01);
    expect(walls.max.x).toBeGreaterThan(shell.xRight - 0.01);
    expect(walls.max.y).toBeCloseTo(shell.ceiling, 1);
    expect(walls.max.z).toBeGreaterThan(shell.zOutside - 0.01);
    // M167 pt 3 & 5: the fan rod+cup and rotor are built procedurally in fan.ts at fan.hub (the baked GLB is not rebuilt).
    const rotorMesh = new THREE.Mesh(buildFanRotorGeometry("rough"));
    rotorMesh.position.set(fan.hub[0], fan.hub[1], fan.hub[2]);
    const rotor = boxOf(rotorMesh);
    expect((rotor.min.x + rotor.max.x) / 2).toBeCloseTo(fan.hub[0], 3);
    expect((rotor.min.z + rotor.max.z) / 2).toBeCloseTo(fan.hub[2], 3);
    expect(rotor.max.x - rotor.min.x).toBeCloseTo(fan.across, 2);
    const rodMesh = new THREE.Mesh(buildFanRodGeometry("rough"));
    rodMesh.position.set(fan.hub[0], fan.hub[1], fan.hub[2]);
    const rod = boxOf(rodMesh);
    // On rough, the pull chain + tassel are folded into room.fan (slightly offset from hub axis by ~1.4 mm).
    expect((rod.min.x + rod.max.x) / 2).toBeCloseTo(fan.hub[0], 2);
    expect((rod.min.z + rod.max.z) / 2).toBeCloseTo(fan.hub[2], 2);
    expect(rod.max.y).toBeCloseTo(shell.ceiling, 3);
    rotorMesh.geometry.dispose();
    rodMesh.geometry.dispose();
    const hung = boxOf(sets.rough.meshes.get("room.lamp") as THREE.Mesh);
    expect(hung.max.y).toBeCloseTo(lamp.pivot[1], 2);
    expect(hung.min.y).toBeCloseTo(lamp.rimY, 2);
    expect(hung.max.x - hung.min.x).toBeCloseTo(lamp.shadeAcross, 1);
    const floor = boxOf(sets.rough.meshes.get("room.floor") as THREE.Mesh);
    expect(floor.max.y).toBeLessThanOrEqual(0.002); // no board stands more than two millimetres above the plane loose things rest on
  });

  it("were built from the layout as it is now: the door, the neon, the kegs, the crates, the dartboard, the phone and the radio stand where layout.ts has them, in both sets", () => {
    const near = (got: number, want: number, within: number, what: string) => expect(Math.abs(got - want), `${what}: ${got.toFixed(3)} against ${want.toFixed(3)}`).toBeLessThanOrEqual(within);
    const place = (id: string) => places.find((p) => p.id === id)!;
    const topOf = (part: string) => Math.max(...places.filter((p) => p.part === part).map((p) => p.at[1] + p.size[1] / 2));
    for (const set of [sets.rough, sets.film]) {
      const box = (name: string) => boxOf(set.meshes.get(name) as THREE.Mesh);
      const doorBox = box("room.door");
      near(doorBox.max.y, door.height + door.headHigh, 0.03, `${set.set} door head's top`);
      near((doorBox.min.x + doorBox.max.x) / 2, door.x, 0.03, `${set.set} door's middle`);
      const tube = box("room.neon-sign.tube");
      near((tube.min.x + tube.max.x) / 2, neon.at[0], 0.03, `${set.set} neon's middle x`);
      near((tube.min.y + tube.max.y) / 2, neon.at[1], 0.03, `${set.set} neon's middle y`);
      near(tube.max.x - tube.min.x, neon.size[0], 0.05, `${set.set} neon's length`);
      near(box("room.kegs").max.y, topOf("room.kegs"), 0.05, `${set.set} tallest keg stack's top`);
      near(box("room.crates").max.y, topOf("room.crates"), 0.05, `${set.set} tallest crate stack's top`);
      const board = box("room.dartboard");
      near((board.min.y + board.max.y) / 2, place("dartboard").at[1], 0.03, `${set.set} dartboard's middle y`);
      near((board.min.x + board.max.x) / 2, place("dartboard").at[0], 0.03, `${set.set} dartboard's middle x`);
      const phone = box("room.phone");
      near(phone.max.y, place("phone").at[1] + place("phone").size[1] / 2, 0.03, `${set.set} phone's top`);
      near(phone.max.x, place("phone").at[0] + place("phone").size[0] / 2, 0.04, `${set.set} phone's right side`);
      near(box("room.radio").min.y, place("radio").at[1] - place("radio").size[1] / 2, 0.03, `${set.set} radio's foot`);
    }
  });
  it("flag every part as a stand-in still, with the ids of parts/PARTS.json and no other, in one plain material", () => {
    const roomParts = (partsFile.rows as { id: string; unit: string }[]).filter((r) => r.unit === "room").map((r) => r.id);
    const stage = stageOf();
    const drawing = buildRoomShapes(stage, ctx(config.seed), sets.rough);
    expect(standInsSeen().filter((id) => id.startsWith("room.")).sort()).toEqual(["room.smoke-in-the-room"]);
    const plain = new Set<THREE.Material>();
    const underSmoke = (o: THREE.Object3D | null): boolean => (o ? o === drawing.parts["room.smoke-in-the-room"] || underSmoke(o.parent) : false);
    stage.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      expect(mesh.userData[STAND_IN_MARK], mesh.name).toBe(underSmoke(mesh) ? "room.smoke-in-the-room" : undefined);
      if ((mesh.material as THREE.ShaderMaterial).isShaderMaterial) plain.add(mesh.material as THREE.Material);
    });
    expect(plain.size).toBe(1);
    // In the `standins` view everything is the stand-in colour.
    const world = run(10);
    drawing.draw(world, frameOf(world, { diagnostic: "standins" }));
    const material = [...plain][0] as THREE.ShaderMaterial;
    expect(material.uniforms.flagged.value).toBe(1);
    expect((material.uniforms.colour.value as THREE.Color).getHex()).toBe(STAND_IN_COLOUR);
    drawing.draw(world, frameOf(world));
    expect(material.uniforms.flagged.value).toBe(0);
  });

  it("are placed by draw() from the world alone: the same world gives the same picture whatever was drawn before", () => {
    const stage = stageOf();
    const drawing = buildRoomShapes(stage, ctx(config.seed), sets.rough);
    const knocked = run(150, { 100: PRESS.knock, 110: PRESS.beads });
    const dark = run(108, { 100: PRESS.chain });
    drawing.draw(knocked, frameOf(knocked));
    const first = picture(stage);
    drawing.draw(dark, frameOf(dark));
    expect(picture(stage)).not.toBe(first);
    drawing.draw(knocked, frameOf(knocked));
    expect(picture(stage)).toBe(first);

    // The bulb the plain light shines from is the bulb lampPlaces() gives, and the pull chain's handle hangs where it says.
    const material = (stage.root.getObjectByName("room.walls")!.children[0] as THREE.Mesh).material as THREE.ShaderMaterial;
    const places = lampPlaces(knocked.room);
    expect((material.uniforms.lampAt.value as THREE.Vector3).toArray().map((v) => +v.toFixed(5))).toEqual(places.bulb.map((v) => +v.toFixed(5)));
    stage.root.updateMatrixWorld(true);
    const handle = stage.root.getObjectByName("room.lamp-chain")!.children[0].getWorldPosition(new THREE.Vector3());
    expect(handle.toArray().map((v) => +v.toFixed(5))).toEqual(places.handle.map((v) => +v.toFixed(5)));
    drawing.draw(dark, frameOf(dark));
    expect(material.uniforms.lampLevel.value).toBe(dark.room.lamp.level);
    expect(dark.room.lamp.level).toBeLessThan(1);
  });
});
