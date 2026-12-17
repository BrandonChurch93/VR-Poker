// THE LETTERS OF A LABEL ON A BOTTLE MADE NARROWER (the lead's B831, 2; src/shop/props3d.ts).
// The whiskey bottle and the beer bottle that stand in the room are made as wide as their kinds' boxes (B693):
// narrower than they were modelled, and their labels with them. Their letters are drawn wider by the share the
// face was narrowed, so on the thing they are as wide for their height as on the model as it was made.
// Node has no canvas: the label's picture is drawn here on a stand-in that writes down what is drawn.
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { buildShopKindMesh, buildShopPropMesh, buildShopThingMesh } from "../src/shop/props3d";
import type { ShopItemId } from "../src/shop/catalog";
import { loadShopFaces, SHOP_FACES, type FaceScope } from "../src/shop/type";

interface Drawn { text: string; font: string; wide: number; at: [number, number] }
interface Picture { drawn: Drawn[]; grounds: number }

/** A canvas that writes down every line of letters with the width it is drawn at. Every letter is 0.6 of its font's size wide. */
const standInDocument = (pictures: Picture[]) => ({
  createElement: (tag: string) => {
    if (tag !== "canvas") return null;
    const picture: Picture = { drawn: [], grounds: 0 };
    pictures.push(picture);
    let wide = 1;
    let at: [number, number] = [0, 0];
    const kept: { wide: number; at: [number, number] }[] = [];
    const ctx = {
      fillStyle: "", strokeStyle: "", lineWidth: 1, font: "", textAlign: "left", textBaseline: "middle", lineJoin: "round", lineCap: "round", globalAlpha: 1,
      fillRect: (x: number, y: number, w: number, h: number) => { if (x === 0 && y === 0 && w === 256 && h === 160) { picture.grounds += 1; picture.drawn = []; } },
      strokeRect: () => {}, beginPath: () => {}, arc: () => {}, fill: () => {}, stroke: () => {}, moveTo: () => {}, lineTo: () => {}, closePath: () => {}, clearRect: () => {},
      save: () => { kept.push({ wide, at: [...at] }); },
      restore: () => { const k = kept.pop(); if (k) { wide = k.wide; at = k.at; } },
      translate: (x: number, y: number) => { at = [at[0] + x * wide, at[1] + y]; },
      scale: (x: number, y: number) => { expect(y, "the letters are as high as before").toBe(1); wide *= x; },
      measureText: (text: string) => ({ width: text.length * 0.6 * Number(/(\d+)px/.exec(ctx.font)?.[1] ?? 0) }),
      fillText: (text: string, x: number, y: number) => { picture.drawn.push({ text, font: ctx.font, wide, at: [at[0] + x * wide, at[1] + y] }); },
    };
    return { width: 256, height: 160, getContext: () => ctx };
  },
});

const sizeOf = (g: THREE.Object3D): number[] => new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray();
const labelsOf = (g: THREE.Object3D): THREE.Texture[] => {
  const maps: THREE.Texture[] = [];
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      const map = (m as THREE.MeshStandardMaterial).map;
      if (map?.userData?.shopLabel && !maps.includes(map)) maps.push(map);
    }
  });
  return maps;
};
/**
 * The label's own face in the room (the lead's B10205): the piece that carries the label's picture, measured with
 * its world transform applied. `across` is the wider of its two flat sides, `high` its height.
 */
const labelFaceOf = (g: THREE.Object3D): { mesh: THREE.Mesh; across: number; high: number } => {
  g.updateMatrixWorld(true);
  const faces: THREE.Mesh[] = [];
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if ((m as THREE.MeshStandardMaterial).map?.userData?.shopLabel && !faces.includes(mesh)) faces.push(mesh);
    }
  });
  expect(faces, "one piece carries the label").toHaveLength(1);
  const size = new THREE.Box3().setFromObject(faces[0]).getSize(new THREE.Vector3());
  return { mesh: faces[0], across: Math.max(size.x, size.z), high: size.y };
};
const thingOf = (item: ShopItemId): THREE.Group => {
  const kind = BOUGHT[item].kind;
  const row = KINDS[kind];
  return buildShopKindMesh(kind, item, { shape: row.shape, size: row.size, colour: row.colour });
};

