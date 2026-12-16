// The plain drawing of the table, built with no browser: three.js makes shapes without one. Since the lead's B441 (3),
// Dec 4, 2026, the shapes of the table's built parts carry no stand-in flag (tests/table.built.test.ts holds what a
// browser does); the parts that are not built yet (a loose bill, the shop's things) are still flagged here. What is
// checked is what the picture stands on: every thing has one flagged shape at its place, and the line is drawn where the rule puts it.
import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn, standInsSeen, STAND_IN_MARK } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Ctx, type FrameInfo, type Stage } from "../src/core/world";
import { KINDS, LINE, SEAT_NAMES, SEATS, TABLE, VIEW_FROM_ABOVE, VIEW_FROM_SEAT, isPastTheLine, system } from "../src/scenes/table";
import { BUILT_PARTS, FLAGGED_PARTS, VIEWS, applyView } from "../src/scenes/table/draw";

const build = async () => {
  const world = emptyWorld(config, config.seed);
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  system.init(world, ctx);
  const root = new THREE.Group();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);
  const stage = { root, scene: new THREE.Scene(), camera, tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  await system.build!(stage, ctx);
  const frame = { diagnostic: "none" } as FrameInfo;
  system.draw!(world, frame);
  return { world, root, camera, frame };
};
const meshesOf = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && out.push(o as THREE.Mesh)));
  return out;
};

/** The flag a shape of this part carries: none for a built part, the part's own id for one that is not built yet. */
const flagOf = (part: string): string | undefined => (BUILT_PARTS.has(part) ? undefined : part);

// The lighter has one moving root with two visible pieces, never a second
// picture in the plain instanced batch. Count active roots, not mesh children.
const shownLighters = (root: THREE.Object3D) => {
  const pool = root.getObjectByName("table.thing.lighter.hinged")!;
  expect(pool.visible).toBe(true);
  const shown = pool.children.filter((o) => o.visible);
  expect(shown.map((o) => o.userData.thingId)).toEqual(pool.userData.rows.map((row: { id: string }) => row.id));
  return shown;
};
const inBatch = (name: string, kind: string) => kind !== "lighter" && name === `every ${kind}`;

