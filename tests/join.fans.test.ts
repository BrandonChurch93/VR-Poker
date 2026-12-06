// The whole-game join: Vince's and Donnie's held cards as ONE mesh with ONE material each (the lead's ruling
// B373, Dec 4, 2026; src/scenes/vince/puppet/props.ts, src/scenes/donnie/built/props.ts). Each fan was a mesh
// or three a card with a material a side; the join merged them and put the colours into an atlas of texels.
// What is held here: the merged fan has the same corners at the same places, each with the colour and the
// roughness it had (the old fan is built again below, from the numbers the builders' code had, and compared
// corner by corner), it is one mesh of one material, and it still casts its shadow. No browser: the shapes
// and the atlas' bytes alone are read.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import type { Body } from "../src/faces/body";
import { attachDonnieProps } from "../src/scenes/donnie/built/props";
import { attachVinceProps } from "../src/scenes/vince/puppet/props";

type Corner = { at: THREE.Vector3; colour: number; roughness: number };

/** Every corner of the meshes under `fan`, in the fan's own space, with its side's plain colour and roughness. */
const cornersOfPlain = (fan: THREE.Group): Corner[] => {
  const out: Corner[] = [];
  fan.updateMatrixWorld(true);
  fan.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const g = mesh.geometry;
    const pos = g.getAttribute("position");
    const mats = [mesh.material].flat() as THREE.MeshStandardMaterial[];
    const sideOf = new Map<number, number>();
    // A box has its six sides as groups even under one material: the sides count only under a material a side.
    if (mats.length > 1) for (const grp of g.groups) for (let i = grp.start; i < grp.start + grp.count; i++) sideOf.set(g.index!.getX(i), grp.materialIndex ?? 0);
    for (let i = 0; i < pos.count; i++) {
      const m = mats[sideOf.get(i) ?? 0];
      out.push({ at: new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld), colour: m.color.getHex(), roughness: m.roughness });
    }
  });
  return out;
};

/** Every corner of the one merged mesh, with the colour and the roughness its texel of the atlas gives it. */
const cornersOfAtlas = (mesh: THREE.Mesh): Corner[] => {
  const m = mesh.material as THREE.MeshStandardMaterial;
  const map = m.map as THREE.DataTexture;
  const rough = m.roughnessMap as THREE.DataTexture;
  const colours = map.image.data as Uint8Array;
  const roughs = rough.image.data as Uint8Array;
  const pos = mesh.geometry.getAttribute("position");
  const uv = mesh.geometry.getAttribute("uv");
  const out: Corner[] = [];
  for (let i = 0; i < pos.count; i++) {
    const texel = Math.floor(uv.getX(i) * map.image.width);
    // A corner reads the middle of its texel, so a nearest read can never slip to the neighbour.
    expect(uv.getX(i) * map.image.width - texel).toBeCloseTo(0.5, 9);
    out.push({
      at: new THREE.Vector3().fromBufferAttribute(pos, i),
      colour: (colours[texel * 4] << 16) | (colours[texel * 4 + 1] << 8) | colours[texel * 4 + 2],
      roughness: (roughs[texel * 4 + 1] / 255) * m.roughness,
    });
  }
  return out;
};

const key = (c: Corner): string => `${c.at.x.toFixed(7)} ${c.at.y.toFixed(7)} ${c.at.z.toFixed(7)} #${c.colour.toString(16).padStart(6, "0")}`;

/** The same corners, each with its colour; roughness within one step of a byte (1 / 255). */
const sameFan = (now: Corner[], before: Corner[]): void => {
  expect(now.length).toBe(before.length);
  const a = [...now].sort((x, y) => key(x).localeCompare(key(y)));
  const b = [...before].sort((x, y) => key(x).localeCompare(key(y)));
  expect(a.map(key)).toEqual(b.map(key));
  for (let i = 0; i < a.length; i++) expect(Math.abs(a[i].roughness - b[i].roughness)).toBeLessThanOrEqual(1 / 255);
};

const oneMeshOf = (fan: THREE.Group): THREE.Mesh => {
  const meshes: THREE.Mesh[] = [];
  fan.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  expect(meshes.length).toBe(1);
  const mesh = meshes[0];
  expect(Array.isArray(mesh.material)).toBe(false);
  expect(mesh.geometry.groups.length).toBe(0);
  expect(mesh.castShadow).toBe(true);
  expect(mesh.receiveShadow).toBe(true);
  const m = mesh.material as THREE.MeshStandardMaterial;
  for (const t of [m.map!, m.roughnessMap!]) {
    expect(t.magFilter).toBe(THREE.NearestFilter);
    expect(t.minFilter).toBe(THREE.NearestFilter);
    expect(t.generateMipmaps).toBe(false);
  }
  expect(m.map!.colorSpace).toBe(THREE.SRGBColorSpace);
  expect(m.roughnessMap!.colorSpace).toBe(THREE.NoColorSpace);
  expect(m.metalness).toBe(0);
  return mesh;
};

