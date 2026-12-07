// THE EDGE OF A HELD CARD READS AGAINST THE WHITE FACE OF THE CARD BEHIND IT (the lead's B1306 (4), Dec 5, 2026).
//
// The hands' reader (pipeline/look/bench/hands_tools/fan_measure.py) found 3 of 5 long edges on the player's fan
// at 0.33 rad on both tiers: the edges of cards 2 and 4 lie on the white face of the card behind, at one
// brightness on both sides. In H5 the card in front lays a soft shade on the face behind it, by its edge.
//
// Here, with no browser and nothing rendered:
//   - `cardInFront`: of two neighbours of a fan the one nearer the faces' side is in front of the other, and not
//     the other way; it is given in the back card's own frame (its middle, and its x axis);
//   - `cardFrontShade` (the same sum as the program's): on the back card's face the light kept is 1 - depth at
//     the front card's long edge, rises with the way from it and is 1 from `widthM` on, so across the edge
//     there is a step of brightness of `depth` of the face's own;
//   - the table built from its own files on each tier, the player's five cards taken up into his left hand:
//     four of them carry the card in front of them, the front one and every card not in a hand carry zeros;
//     laid down again, all carry zeros; the cards are still one shape in one draw; the program carries the lines.
// It fails on the code before (3df2c76e): draw.ts has no `cardInFront`.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { emptyWorld, type Ctx, type FrameInfo, type Pose, type Stage, type World } from "../src/core/world";
import { setPictureT, system } from "../src/scenes/table";
import { FAN, fanCardPose, layFanDown, pickUpRow } from "../src/scenes/table/cards";
import { CARD_FRONT_ATTR, CARD_FRONT_SHADE, CARD_HELD_SEAT_CODE, buildTable, cardFrontShade, cardInFront, disposeTable, drawnTwice } from "../src/scenes/table/draw";
import { qAxis, qMul } from "../src/scenes/table/kinds";

const TIERS = ["film", "rough"] as const;
type Tier = (typeof TIERS)[number];
const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;

/** Holds of a fan: upright before the seat, leaned back, turned, and leaned and turned. */
const HOLDS: Pose[] = [
  { p: [-0.2, 1.0, 0.6], q: [0, 0, 0, 1] },
  { p: [-0.2, 1.0, 0.6], q: qAxis([1, 0, 0], -0.5) },
  { p: [0.1, 0.95, 0.5], q: qAxis([0, 1, 0], 0.7) },
  { p: [-0.25, 1.02, 0.55], q: qMul(qAxis([0, 1, 0], -0.4), qAxis([1, 0, 0], -0.35)) },
];

const parseGlbFromDisk = async (relPath: string): Promise<{ scene: THREE.Group }> => {
  const buf = readFileSync(resolve(process.cwd(), relPath));
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  return new Promise((res, rej) => new GLTFLoader().parse(ab, "", (gltf) => res({ scene: gltf.scene }), rej));
};
const mountRealGlbLoader = (): void => {
  vi.stubGlobal("window", {});
  vi.stubGlobal("self", globalThis);
  vi.stubGlobal("createImageBitmap", async () => ({ width: 1, height: 1, close() {} }));
  vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
    const set = url.includes(".film.glb") ? "film" : "rough";
    return parseGlbFromDisk(`public/models/table/${url.includes("table_props.") ? "table_props" : "table"}.${set}.glb`) as never;
  });
};
const built = async (tier: Tier): Promise<{ table: THREE.Object3D; world: World }> => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const stage = { scene, root, tier, standIn: (id: string, object: THREE.Object3D) => markStandIn(id, object) } as Stage;
  const world = emptyWorld(config, 1987);
  setPictureT(world.things);
  await buildTable(stage, { clock: clockNumbers(), config } as Ctx);
  return { table: stage.root.getObjectByName("table")!, world };
};
const cardsMesh = (table: THREE.Object3D): THREE.InstancedMesh => {
  let found: THREE.InstancedMesh | undefined;
  table.traverse((o) => {
    if (o instanceof THREE.InstancedMesh && o.name === "every card") found = o;
  });
  return found!;
};

