// The room's shapes (src/scenes/room/build.ts), built without a browser: three.js makes its shapes and its
// matrices in Node; nothing is rendered here. What is checked is that every shape flags itself as a stand-in
// of a part of parts/PARTS.json, and that draw() places what moves from the world alone.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import partsFile from "../parts/PARTS.json";
import { clockNumbers, config } from "../src/core/config";
import { STAND_IN_COLOUR, STAND_IN_MARK, markStandIn, standInsSeen } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { ticksPerFrame } from "../src/core/tick";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { PRESS, beads, fan, lampPlaces, places, system, ticksOf, timing } from "../src/scenes/room";
import { buildRoom } from "../src/scenes/room/build";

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
const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh)));
  return out;
};
const placeOfMesh = (stage: Stage, name: string): THREE.Vector3 => {
  stage.root.updateMatrixWorld(true);
  return stage.root.getObjectByName(name)!.getWorldPosition(new THREE.Vector3());
};
/** Everything draw() sets, as one string: every matrix and every colour. */
const picture = (stage: Stage): string => {
  stage.root.updateMatrixWorld(true);
  return meshesOf(stage.root)
    .map((m) => [...m.matrixWorld.elements.map((v) => v.toFixed(6)), (m.material as THREE.MeshBasicMaterial).color.getHexString(), (m.material as THREE.MeshBasicMaterial).opacity].join(","))
    .join("|");
};

describe("the room's shapes", () => {
  const roomParts = (partsFile.rows as { id: string; unit: string }[]).filter((r) => r.unit === "room").map((r) => r.id);

  it("flag themselves as stand-ins, part by part, with the ids of parts/PARTS.json and no other", () => {
    const stage = stageOf();
    const drawing = buildRoom(stage, ctx(config.seed));
    expect(roomParts.length).toBeGreaterThan(10);
    const flagged = standInsSeen().filter((id) => id.startsWith("room."));
    expect(flagged).toEqual(["room.smoke-in-the-room"]);
    expect(Object.keys(drawing.parts).sort()).toEqual([...roomParts].sort());
    // Only room.smoke-in-the-room remains flagged as a stand-in; all 16 built room parts are unmarked.
    const meshes = meshesOf(stage.root);
    expect(meshes.length).toBeGreaterThan(places.length);
    for (const m of meshes) {
      const inSmoke = m.parent === drawing.parts["room.smoke-in-the-room"];
      expect(m.userData[STAND_IN_MARK]).toBe(inSmoke ? "room.smoke-in-the-room" : undefined);
      expect((m.material as THREE.Material).type).toBe("MeshBasicMaterial");
    }
    expect(stage.root.getObjectByName("room.beads")!.children.length).toBe(beads.strands);
    expect(stage.root.getObjectByName("room.fan.rotor")!.children.length).toBe(fan.blades + 1);
    // A row of the data file is a shape at the row's place.
    for (const p of places.filter((row) => row.id !== "beads")) {
      const at = placeOfMesh(stage, p.id);
      expect([at.x, at.y, at.z].map((v) => +v.toFixed(6)), p.id).toEqual(p.at.map((v) => +v.toFixed(6)));
    }
  });

  it("are placed by draw() from the world alone: the lamp where lampPlaces() says, the fan at its angle", () => {
    const stage = stageOf();
    const drawing = buildRoom(stage, ctx(config.seed));
    const world = run(260, { 200: PRESS.knock, 230: PRESS.chain });
    expect(world.room.lamp.swing).not.toBe(0);
    drawing.draw(world, frameOf(world));
    stage.root.updateMatrixWorld(true);
    const swinging = stage.root.getObjectByName("room.lamp.swinging")!;
    const bulb = swinging.children[3].getWorldPosition(new THREE.Vector3());
    const want = lampPlaces(world.room);
    expect(bulb.x).toBeCloseTo(want.bulb[0], 6);
    expect(bulb.y).toBeCloseTo(want.bulb[1], 6);
    expect(bulb.z).toBeCloseTo(want.bulb[2], 6);
    const pull = stage.root.getObjectByName("room.lamp-chain.pull")!;
    const handle = pull.children[1].getWorldPosition(new THREE.Vector3());
    expect(handle.x).toBeCloseTo(want.handle[0], 6);
    expect(handle.y).toBeCloseTo(want.handle[1], 6);
    expect(handle.z).toBeCloseTo(want.handle[2], 6);
    expect(stage.root.getObjectByName("room.fan.rotor")!.rotation.y).toBeCloseTo(world.room.fan.angle, 9);

    // The same world and frame give the same picture whatever was drawn before.
    const first = picture(stage);
    const other = run(900, { 100: PRESS.beads, 300: PRESS.chain });
    drawing.draw(other, frameOf(other, { diagnostic: "standins" }));
    expect(picture(stage)).not.toBe(first);
    drawing.draw(world, frameOf(world));
    expect(picture(stage)).toBe(first);
    // And a second room built for the same night draws the same.
    const stage2 = stageOf();
    buildRoom(stage2, ctx(config.seed)).draw(world, frameOf(world));
    expect(picture(stage2)).toBe(first);
  });

  it("show the lamp going out and coming on over frames, never in one, and all in the stand-in colour in the `standins` view", () => {
    const stage = stageOf();
    const drawing = buildRoom(stage, ctx(config.seed));
    const floor = stage.root.getObjectByName("floor") as THREE.Mesh;
    const bright = () => {
      const c = (floor.material as THREE.MeshBasicMaterial).color;
      return (c.r + c.g + c.b) / 3;
    };
    const perFrame = ticksPerFrame(clock);
    const dim = ticksOf(timing.lamp.dimSeconds, clock.tickHz);
    const up = ticksOf(timing.lamp.brightenSeconds, clock.tickHz);
    const seen: number[] = [];
    for (let tick = 90; tick <= 100 + dim + 30 + up + 10; tick += perFrame) {
      const world = run(tick, { 100: PRESS.chain, [100 + dim + 30]: PRESS.chain });
      drawing.draw(world, frameOf(world, { frame: tick / perFrame }));
      seen.push(bright());
    }
    const [most, least] = [Math.max(...seen), Math.min(...seen)];
    expect(seen[0]).toBe(most);
    expect(seen[seen.length - 1]).toBeCloseTo(most, 9);
    expect(least).toBeLessThan(most * 0.5);
    // No one frame takes more than a third of the whole change, down or up.
    for (let i = 1; i < seen.length; i++) expect(Math.abs(seen[i] - seen[i - 1])).toBeLessThanOrEqual((most - least) / 3 + 1e-9);

    // Inside the shutter the light sits between this tick's and the next's.
    const a = run(110, { 100: PRESS.chain });
    const b = run(111, { 100: PRESS.chain });
    drawing.draw(a, frameOf(a));
    const atA = bright();
    drawing.draw(b, frameOf(b));
    const atB = bright();
    drawing.draw(a, frameOf(a, { next: b, shutter: 0.5 }));
    expect(bright()).toBeCloseTo((atA + atB) / 2, 9);

    drawing.draw(a, frameOf(a, { diagnostic: "standins" }));
    const paint = new THREE.Color(STAND_IN_COLOUR).getHexString();
    for (const m of meshesOf(stage.root)) expect((m.material as THREE.MeshBasicMaterial).color.getHexString()).toBe(paint);
  });
});