describe("the table drawn as plain shapes, with no browser", () => {
  it("has a flag written out for the part of every kind of loose thing that is not built, and none for a built one", () => {
    for (const [name, kind] of Object.entries(KINDS)) expect(FLAGGED_PARTS.includes(kind.part), `${name}: ${kind.part}`).toBe(!BUILT_PARTS.has(kind.part));
  });

  it("draws every thing of the world as one plain unlit shape at its place, flagged as a stand-in only where its part is not built", async () => {
    const { world, root } = await build();
    const meshes = meshesOf(root);
    let alone = 0;
    let together = 0;
    for (const t of world.things.list) {
      if (t.kind === "lighter") {
        const shown = shownLighters(root).filter((o) => o.userData.thingId === t.id);
        expect(shown).toHaveLength(1);
        const slot = shown[0]!;
        expect(slot.position.toArray()).toEqual(t.p);
        expect(slot.quaternion.toArray()).toEqual(t.q);
        expect(slot.children.filter((o) => o.visible).map((o) => o.name)).toEqual(["lighter.body", "lighter.lid"]);
        for (const piece of slot.children) expect(piece.userData[STAND_IN_MARK]).toBe(flagOf(KINDS[t.kind].part));
        alone++;
        continue;
      }
      const mesh = meshes.find((m) => m.name === t.id);
      if (mesh) {
        // A shape of its own.
        alone++;
        expect(mesh.visible).toBe(true);
        expect(mesh.position.toArray()).toEqual(t.p);
        expect(mesh.quaternion.toArray()).toEqual(t.q);
        // A built part carries no stand-in flag (the lead's B441, 3; the ranking card since B464, 3).
        expect(mesh.userData[STAND_IN_MARK]).toBe(flagOf(KINDS[t.kind].part));
        continue;
      }
      // One of the many of its kind, drawn together (src/core/instances.ts): it has one row of that shape,
      // the row is drawn, and the row's place is the thing's own, to the last bit.
      together++;
      const many = meshes.find((m) => m.name === `every ${t.kind}`) as THREE.InstancedMesh;
      expect(many, t.id).toBeTruthy();
      expect(many.isInstancedMesh).toBe(true);
      expect(many.visible).toBe(true);
      const rows = many.userData.rows as string[];
      expect(rows.filter((id) => id === t.id), t.id).toHaveLength(1);
      const row = rows.indexOf(t.id);
      expect(row).toBeLessThan(many.count);
      const place = (many.userData.place as (row: number) => number[])(row);
      expect(place.slice(12, 15)).toEqual(t.p);
      expect(place).toEqual(new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion(...t.q), new THREE.Vector3(1, 1, 1)).elements);
      // three.js's own row (what a diagnostic view's material draws by) is the same place, rounded to 32 bits.
      expect(Array.from(many.instanceMatrix.array.slice(row * 16, row * 16 + 16))).toEqual(place.map(Math.fround));
      expect(many.userData[STAND_IN_MARK]).toBe(flagOf(KINDS[t.kind].part));
    }
    expect(alone + together).toBe(world.things.list.length);
    // No shape draws more rows than there are things of its kind.
    for (const m of meshes) if ((m as THREE.InstancedMesh).isInstancedMesh && m.name !== "every liquid") expect((m as THREE.InstancedMesh).count, m.name).toBe(world.things.list.filter((t) => inBatch(m.name, t.kind)).length);
    // Every shape here but the ranking card is plain and unlit (there is no browser: nothing is drawn). The shape of
    // a part that is not built yet is flagged as that part's stand-in; the shape of a built part, T's reach guide
    // and the ranking card carry no flag (B441, 3). The ranking card's box and its face are lit paper with zero
    // self-light (B351 A3 / B356), so no plain shape is made for it anywhere.
    let builtShapes = 0;
    for (const m of meshes) {
      const guide = m.parent?.name.startsWith("reach line") ?? false;
      const ranking = m.name === "ranking_card" || m.name === "ranking_card face";
      // Flagged, by its own part, is the shape of a part that is not built yet; no other shape is (B441, 3).
      const kindName = m.name.startsWith("every ") ? m.name.slice("every ".length) : world.things.list.find((t) => t.id === m.name)?.kind;
      const part = kindName === "liquid" ? "table.thing.liquid" : kindName ? KINDS[kindName].part : undefined;
      expect(m.userData[STAND_IN_MARK], m.name).toBe(guide || ranking || !part ? undefined : flagOf(part));
      for (const material of [m.material].flat()) {
        if (ranking) {
          builtShapes++;
          expect((material as THREE.MeshStandardMaterial).isMeshStandardMaterial).toBe(true);
          expect((material as THREE.MeshStandardMaterial).emissiveIntensity).toBe(0);
        } else {
          expect((material as THREE.MeshBasicMaterial).isMeshBasicMaterial).toBe(true);
        }
      }
    }
    expect(builtShapes).toBe(2);
    // Seen as stand-ins: nothing that is built. The banded stack's part is built since Dec 15, 2026 (a loose bill
    // is a sheet of the stack's own model, draw.ts); before, its plain box was seen here as that part's stand-in.
    expect(standInsSeen()).not.toContain("table.thing.banded-stack");
    // (The ranking card's picture is the words': src/ui/words3d.ts names that part itself, in its own file.)
    for (const id of BUILT_PARTS) if (id !== "table.words.ranking-card") expect(standInsSeen(), id).not.toContain(id);
  });

  it("keeps a thing's row at the thing's place in the very draw after it moves (in a hand, in flight), and draws a thing that goes away or comes back once or not at all, never twice", async () => {
    const { world, root, frame } = await build();
    const things = world.things.list;
    /** How many times a thing is drawn: its own shape if it is on show, and every drawn row that names it. */
    const timesDrawn = (id: string): number => {
      let n = shownLighters(root).filter((o) => o.userData.thingId === id).length;
      for (const m of meshesOf(root)) {
        if (m.name === id && m.visible) n++;
        const many = m as THREE.InstancedMesh;
        if (many.isInstancedMesh && many.visible) n += (many.userData.rows as string[]).filter((row, i) => row === id && i < many.count).length;
      }
      return n;
    };
    const placeOf = (t: (typeof things)[number]): number[] => {
      const many = meshesOf(root).find((m) => m.name === `every ${t.kind}`) as THREE.InstancedMesh;
      return (many.userData.place as (row: number) => number[])((many.userData.rows as string[]).indexOf(t.id));
    };
    const matrixOf = (t: (typeof things)[number]): number[] => new THREE.Matrix4().compose(new THREE.Vector3(...t.p), new THREE.Quaternion(...t.q), new THREE.Vector3(1, 1, 1)).elements;
    const everyOneOnce = () => {
      for (const t of things) expect(timesDrawn(t.id), `${t.id} (${t.where})`).toBe(t.where === "away" ? 0 : 1);
      // No row is left over from an earlier draw: the rows drawn are the things on show, kind by kind.
      for (const m of meshesOf(root)) {
        const many = m as THREE.InstancedMesh;
        if (!many.isInstancedMesh || m.name === "every liquid") continue;
        expect(many.count, m.name).toBe(things.filter((t) => inBatch(m.name, t.kind) && t.where !== "away").length);
        expect((many.userData.rows as string[]).length, m.name).toBe(many.count);
      }
    };
    everyOneOnce();
    const card = things.find((t) => t.kind === "card")!;
    const stack = things.find((t) => t.kind === "stack")!;
    const lastCard = [...things].reverse().find((t) => t.kind === "card")!;
    // A card taken in the hand and a stack thrown: each is somewhere new and turned, in the same tick.
    const turned = (x: number, y: number, z: number, w: number): [number, number, number, number] => {
      const n = Math.hypot(x, y, z, w);
      return [x / n, y / n, z / n, w / n];
    };
    card.where = "hand";
    card.p = [0.1234567891, 0.9876543211, 0.3141592653];
    card.q = turned(0.3, -0.2, 0.1, 0.9);
    stack.where = "air";
    stack.p = [-0.2718281828, 1.0471975512, -0.1618033988];
    stack.q = turned(-0.5, 0.4, 0.7, 0.2);
    system.draw!(world, frame);
    everyOneOnce();
    for (const t of [card, stack]) {
      expect(placeOf(t).slice(12, 15), t.id).toEqual(t.p);
      expect(placeOf(t), t.id).toEqual(matrixOf(t));
    }
    // The first card of its kind goes away: it is not drawn at all, every other thing still once, and the
    // cards after it have moved up a row without losing their places.
    card.where = "away";
    system.draw!(world, frame);
    everyOneOnce();
    expect(timesDrawn(card.id)).toBe(0);
    expect(placeOf(lastCard)).toEqual(matrixOf(lastCard));
    expect(placeOf(stack)).toEqual(matrixOf(stack));
    // It comes back, somewhere else again: drawn once, there.
    card.where = "table";
    card.p = [0.05, TABLE.feltY + 0.01, 0.07];
    system.draw!(world, frame);
    everyOneOnce();
    expect(placeOf(card)).toEqual(matrixOf(card));
    // Everything away: nothing of any kind is drawn; and back.
    const was = things.map((t) => t.where);
    for (const t of things) t.where = "away";
    system.draw!(world, frame);
    everyOneOnce();
    things.forEach((t, i) => (t.where = was[i]));
    system.draw!(world, frame);
    everyOneOnce();
  });

  it("lays the page's ranking card picture on the ranking card, whole and unstretched, inside the card's box", async () => {
    const { root } = await build();
    const face = meshesOf(root).find((m) => m.name === "ranking_card face")!;
    expect(face).toBeTruthy();
    expect(face.parent!.name).toBe("ranking_card");
    expect(face.userData[STAND_IN_MARK]).toBeUndefined();
    expect(face.parent!.userData[STAND_IN_MARK]).toBeUndefined();
    const material = face.material as THREE.MeshStandardMaterial;
    expect(material.isMeshStandardMaterial).toBe(true);
    expect(material.emissiveIntensity).toBe(0);
    // Its words are never read mirrored from under the lifted corner (the lead's B881).
    expect(material.side, "the ranking card's face is drawn on its upper side only").toBe(THREE.FrontSide);
    expect((material.map as THREE.DataTexture).image.width).toBeGreaterThan(100);
    const { widthM, heightM, shrink } = face.userData.readAt as { widthM: number; heightM: number; shrink: number };
    const plane = (face.geometry as THREE.PlaneGeometry).parameters;
    const box = KINDS.ranking_card.size;
    expect(plane.width).toBeLessThanOrEqual(box[0] + 1e-9);
    expect(plane.height).toBeLessThanOrEqual(box[2] + 1e-9);
    expect(plane.width / plane.height).toBeCloseTo(widthM / heightM, 9);
    // Its upper side, facing up, just over the card. The picture is not shrunk: since the words' B485 the
    // page's picture takes its size from the card's own box (KINDS.ranking_card.size), so the card on the felt
    // is the size its words are read at. (Before the join carried B485 this line held the open end, `< 1`.)
    face.updateWorldMatrix(true, false);
    expect(new THREE.Vector3(0, 0, 1).transformDirection(face.matrixWorld).y).toBeGreaterThan(0.999);
    expect(shrink).toBeCloseTo(1, 9);
  });

  it("draws the line on the ring of LINE.radius, an arc before every seat, just over the felt", async () => {
    const { root } = await build();
    const stitches = meshesOf(root).filter((m) => m.name.startsWith("the line before "));
    expect(stitches.length).toBeGreaterThanOrEqual(SEAT_NAMES.length);
    const seen = new Set<string>();
    for (const m of stitches) {
      const at = m.geometry.getAttribute("position");
      for (let i = 0; i < at.count; i++) {
        const r = Math.hypot(at.getX(i), at.getZ(i));
        expect(Math.abs(r - LINE.radius)).toBeLessThanOrEqual(0.0041);
        expect(at.getY(i)).toBeGreaterThan(TABLE.feltY);
        expect(at.getY(i)).toBeLessThan(TABLE.feltY + 0.002);
        // Which seat's quarter this stitch lies in.
        for (const s of SEAT_NAMES) if ((-SEATS[s].facing[0] * at.getX(i) - SEATS[s].facing[1] * at.getZ(i)) / r > Math.cos(LINE.halfAngle) + 1e-6) seen.add(s);
      }
    }
    expect([...seen].sort()).toEqual([...SEAT_NAMES].sort());
    // The drawn line is the rule's line: a step inside it is past the line, a step outside is not.
    expect(isPastTheLine([0, LINE.radius - 0.005])).toBe(true);
    expect(isPastTheLine([0, LINE.radius + 0.005])).toBe(false);
  });

  it("has the two named views, and from each the player's arc of the line is inside the picture", async () => {
    const { camera } = await build();
    expect(Object.keys(VIEWS).sort()).toEqual(["table.player", "table.top"]);
    for (const view of [VIEW_FROM_ABOVE, VIEW_FROM_SEAT]) {
      applyView(camera, view);
      camera.updateMatrixWorld(true);
      for (let i = -4; i <= 4; i++) {
        const a = (LINE.halfAngle * i) / 4;
        const p = new THREE.Vector3(Math.sin(a) * LINE.radius, TABLE.feltY, Math.cos(a) * LINE.radius).project(camera);
        expect(Math.abs(p.x), `${view.name} x`).toBeLessThan(0.9);
        expect(Math.abs(p.y), `${view.name} y`).toBeLessThan(0.9);
        expect(p.z).toBeLessThan(1);
      }
    }
    // From above the player's edge is at the bottom of the picture, as in T.
    applyView(camera, VIEW_FROM_ABOVE);
    camera.updateMatrixWorld(true);
    expect(new THREE.Vector3(0, TABLE.feltY, TABLE.radius).project(camera).y).toBeLessThan(0);
    expect(new THREE.Vector3(0.3, TABLE.feltY, 0).project(camera).x).toBeGreaterThan(0);
  });

  it("maps all 52 distinct card faces through one 13x4 atlas and per-instance cardUvOffset in a single instanced draw call", async () => {
    const { world, root } = await build();
    const cards = meshesOf(root).find((m) => m.name === "every card") as THREE.InstancedMesh;
    expect(cards).toBeTruthy();
    expect(cards.count).toBe(52);
    const mats = cards.material as THREE.MeshBasicMaterial[];
    expect(mats).toHaveLength(3);
    const faceMap = mats[1].map as THREE.DataTexture;
    expect(faceMap).toBeTruthy();
    expect(faceMap.image.width % 13).toBe(0);
    expect(faceMap.image.height % 4).toBe(0);
    const uvAttr = cards.geometry.getAttribute("cardUvOffset") as THREE.InstancedBufferAttribute;
    expect(uvAttr).toBeTruthy();
    expect(uvAttr.itemSize).toBe(2);
    const seen = new Set<string>();
    for (let i = 0; i < cards.count; i++) {
      seen.add(`${Math.round(uvAttr.getX(i) * 13)},${Math.round(uvAttr.getY(i) * 4)}`);
    }
    expect(seen.size).toBe(52);
    expect(world.things.list.filter((t) => t.kind === "card")).toHaveLength(52);
  });
});