afterEach(() => {
  disposeTable();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("a held card's edge reads against the white face of the card behind it (B1306 4)", () => {
  it("of two neighbours of a fan the one on the faces' side is in front, in the back card's own frame", () => {
    const said: string[] = [];
    for (const step of [FAN.step, FAN.playerStep]) {
      for (const hold of HOLDS) {
        const cards = [0, 1, 2, 3, 4].map((i) => fanCardPose(hold, i, 5, step));
        for (let i = 0; i < 4; i++) {
          const at = cardInFront(cards[i]!, cards[i + 1]!);
          expect(at, `step ${step}, card ${i + 1}: the next card is in front of it`).not.toBeNull();
          // The two turn about one point 75 mm under their middles: their middles are 2 * 75 mm * sin(step / 2) apart.
          expect(Math.hypot(at![0], at![1]), `step ${step}, card ${i + 1}: how far the front card's middle is`).toBeCloseTo(2 * FAN.pivotM * Math.sin(step / 2), 4);
          // The front card is turned by `step` about the faces' way.
          expect(Math.hypot(at![2], at![3])).toBeCloseTo(1, 6);
          expect(Math.abs(Math.atan2(at![3], at![2])), `step ${step}, card ${i + 1}: the front card's turn`).toBeCloseTo(step, 4);
          expect(cardInFront(cards[i + 1]!, cards[i]!), `step ${step}, card ${i + 2}: the card behind it is not in front of it`).toBeNull();
        }
        expect(cardInFront(cards[0]!, cards[0]!), "a card is not in front of itself").toBeNull();
        // A card that lies another way, or far off the face, lays no shade.
        expect(cardInFront(cards[0]!, { p: cards[1]!.p, q: qMul(cards[1]!.q, qAxis([1, 0, 0], 1.2)) }), "a card turned 69 degrees off").toBeNull();
        const far = cardInFront(cards[0]!, cards[4]!);
        expect(far === null || Math.hypot(far[0], far[1]) > 0.04, "the fifth card is no neighbour of the first").toBe(true);
      }
      const one = cardInFront(fanCardPose(HOLDS[0]!, 1, 5, step), fanCardPose(HOLDS[0]!, 2, 5, step))!;
      said.push(`step ${step} rad: the front card's middle ${(Math.hypot(one[0], one[1]) * 1000).toFixed(1)} mm off, turned ${((Math.atan2(one[3], one[2]) * 180) / Math.PI).toFixed(1)} degrees`);
    }
    console.log(`MEASURED the card in front of a fan's card, in that card's own frame: ${said.join("; ")}`);
  });

  it("the light kept on the face behind: 1 - depth at the front card's edge, 1 from the width on", () => {
    const c = CARD_FRONT_SHADE;
    const cards = [0, 1, 2, 3, 4].map((i) => fanCardPose(HOLDS[1]!, i, 5, FAN.playerStep));
    const said: string[] = [];
    for (let i = 0; i < 4; i++) {
      const at = cardInFront(cards[i]!, cards[i + 1]!)!;
      // The two long edges of the front card, at their middles, and the way out from each, in the back card's frame.
      for (const side of [-1, 1]) {
        const edge: [number, number] = [at[0] + side * c.halfWideM * at[2], at[1] + side * c.halfWideM * at[3]];
        const out: [number, number] = [side * at[2], side * at[3]];
        const keep = (mm: number): number => cardFrontShade(edge[0] + (out[0] * mm) / 1000, edge[1] + (out[1] * mm) / 1000, at);
        expect(keep(0.01), `card ${i + 1}, side ${side}: at the edge`).toBeCloseTo(1 - c.depth, 3);
        expect(keep(-1), `card ${i + 1}, side ${side}: under the front card`).toBeCloseTo(1 - c.depth, 6);
        expect(keep(c.widthM * 1000), `card ${i + 1}, side ${side}: the width away`).toBe(1);
        expect(keep(c.widthM * 1000 + 3), `card ${i + 1}, side ${side}: farther`).toBe(1);
        let last = keep(0);
        for (let mm = 0.25; mm <= c.widthM * 1000; mm += 0.25) {
          const now = keep(mm);
          expect(now, `card ${i + 1}, side ${side}: it does not darken again at ${mm} mm`).toBeGreaterThanOrEqual(last);
          last = now;
        }
        if (i === 1 && side === -1) said.push(`${[0, 1, 2, 3, 4, 5].map((mm) => `${mm} mm ${keep(mm).toFixed(2)}`).join(", ")}`);
      }
    }
    // Zeros: no card in front, all the light kept.
    expect(cardFrontShade(0, 0, [0, 0, 0, 0])).toBe(1);
    // The step of brightness across the edge: the front card's own face keeps all its light there (its own front
    // card's edge is 25 mm off), the face behind keeps 1 - depth.
    expect(c.depth).toBeGreaterThanOrEqual(0.3);
    console.log(`MEASURED the light kept on the face behind, by the way from the front card's long edge: ${said.join("; ")}; the step across the edge is ${c.depth} of the face's light`);
  });

  it("built from the table's files: the player's fan in his hand carries each card's front card, in the cards' one draw", async () => {
    mountRealGlbLoader();
    const said: string[] = [];
    for (const tier of TIERS) {
      const { table, world } = await built(tier);
      system.draw?.(world, FRAME);
      const mesh = cardsMesh(table);
      const shapesBefore = (() => {
        let n = 0;
        table.traverse((o) => {
          if (o instanceof THREE.Mesh) n++;
        });
        return n;
      })();
      const attr = () => mesh.geometry.getAttribute(CARD_FRONT_ATTR) as THREE.InstancedBufferAttribute;
      expect(attr()?.itemSize, `[${tier}] the cards carry ${CARD_FRONT_ATTR}`).toBe(4);
      const rowOfFront = (row: number): number[] => [attr().getX(row), attr().getY(row), attr().getZ(row), attr().getW(row)];
      // Picture T: no card is in a hand; every card carries zeros.
      for (let row = 0; row < mesh.count; row++) expect(rowOfFront(row), `[${tier}] picture T, row ${row}`).toEqual([0, 0, 0, 0]);

      // The player takes his five cards up into his left hand.
      const hold = HOLDS[3]!;
      const fan = pickUpRow(world.things, "You", hold, "left");
      expect(fan.length).toBe(5);
      system.draw?.(world, FRAME);
      const rows = mesh.userData.rows as string[];
      const codes = mesh.userData.cardHeldSeats as number[];
      let carried = 0;
      fan.forEach((t, i) => {
        const row = rows.indexOf(t.id);
        expect(row, `[${tier}] ${t.id} is drawn`).toBeGreaterThanOrEqual(0);
        expect(codes[row]).toBe(CARD_HELD_SEAT_CODE.You);
        const want = i < 4 ? cardInFront({ p: t.p, q: t.q }, { p: fan[i + 1]!.p, q: fan[i + 1]!.q }) : null;
        if (i < 4) expect(want, `[${tier}] card ${i + 1} has the next in front of it`).not.toBeNull();
        const got = rowOfFront(row);
        (want ?? [0, 0, 0, 0]).forEach((v, k) => expect(got[k], `[${tier}] card ${i + 1}, number ${k}`).toBeCloseTo(v, 5));
        if (want) carried++;
      });
      expect(carried, `[${tier}] cards of the fan that carry a card in front`).toBe(4);
      const inHand = new Set(fan.map((t) => t.id));
      let others = 0;
      for (let row = 0; row < mesh.count; row++) {
        if (inHand.has(rows[row]!)) continue;
        others++;
        expect(rowOfFront(row), `[${tier}] ${rows[row]} is in no hand`).toEqual([0, 0, 0, 0]);
      }

      // Laid down again: zeros everywhere.
      layFanDown(world.things, "You", false);
      for (const t of fan) t.heldBy = null;
      system.draw?.(world, FRAME);
      for (let row = 0; row < mesh.count; row++) expect(rowOfFront(row), `[${tier}] laid down, row ${row}`).toEqual([0, 0, 0, 0]);

      // No shape and no draw more: the cards are one shape with one material, drawn once.
      let shapesAfter = 0;
      table.traverse((o) => {
        if (o instanceof THREE.Mesh) shapesAfter++;
      });
      expect(shapesAfter, `[${tier}] shapes of the table`).toBe(shapesBefore);
      const material = mesh.material as THREE.Material;
      expect(Array.isArray(mesh.material), `[${tier}] one material`).toBe(false);
      expect(material.visible && !drawnTwice(material), `[${tier}] drawn once`).toBe(true);
      const lib = THREE.ShaderLib.physical;
      const shader = { uniforms: THREE.UniformsUtils.clone(lib.uniforms), vertexShader: lib.vertexShader, fragmentShader: lib.fragmentShader, defines: {} };
      material.onBeforeCompile(shader as never, null as never);
      expect(shader.vertexShader, `[${tier}] the front card is handed on`).toContain(`vCardFront = ${CARD_FRONT_ATTR};`);
      expect(shader.vertexShader, `[${tier}] the card's own place is handed on`).toContain("vCardOwn = vec3( position.x, normal.y, position.z );");
      expect(shader.fragmentShader, `[${tier}] the shade is on the face only, and only with a card in front`).toContain("if (vCardOwn.y > 0.5 && dot(vCardFront.zw, vCardFront.zw) > 0.25) {");
      expect(shader.fragmentShader, `[${tier}] the program's numbers are the reckoning's`).toContain(`float cfKeep = 1.0 - ${CARD_FRONT_SHADE.depth} * (1.0 - smoothstep(0.0, ${CARD_FRONT_SHADE.widthM}, cfOut));`);
      said.push(`${tier}: ${mesh.count} cards in 1 shape and 1 draw, 4 of the fan's 5 carry the card in front, ${others} others carry none`);
      disposeTable();
    }
    console.log(`MEASURED the cards' one draw: ${said.join("; ")}`);
  });
});