const hadDocument = (globalThis as { document?: unknown }).document;
const withDocument = (pictures: Picture[]): void => {
  Object.defineProperty(globalThis, "document", { configurable: true, writable: true, value: standInDocument(pictures) });
};
afterEach(async () => {
  // No page: nothing to wait for, as in every other test file.
  await loadShopFaces({}, true);
  if (hadDocument === undefined) Reflect.deleteProperty(globalThis, "document");
  else Object.defineProperty(globalThis, "document", { configurable: true, writable: true, value: hadDocument });
});

describe("the letters of a label on a bottle made narrower (B831, 2)", () => {
  // `capM` (the lead's B10205): the menu's card pictures the beer sealed; the beer the house serves stands open,
  // with no cap, and is that much lower as made (0.124 m sealed, 0.118 m open). The whiskey is one model.
  const cases: readonly { item: ShopItemId; lines: readonly string[]; narrowed: number; capM: number }[] = [
    // the shares as measured on the models (B803's line): 117.6 mm made 92, 70.5 mm made 60
    { item: "whiskey_bottle", lines: ["OLD SAL", "BOURBON"], narrowed: 0.782, capM: 0 },
    { item: "beer", lines: ["HOUSE", "LAGER"], narrowed: 0.851, capM: 0.006 },
  ];
  for (const c of cases) {
    it(`${c.item}: on the thing the letters are drawn wider by the share its face was narrowed, as high as before, inside the border; on the card as made; the bottle's box is its kind's`, () => {
      // the model as it was made, with no canvas: its sides
      const made = sizeOf(buildShopPropMesh(c.item));
      const bare = sizeOf(thingOf(c.item));
      // THE TWO MODELS, EACH BY ITSELF (B10205). The card's (sealed) and the served thing's before it is fitted to
      // its kind: the served one is lower by the cap and by nothing else, as wide across and along; and the label's
      // face is the same piece on both, as wide and as high.
      const served = sizeOf(buildShopThingMesh(c.item));
      expect(made[1] - served[1], "the served model is lower by its cap, and never higher").toBeCloseTo(c.capM, 6);
      expect(served[0]).toBeCloseTo(made[0], 9);
      expect(served[2]).toBeCloseTo(made[2], 9);
      // (a label's picture needs a canvas: these two are built on a stand-in of their own, not the one counted below)
      withDocument([]);
      const madeFace = labelFaceOf(buildShopPropMesh(c.item));
      const servedFace = labelFaceOf(buildShopThingMesh(c.item));
      expect(servedFace.across, "the label's face as made, served against the card's").toBeCloseTo(madeFace.across, 9);
      expect(servedFace.high).toBeCloseTo(madeFace.high, 9);
      const pictures: Picture[] = [];
      withDocument(pictures);
      const card = buildShopPropMesh(c.item);
      expect(pictures).toHaveLength(1);
      expect(pictures[0].grounds).toBe(1);
      expect(pictures[0].drawn.map((d) => d.text)).toEqual(c.lines);
      for (const d of pictures[0].drawn) expect(d.wide, `${d.text} on the card`).toBe(1);
      expect(labelsOf(card)).toHaveLength(1);
      expect(labelsOf(card)[0].userData.lettersWide).toBe(1);
      // the card against its own model: its label's face is the model's as made, so its letters, drawn as made, are as made on it
      const cardFace = labelFaceOf(card);
      expect(cardFace.across).toBeCloseTo(madeFace.across, 12);
      expect(cardFace.high).toBeCloseTo(madeFace.high, 12);

      pictures.length = 0;
      const thing = thingOf(c.item);
      const size = sizeOf(thing);
      // the box: the same with the label's picture as without, and the kind's own across and along when drawn at the kind's height
      size.forEach((n, a) => expect(n, `side ${"xyz"[a]}`).toBeCloseTo(bare[a], 12));
      const want = KINDS[BOUGHT[c.item].kind].size;
      const scale = want[1] / size[1];
      expect(size[0] * scale).toBeCloseTo(want[0], 6);
      expect(size[2] * scale).toBeCloseTo(want[2], 6);
      // the share the model was narrowed, read from the two models' sides: across over height, thing against made
      const share = size[0] / size[1] / (made[0] / made[1]);
      expect(share).toBeCloseTo(c.narrowed, 3);
      // along, the share is the same within 2 in 100 (the beer's cap is not as far along as across); the label's face is widest across
      const along = size[2] / size[1] / (made[2] / made[1]);
      expect(Math.abs(along / share - 1)).toBeLessThan(0.02);
      // one picture, drawn twice: as made, then again with the letters wider
      expect(pictures).toHaveLength(1);
      expect(pictures[0].grounds).toBe(2);
      expect(pictures[0].drawn.map((d) => d.text)).toEqual(c.lines);
      const map = labelsOf(thing)[0];
      // THE LABEL'S FACE ON THE THING, its world transform applied (B10205): the share its own face was narrowed,
      // across over height against the same face as made. The letters are on that face and on nothing else.
      const face = labelFaceOf(thing);
      const faceShare = face.across / face.high / (madeFace.across / madeFace.high);
      // The whole box against the card's whole box (`share`, above) is that same share only where the two models are
      // as high: the open beer's box is lower by its cap, so against the sealed box the share reads too large by
      // sealed height over open height.
      expect(share / faceShare, "the whole box against the label's face").toBeCloseTo(made[1] / served[1], 6);
      for (const [i, d] of pictures[0].drawn.entries()) {
        // on the thing: letters' width over height, against the label's face as made, is 1
        expect(d.wide * faceShare, `${d.text}: width over height against the label's face as made`).toBeCloseTo(1, 6);
        // THE WRONG GEOMETRY (control): measured against the card's whole box, the number is 1 only for a model as
        // high as the card's; for the open beer it is the sealed height over the open one (0.124 / 0.118), not 1.
        expect(d.wide * share, `${d.text}: against the card's whole box`).toBeCloseTo(made[1] / served[1], 6);
        if (c.capM > 0) expect(Math.abs(d.wide * share - 1), `${d.text}: the sealed box is not the open thing's measure`).toBeGreaterThan(0.05);
        // at the label's middle, on the line it was on
        expect(d.at[0]).toBeCloseTo(128, 9);
        expect(d.at[1]).toBe(82 + i * 32);
        // inside the border
        const px = d.text.length * 0.6 * Number(/(\d+)px/.exec(d.font)![1]) * d.wide;
        expect(px, `${d.text}: texels across`).toBeLessThanOrEqual(216);
      }
      expect(map.userData.lettersWide * faceShare).toBeCloseTo(1, 6);
      // THE WRONG GEOMETRY (control), on the thing itself: the same letters on a face made a tenth narrower once more
      // are not as made; the measure reads 0.9, and reads 1 again on the face as it was.
      const kept = face.mesh.geometry;
      face.mesh.geometry = kept.clone().applyMatrix4(new THREE.Matrix4().makeScale(0.9, 1, 0.9));
      const wrong = labelFaceOf(thing);
      expect(map.userData.lettersWide * (wrong.across / wrong.high / (madeFace.across / madeFace.high)), "letters on a face narrowed once more").toBeCloseTo(0.9, 5);
      face.mesh.geometry = kept;
      const again = labelFaceOf(thing);
      expect(map.userData.lettersWide * (again.across / again.high / (madeFace.across / madeFace.high))).toBeCloseTo(1, 6);
      // In the room, drawn at the kind's height: the label's face in mm, beside the card's model as made.
      console.log(`MEASURED ${c.item} (B10205): served model ${(served[1] * 1000).toFixed(1)} mm high as made, the card's ${(made[1] * 1000).toFixed(1)}; label's face as made ${(madeFace.across * 1000).toFixed(2)} by ${(madeFace.high * 1000).toFixed(2)} mm on both; on the thing at the kind's height ${(face.across * scale * 1000).toFixed(2)} by ${(face.high * scale * 1000).toFixed(2)} mm, drawn ${scale.toFixed(4)} times the model (a sealed model fitted to the same kind would be drawn ${(want[1] / made[1]).toFixed(4)} times); the face narrowed to ${faceShare.toFixed(6)}, letters ${map.userData.lettersWide.toFixed(6)} times as wide, width over height on the face ${(map.userData.lettersWide * faceShare).toFixed(6)}; against the card's whole box ${(map.userData.lettersWide * share).toFixed(6)}`);
      console.log(`MEASURED ${c.item}: the face narrowed to ${share.toFixed(4)} of the model as made; letters drawn ${pictures[0].drawn[0].wide.toFixed(4)} times as wide; width over height against the model as made ${(pictures[0].drawn[0].wide * share).toFixed(6)}; along it is narrowed to ${along.toFixed(4)}; widest line ${Math.max(...pictures[0].drawn.map((d) => d.text.length * 0.6 * Number(/(\d+)px/.exec(d.font)![1]) * d.wide)).toFixed(1)} of 256 texels`);
    });
  }

  it("a label on a model that is not made narrower is drawn once, as made (the hair tonic)", () => {
    const pictures: Picture[] = [];
    withDocument(pictures);
    const thing = thingOf("tonic" as ShopItemId);
    expect(pictures).toHaveLength(1);
    expect(pictures[0].grounds).toBe(1);
    for (const d of pictures[0].drawn) expect(d.wide).toBe(1);
    expect(labelsOf(thing)[0].userData.lettersWide).toBe(1);
  });

  it("letters that would cross the border are drawn only as wide as the label holds", () => {
    const pictures: Picture[] = [];
    withDocument(pictures);
    // a whiskey bottle asked into a box a quarter as wide: the letters would be 4 times as wide
    const row = KINDS[BOUGHT.whiskey_bottle.kind];
    const thing = buildShopKindMesh(BOUGHT.whiskey_bottle.kind, "whiskey_bottle", { shape: row.shape, size: [row.size[0] / 4, row.size[1], row.size[2] / 4], colour: row.colour });
    const widest = Math.max(...pictures[0].drawn.map((d) => d.text.length * 0.6 * Number(/(\d+)px/.exec(d.font)![1]) * d.wide));
    expect(widest).toBeCloseTo(216, 9);
    expect(labelsOf(thing)[0].userData.lettersWide).toBeCloseTo(216 / (7 * 0.6 * 32), 9);
  });
});

