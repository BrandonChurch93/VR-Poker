import { describe, expect, it } from "vitest";
import {
  Bone, BoxGeometry, BufferGeometry, Float32BufferAttribute, Group, Matrix4, Skeleton,
  SkinnedMesh, Triangle, Uint16BufferAttribute, Vector3,
} from "three";
import { propSurface, skin, transverse } from "../../tools/actor-grip/surface";

describe("proper skin/prop crossing, not just overlapping bounds", () => {
  const wall = new Triangle(new Vector3(-5, -4, 0), new Vector3(5, -4, 0), new Vector3(0, 6, 0));
  const finger = (z: number, y = 0) =>
    new Triangle(new Vector3(-2,y,-1), new Vector3(2,y,-1), new Vector3(0,y,z));

  it("cuts a 2 mm chord with no vertex on the wall", () => {
    expect(transverse(finger(1), wall)?.lengthMm).toBeCloseTo(2, 8);
    expect(transverse(wall, finger(1))?.lengthMm).toBeCloseTo(2, 8);
  });

  it("rejects separated faces, tip and edge contact, and flat resting contact", () => {
    for (const t of [finger(-0.1), finger(0), new Triangle(wall.a, wall.b, new Vector3(0,0,2)), wall.clone()]) {
      expect(transverse(t, wall)).toBeNull();
      expect(transverse(wall, t)).toBeNull();
    }
  });

  it("requires the two actual intervals to overlap, not just the infinite planes", () => {
    const t = finger(1, 5);
    for (const v of [t.a,t.b,t.c]) v.x += 1.6;
    expect(transverse(t, wall)).toBeNull();
  });

  it("measures a moving bone in a rotated room and detects both faces of a thin card", () => {
    const group = new Group();
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute([-0.01,-0.02,0, 0.01,-0.02,0, 0,0.02,0], 3));
    g.setAttribute("skinIndex", new Uint16BufferAttribute(new Array(12).fill(0),4));
    g.setAttribute("skinWeight", new Float32BufferAttribute([1,0,0,0, 1,0,0,0, 1,0,0,0],4));
    const mesh = new SkinnedMesh(g);
    const finger = new Bone();
    finger.name = "index_3_L";
    mesh.add(finger);
    mesh.bind(new Skeleton([finger]));
    group.add(mesh);
    group.rotation.z = 0.6;
    group.position.set(1,2,-0.7);
    const hand = skin(group,"L");
    const card = propSurface(new BoxGeometry(0.06,0.0012,0.09));
    const read = (x: number) => {
      finger.position.x = x;
      group.updateMatrixWorld(true);
      hand.pose();
      return hand.measure(card, group.matrixWorld, true);
    };
    const cut = read(0);
    expect(cut?.hit.bones).toEqual(["index_3_L", "index_3_L", "index_3_L"]);
    expect(Math.abs(cut!.hit.start[1] - cut!.opposite!.start[1])).toBeCloseTo(1.2, 5);
    expect(read(0.5)).toBeNull();
    expect(() => hand.measure(card, new Matrix4().makeScale(0,1,1), true)).toThrow();
    expect(() => skin(group, "R")).toThrow();
  });
});