const triangles = (mesh: THREE.Mesh): number => mesh.geometry.index!.count / 3;

describe("the men's held cards are one mesh with one material each (whole-game join, B373)", () => {
  it("Vince's fan: the five boxes where they stood, edge, face and back coloured as before; 60 triangles", () => {
    const root = new THREE.Group();
    const body = { holds: { L: new THREE.Group(), R: new THREE.Group() } } as unknown as Body;
    // His own fan is built only where it is asked for (`ownFan`: a bench with no table; never in the game, B505).
    expect(attachVinceProps(new THREE.Group(), body, config, "rough").cardFan).toBeNull();
    const props = attachVinceProps(root, body, config, "rough", false, true) as ReturnType<typeof attachVinceProps> & { cardFan: THREE.Group };
    expect(props.cardFan.name).toBe("vince.prop.cardFan");
    expect(props.cardFan.parent).toBe(body.holds.L);
    const mesh = oneMeshOf(props.cardFan);
    expect(triangles(mesh)).toBe(60);

    // The fan as Vince's builder had it: five boxes, six materials a box (four edges, the face, the back).
    const before = new THREE.Group();
    const geo = new THREE.BoxGeometry(0.063, 0.088, 0.0006);
    const plain = (color: number, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
    const edge = plain(0xded5c2, 0.85);
    const mats = [edge, edge, edge, edge, plain(0xf1e9d8, 0.78), plain(0x7b2d26, 0.72)];
    for (let i = 0; i < 5; i++) {
      const t = i - 2;
      const card = new THREE.Mesh(geo, mats);
      card.position.set(t * 0.011, 0.036, t * 0.0012);
      card.rotation.set(0.08, 0.0, -t * 0.14);
      before.add(card);
    }
    sameFan(cornersOfAtlas(mesh), cornersOfPlain(before));
    // The fan's own place in the hand is as it was.
    expect(props.cardFan.position.toArray()).toEqual([0.0, 0.05, 0.02]);
    expect([props.cardFan.rotation.x, props.cardFan.rotation.y, props.cardFan.rotation.z]).toEqual([-0.14, 0.16, 0.04]);
    props.dispose();
  });

  it("Donnie's fan: each card's box, back and inset where they stood, coloured as before; 80 triangles", () => {
    const root = new THREE.Group();
    const holdL = new THREE.Group();
    // His own fan is built only where it is asked for (`ownFan`: a bench with no table; never in the game, B505).
    expect(attachDonnieProps(new THREE.Group(), new THREE.Group(), new THREE.Group()).cards).toBeNull();
    const props = attachDonnieProps(root, holdL, new THREE.Group(), false, true) as ReturnType<typeof attachDonnieProps> & { cards: THREE.Group };
    expect(props.cards.name).toBe("donnie_prop_cards");
    expect(props.cards.parent).toBe(holdL);
    const mesh = oneMeshOf(props.cards);
    expect(triangles(mesh)).toBe(80);

    // The fan as Donnie's builder had it: a card is a box, a back and an inset under a pivot.
    const before = new THREE.Group();
    const [w, h, t] = [0.062, 0.088, 0.0008];
    const plain = (color: number, roughness: number) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 });
    const [ivory, backMat, pattern] = [plain(0xeae2d2, 0.72), plain(0x6b2232, 0.68), plain(0xc9b49a, 0.72)];
    for (let i = 0; i < 5; i++) {
      const u = i / 4 - 0.5;
      const card = new THREE.Group();
      card.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, t), ivory));
      const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.84, h * 0.86), backMat);
      back.position.z = t * 0.52;
      card.add(back);
      const inset = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.56, h * 0.60), pattern);
      inset.position.z = t * 0.56;
      card.add(inset);
      const pivot = new THREE.Group();
      pivot.position.set(u * 0.012, 0, -i * 0.0014);
      pivot.rotation.z = -u * 0.52;
      card.position.set(0, h * 0.44, 0);
      pivot.add(card);
      before.add(pivot);
    }
    sameFan(cornersOfAtlas(mesh), cornersOfPlain(before));

    // Inside the mesh the boxes come first, then the backs, then the insets: at one depth the later is seen.
    const index = mesh.geometry.index!;
    const uv = mesh.geometry.getAttribute("uv");
    const swatches: number[] = [];
    for (let i = 0; i < index.count; i += 3) swatches.push(Math.floor(uv.getX(index.getX(i)) * 4));
    expect(swatches).toEqual([...swatches].sort((x, y) => x - y));
    expect(swatches.filter((s) => s === 0).length).toBe(60);
    expect(swatches.filter((s) => s === 1).length).toBe(10);
    expect(swatches.filter((s) => s === 2).length).toBe(10);
    props.dispose();
  });
});