// The label's type is the card's bundled typewriter face (src/shop/type.ts), not a face of the device (the
// lead's B1871, 3). The models are made as the shop is built, before the faces are in: a label made then is drawn
// again when they are.
describe("a label's type is the bundled typewriter face (B1871, 3)", () => {
  it("every line of a label asks for the bundled typewriter face and names no other", () => {
    const pictures: Picture[] = [];
    withDocument(pictures);
    for (const item of ["tonic", "extinguisher", "whiskey_bottle", "beer"] as ShopItemId[]) buildShopPropMesh(item);
    const fonts = new Set(pictures.flatMap((p) => p.drawn.map((d) => d.font)));
    expect([...fonts].sort()).toEqual([`bold 24px '${SHOP_FACES.typewriter.family}'`, `bold 32px '${SHOP_FACES.typewriter.family}'`]);
  });

  it("a label made while the faces are on their way is drawn again when they are in, with the width its letters were asked at; one made after is drawn once", async () => {
    const settle: (() => void)[] = [];
    class Face {
      load(): Promise<unknown> {
        return new Promise<unknown>((yes) => settle.push(() => yes(this)));
      }
    }
    const scope: FaceScope = { FontFace: Face as unknown as FaceScope["FontFace"], document: { fonts: { add: () => undefined } } };
    const loading = loadShopFaces(scope, true);
    const pictures: Picture[] = [];
    withDocument(pictures);
    const plain = buildShopPropMesh("tonic" as ShopItemId);
    const narrowed = thingOf("whiskey_bottle" as ShopItemId);
    // made: the tonic drawn once; the bottle once as made and once wider (B831, 2)
    expect(pictures.map((p) => p.grounds)).toEqual([1, 2]);
    const before = pictures.map((p) => p.drawn.map((d) => [d.text, d.wide]));
    const wideBefore = labelsOf(narrowed)[0].userData.lettersWide;
    expect(wideBefore).toBeGreaterThan(1);
    // till then the label says it waits, so that the shop's one still shape takes no copy of it (tests/shop.onestill)
    expect([labelsOf(plain)[0].userData.lettersAwaited, labelsOf(narrowed)[0].userData.lettersAwaited]).toEqual([true, true]);
    settle.forEach((yes) => yes());
    await loading;
    await Promise.resolve();
    expect(pictures.map((p) => p.grounds)).toEqual([2, 3]);
    expect(pictures.map((p) => p.drawn.map((d) => [d.text, d.wide]))).toEqual(before);
    expect(labelsOf(narrowed)[0].userData.lettersWide).toBe(wideBefore);
    expect(labelsOf(plain)[0].userData.lettersWide).toBe(1);
    expect(labelsOf(plain)[0].version).toBeGreaterThan(1);
    expect([labelsOf(plain)[0].userData.lettersAwaited, labelsOf(narrowed)[0].userData.lettersAwaited]).toEqual([false, false]);
    // after the faces are in, a label is drawn once
    const after = buildShopPropMesh("beer" as ShopItemId);
    await Promise.resolve();
    expect(pictures[2].grounds).toBe(1);
    expect(labelsOf(after)[0].userData.lettersAwaited).toBe(false);
  });
});
