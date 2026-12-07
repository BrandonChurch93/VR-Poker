import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { mouthsIn } from "../src/capture/mouths";

// The mouth against the sound, read from the mesh a frame was drawn with (the lead's B1856 (4)). Before this row
// the sound's numbers (how long the jaw rests while the file sounds) were read from the mouth's file under
// public/faces, not from the head in the picture. info().mouths is each seen head's jawOpen as the mesh holds it.
const skin = (name: string, shapes: Record<string, number>) => {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial());
  mesh.name = name;
  mesh.morphTargetDictionary = {};
  mesh.morphTargetInfluences = [];
  for (const [shape, value] of Object.entries(shapes)) {
    mesh.morphTargetDictionary[shape] = mesh.morphTargetInfluences.length;
    mesh.morphTargetInfluences.push(value);
  }
  return mesh;
};
const mount = (man: string, ...under: THREE.Object3D[]) => {
  const o = new THREE.Group();
  o.name = `${man}_head_mount`;
  if (under.length) o.add(...under);
  return o;
};

describe("mouthsIn: each seen head's jaw, as the drawn mesh holds it", () => {
  it("reads jawOpen off the skin under <man>_head_mount and names the man", () => {
    const root = new THREE.Group();
    root.add(mount("sal", skin("head", { browInnerUp: 0.6, jawOpen: 0.31 })), mount("donnie", skin("head", { jawOpen: 0 })));
    expect(mouthsIn(root)).toEqual([
      { man: "Sal", jawOpen: 0.31 },
      { man: "Donnie", jawOpen: 0 },
    ]);
  });
  it("a head of several skins gives one row: the widest jaw among them", () => {
    const head = new THREE.Group();
    head.add(skin("face", { jawOpen: 0.2 }), skin("teeth", { jawOpen: 0.45 }), skin("tongue", { jawOpen: 0.4 }));
    const root = new THREE.Group();
    root.add(mount("vince", head));
    expect(mouthsIn(root)).toEqual([{ man: "Vince", jawOpen: 0.45 }]);
  });
  it("a head that is not seen, or lies under a group that is not seen, is left out", () => {
    const hidden = mount("sal", skin("head", { jawOpen: 0.5 }));
    hidden.visible = false;
    const group = new THREE.Group();
    group.visible = false;
    group.add(mount("vince", skin("head", { jawOpen: 0.5 })));
    const root = new THREE.Group();
    root.add(hidden, group, mount("donnie", skin("head", { jawOpen: 0.12 })));
    expect(mouthsIn(root)).toEqual([{ man: "Donnie", jawOpen: 0.12 }]);
  });
  it("a mesh with no jawOpen shape, and a skin under no head mount, are not mouths", () => {
    const root = new THREE.Group();
    root.add(mount("sal", skin("cigar", { sal_cigarClench: 1 })), skin("loose", { jawOpen: 0.9 }));
    expect(mouthsIn(root)).toEqual([]);
  });
  it("no scene to read: null, never an empty list", () => {
    expect(mouthsIn(null)).toBeNull();
    expect(mouthsIn(undefined)).toBeNull();
    expect(mouthsIn(new THREE.Group())).toEqual([]);
  });
});
