// B1953 (the lead, Dec 6, 2026): the lifted buy card gives a share of its own picture as light (CARD_OWN_LIGHT in
// src/shop/draw3d.ts), on the material, where this file reads it. The row named below is reworded to what it is
// for: no light of the card's own with the lamp out, and none where the card lies on the felt. It read the letter
// of the material before (emissive colour 0, no emissiveMap). Seen failing first on a tree that gave the light at
// lamp 0 and lying. Row: "creates house card mesh with physical dimensions, PBR materials, bumped grid price ratio, and resting-hand clearance".
// Where a bought thing lands is no longer promised here (the lead's rulings B367 and B381, point 2): a landed thing clear of every other thing at rest, no landing place under a resting hand and the slide's path through no thing are held by the table's tests/table.serve.promises.test.ts and tests/table.landing.test.ts, and by the shop's landing test against the table's orderLandings, owed as soon as the two branches are one.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Stage, type World } from "../src/core/world";
import { DRAWN } from "../src/hands/draw";
import { restPose } from "../src/hands/poses";
import { JOINT_NAMES, jointsOf } from "../src/hands/skeleton";
import { PLACES, SEATS, TABLE } from "../src/scenes/table/layout";
import { CARD_PALETTE } from "../src/shop/card";
import { SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import {
  buildShopScene as buildShopSceneAlone,
  CARD_HEIGHT_M,
  CARD_THICKNESS_M,
  CARD_WIDTH_M,
  computeHeldCardPose,
  GRID_PRICE_FONT_RATIO,
  HOUSE_CARD_EDGE_COLOR,
  HOUSE_CARD_STOCK_PIXEL,
  HELD_CARD_PITCH_RAD,
  HELD_CARD_SCALE,
  OPEN_CARD_FELT_POSE,
} from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import { buildShopPropMesh, disposeObject3D, SHOWCASE_PROP_IDS } from "../src/shop/props3d";
import { withTable } from "./shop.things-helper";

// Every scene of this file is given the things of world.shop.bought before each draw, as the table's system
// gives them in the game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself).
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));

interface RecordedCanvas {
  canvas: HTMLCanvasElement;
  texts: string[];
  fillStyles: string[];
  strokeStyles: string[];
  strokeCalls: number;
}

const makeMockCanvas = (width: number, height: number): RecordedCanvas => {
  const texts: string[] = [];
  const fillStyles: string[] = [];
  const strokeStyles: string[] = [];
  let strokeCalls = 0;
  let currentFill = "";
  let currentStroke = "";
  let lastRun: { font: string; end: number } | null = null;

  const ctx2d = {
    get fillStyle() {
      return currentFill;
    },
    set fillStyle(v: string) {
      currentFill = v;
      fillStyles.push(v);
    },
    get strokeStyle() {
      return currentStroke;
    },
    set strokeStyle(v: string) {
      currentStroke = v;
      strokeStyles.push(v);
    },
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(() => {
      strokeCalls++;
    }),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    // A word drawn in runs is read as the one word it is: a run that begins where the last one ended (by this
    // canvas' own measure), in the same face and from the left, goes on the word before it. The pen's price is
    // drawn so since its 1 and 0 stand upright, each alone on a sheared canvas (the lead's B2343, 4 and B2354, 3,
    // Dec 7, 2026); before that the whole word was one call, and these rows looked for it among the calls.
    fillText: vi.fn((text: string, x: number) => {
      const goesOn = lastRun !== null && lastRun.font === ctx2d.font && ctx2d.textAlign === "left" && Math.abs(x - lastRun.end) < 1e-6;
      if (goesOn) texts[texts.length - 1] += text;
      else texts.push(text);
      lastRun = { font: ctx2d.font, end: x + text.length * 14 };
    }),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };

  const canvas = {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;

  return {
    canvas,
    texts,
    fillStyles,
    strokeStyles,
    get strokeCalls() {
      return strokeCalls;
    },
  };
};

const makeStage = (tier: Stage["tier"] = "film"): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  return {
    scene,
    root,
    tier,
    standIn: vi.fn(),
  } as unknown as Stage;
};

const makeCtx = (): Ctx =>
  ({
    config,
  }) as unknown as Ctx;

const makeFrame = (): FrameInfo =>
  ({
    frame: 0,
    dt: 1 / 60,
    t: 0,
    diagnostic: "none",
  }) as unknown as FrameInfo;

const makeWorldWithHouseCard = (heldBy: "left" | "right" | null = null): World => {
  const w = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  w.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    heldBy,
    where: "table",
    owner: "You",
    data: {},
  });
  return w;
};

describe("Phase 6 3D shop props & house card (draw3d + props3d)", () => {
  it("builds distinct bespoke PBR MeshStandardMaterial geometry for all 18 catalog items with flush bases and bounded draw/tri counts", () => {
    const catalogIds: ShopItemId[] = SHOP_ITEMS.map((item) => item.id);
    expect(catalogIds).toHaveLength(18);
    expect(SHOWCASE_PROP_IDS).toHaveLength(18);
    expect(new Set(SHOWCASE_PROP_IDS)).toEqual(new Set(catalogIds));

    const fingerprints = new Set<string>();
    let totalDrawCalls = 0;
    for (const id of catalogIds) {
      const prop = buildShopPropMesh(id);
      expect(prop).toBeInstanceOf(THREE.Group);
      expect(prop.name).toBe(`shop.prop.${id}`);

      const meshes: THREE.Mesh[] = [];
      let drawCalls = 0;
      let totalTris = 0;
      prop.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          meshes.push(m);
          drawCalls += Array.isArray(m.material)
            ? Math.max(1, m.geometry.groups.length || m.material.length)
            : 1;
          const idx = m.geometry.index;
          totalTris += idx ? idx.count / 3 : m.geometry.attributes.position.count / 3;
        }
      });
      expect(meshes.length, `${id} has no meshes`).toBeGreaterThan(0);
      // Pass 9 tightened per-prop draw-call & triangle budgets after same-material merging
      expect(meshes.length, `${id} mesh count too high`).toBeLessThanOrEqual(8);
      expect(drawCalls, `${id} draw call count too high`).toBeLessThanOrEqual(8);
      expect(totalTris, `${id} triangle count too high`).toBeLessThanOrEqual(3500);
      totalDrawCalls += drawCalls;

      for (const m of meshes) {
        expect(m.castShadow).toBe(true);
        expect(m.receiveShadow).toBe(true);
        expect(m.geometry.attributes.position.count).toBeGreaterThan(0);
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        for (const mat of mats) {
          expect(mat).toBeInstanceOf(THREE.MeshStandardMaterial);
          // Zero emissive so props darken cleanly when the overhead lamp is off (?lamp=0)
          expect((mat as THREE.MeshStandardMaterial).emissive.getHex()).toBe(0x000000);
        }
      }

      // Base sits flush on y = 0 so TABLE.feltY placement neither floats nor sinks
      const box = new THREE.Box3().setFromObject(prop);
      const size = new THREE.Vector3();
      box.getSize(size);
      expect(Math.abs(box.min.y), `${id} base min.y=${box.min.y}`).toBeLessThanOrEqual(0.002);
      expect(size.y, `${id} height`).toBeGreaterThan(0.008);

      // Distinct bespoke silhouette/geometry fingerprint across all 18 catalog items
      const fp = `${meshes.length}:${Math.round(totalTris)}:${size.x.toFixed(3)}x${size.y.toFixed(3)}x${size.z.toFixed(3)}`;
      fingerprints.add(fp);

      const geoSpy = vi.spyOn(meshes[0].geometry, "dispose");
      disposeObject3D(prop);
      expect(geoSpy).toHaveBeenCalledTimes(1);
    }

    expect(fingerprints.size).toBe(18);
    expect(totalDrawCalls / catalogIds.length).toBeLessThanOrEqual(5);
  });

  it("creates house card mesh with physical dimensions, PBR materials, bumped grid price ratio, and resting-hand clearance", () => {
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });

    expect(stage.root.getObjectByName("shop.scene")).toBe(drawer.group);
    expect(drawer.cardMesh.name).toBe("shop.house-card.lit");

    // The plate is the card's rectangle with round corners (B1978, 3; tests/shop.corners reads the round): its
    // box is the card's own width, thickness and height, as the box it was.
    const geo = drawer.cardMesh.geometry as THREE.BufferGeometry;
    geo.computeBoundingBox();
    const size = geo.boundingBox!.getSize(new THREE.Vector3());
    expect(size.x).toBeCloseTo(CARD_WIDTH_M, 5);
    expect(size.y).toBeCloseTo(CARD_THICKNESS_M, 5);
    expect(size.z).toBeCloseTo(CARD_HEIGHT_M, 5);
    const middle = geo.boundingBox!.getCenter(new THREE.Vector3());
    expect(middle.length()).toBeLessThan(1e-6);

    // One material: one draw in the main pass. On the rough tier it casts no shadow, so it is not drawn in the
    // lamp's pass (the lead's ruling B373).
    expect(Array.isArray(drawer.cardMesh.material)).toBe(false);
    expect(drawer.cardMesh.castShadow).toBe(true);
    const rough = buildShopScene(makeStage("rough"), makeCtx(), { createCanvas: (w, h) => makeMockCanvas(w, h).canvas });
    expect(Array.isArray(rough.cardMesh.material)).toBe(false);
    expect(rough.cardMesh.castShadow).toBe(false);
    // The printed face keeps the whole picture; the four edges and the back take one texel of its card stock.
    // The printed face is the side that looks up from the card (its points' normal is +y).
    const uv = rough.cardMesh.geometry.getAttribute("uv");
    const place = rough.cardMesh.geometry.getAttribute("position");
    const normal = rough.cardMesh.geometry.getAttribute("normal");
    const printedAt = (i: number): boolean => normal.getY(i) > 0.5;
    let printedPoints = 0;
    const span = { u: [Infinity, -Infinity], v: [Infinity, -Infinity] };
    for (let i = 0; i < uv.count; i++) {
      if (printedAt(i)) {
        printedPoints += 1;
        // the whole picture lies across the card's rectangle as it did on the box: nothing printed moves
        expect(uv.getX(i)).toBeCloseTo(place.getX(i) / CARD_WIDTH_M + 0.5, 6);
        expect(uv.getY(i)).toBeCloseTo(0.5 - place.getZ(i) / CARD_HEIGHT_M, 6);
        expect(place.getY(i)).toBeCloseTo(CARD_THICKNESS_M / 2, 7);
        span.u = [Math.min(span.u[0], uv.getX(i)), Math.max(span.u[1], uv.getX(i))];
        span.v = [Math.min(span.v[0], uv.getY(i)), Math.max(span.v[1], uv.getY(i))];
        continue;
      }
      expect(uv.getX(i)).toBe(Math.fround((HOUSE_CARD_STOCK_PIXEL + 0.5) / 512));
      expect(uv.getY(i)).toBe(Math.fround(1 - (HOUSE_CARD_STOCK_PIXEL + 0.5) / Math.round(512 * (CARD_HEIGHT_M / CARD_WIDTH_M))));
    }
    expect(printedPoints).toBeGreaterThanOrEqual(12);
    expect(span.u[0]).toBeCloseTo(0, 6);
    expect(span.u[1]).toBeCloseTo(1, 6);
    expect(span.v[0]).toBeCloseTo(0, 6);
    expect(span.v[1]).toBeCloseTo(1, 6);
    // The colour on each corner: 1 on the printed face, so the picture is seen as it is drawn; on the edges and
    // the back, the stock texel times it is the colour those sides had as their own material (0xd8c8a8).
    expect(HOUSE_CARD_EDGE_COLOR).toBe(0xd8c8a8);
    expect((rough.cardMesh.material as THREE.MeshStandardMaterial).vertexColors).toBe(true);
    const tint = rough.cardMesh.geometry.getAttribute("color");
    expect(tint.count).toBe(uv.count);
    const edge = new THREE.Color(HOUSE_CARD_EDGE_COLOR);
    const stock = new THREE.Color(CARD_PALETTE.cardBg);
    for (let i = 0; i < tint.count; i++) {
      if (printedAt(i)) {
        expect([tint.getX(i), tint.getY(i), tint.getZ(i)]).toEqual([1, 1, 1]);
        continue;
      }
      expect(tint.getX(i) * stock.r).toBeCloseTo(edge.r, 6);
      expect(tint.getY(i) * stock.g).toBeCloseTo(edge.g, 6);
      expect(tint.getZ(i) * stock.b).toBeCloseTo(edge.b, 6);
    }
    rough.dispose();
    expect((drawer.cardMesh.geometry as THREE.BufferGeometry).groups).toHaveLength(0);
    const mats = [drawer.cardMesh.material as THREE.MeshStandardMaterial];
    expect(mats).toHaveLength(1);
    for (const m of mats) {
      expect(m).toBeInstanceOf(THREE.MeshStandardMaterial);
      // B1953: as built, before any hand has lifted it, the card gives no light of its own; the light it can give
      // is its own picture's (the map of the light is the face's map, or none where there is no picture).
      expect(m.emissiveIntensity).toBe(0);
      expect(m.emissiveMap).toBe(m.map);
    }

    // Price text bump (~21% larger than Pass 4's 0.026)
    expect(GRID_PRICE_FONT_RATIO).toBeGreaterThanOrEqual(0.026 * 1.15);

    // Open-on-felt pose stays centered clear of both resting hand wrists (x = +/-0.14) and above feltY
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const halfWidth = (CARD_WIDTH_M * OPEN_CARD_FELT_POSE.scale) / 2;
    expect(OPEN_CARD_FELT_POSE.p[0] - halfWidth).toBeGreaterThan(leftRest.p[0]);
    expect(OPEN_CARD_FELT_POSE.p[0] + halfWidth).toBeLessThan(rightRest.p[0]);
    const bottomEdgeY =
      OPEN_CARD_FELT_POSE.p[1] - ((CARD_HEIGHT_M * OPEN_CARD_FELT_POSE.scale) / 2) * Math.sin(OPEN_CARD_FELT_POSE.rot[0]);
    expect(bottomEdgeY).toBeGreaterThan(TABLE.feltY);

    drawer.dispose();
  });

  it("updates canvas on category switch, affordable vs short-funds detail view, and switches card pose open vs closed/held", () => {
    const stage = makeStage("film");
    // Add stand-in house_card mesh to verify lit card hides it while visible
    const standIn = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.001, 0.125), new THREE.MeshBasicMaterial());
    standIn.name = "every house_card";
    stage.root.add(standIn);

    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });

    const world = makeWorldWithHouseCard(null);
    const frame = makeFrame();

    // 1. Open grid view ("Buy it again") -> uses OPEN_CARD_FELT_POSE & hides stand-in
    const gridBuyAgain: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };
    drawer.draw(world, frame, gridBuyAgain, 200);
    expect(drawer.cardMesh.visible).toBe(true);
    expect(standIn.visible).toBe(false);
    expect(drawer.cardMesh.position.x).toBeCloseTo(OPEN_CARD_FELT_POSE.p[0], 5);
    expect(drawer.cardMesh.position.y).toBeCloseTo(OPEN_CARD_FELT_POSE.p[1], 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(OPEN_CARD_FELT_POSE.p[2], 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(OPEN_CARD_FELT_POSE.scale, 5);
    expect(recorded.texts).toContain("Buy it again");
    expect(recorded.texts).toContain("$20");

    // 2. Category switch ("Fun and games") -> updates key & renders new category prices
    recorded.texts.length = 0;
    const gridFun: HouseCardState = { ...gridBuyAgain, category: "Fun and games" };
    drawer.draw(world, frame, gridFun, 200);
    expect(drawer.lastRenderKey()).toContain("Fun and games");
    expect(recorded.texts).toContain("$50");

    // 3. Detail view — affordable BUY (Hair tonic, $30 <= $200)
    recorded.texts.length = 0;
    recorded.fillStyles.length = 0;
    const detailAff: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Bad ideas",
      view: "detail",
      selectedItemId: "tonic",
    };
    drawer.draw(world, frame, detailAff, 200);
    expect(recorded.texts).toContain("Hair tonic");
    expect(recorded.texts).toContain("BUY");
    expect(recorded.texts).toContain("BACK");
    expect(recorded.fillStyles).toContain("#841715"); // active crimson BUY fill

    // 4. Detail view — short-funds struck BUY (Boombox, $50 > $20)
    recorded.texts.length = 0;
    recorded.fillStyles.length = 0;
    const detailShort: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Fun and games",
      view: "detail",
      selectedItemId: "boombox",
    };
    drawer.draw(world, frame, detailShort, 20);
    expect(recorded.texts).toContain("Boombox with Donnie's tape");
    expect(recorded.texts).toContain("BUY");
    expect(recorded.fillStyles).toContain("#a59070"); // muted struck BUY fill
    expect(recorded.fillStyles).not.toContain("#841715"); // no active crimson BUY fill

    // 5. Closed card on felt follows hc.p directly at scale 1
    const closedState: HouseCardState = { ...gridBuyAgain, open: false };
    drawer.draw(world, frame, closedState, 200);
    expect(drawer.cardMesh.position.x).toBeCloseTo(0.055, 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(0.29, 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(1, 5);

    // 6. Held card in hand switches to the eye-tilted reading pose clear of palm and rail
    world.things.list[0].heldBy = "right";
    drawer.draw(world, frame, gridBuyAgain, 200);
    const eyePos: readonly [number, number, number] = [0, config.seat.eyeHeightM, SEATS.You.at[1]];
    const expectedHeld = computeHeldCardPose("right", world.hands.right.wrist.p, eyePos);
    expect(drawer.cardMesh.position.x).toBeCloseTo(expectedHeld.p[0], 5);
    expect(drawer.cardMesh.position.y).toBeCloseTo(expectedHeld.p[1], 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(expectedHeld.p[2], 5);
    expect(drawer.cardMesh.rotation.x).toBeCloseTo(HELD_CARD_PITCH_RAD, 5);
    expect(drawer.cardMesh.scale.x).toBeCloseTo(HELD_CARD_SCALE, 5);

    drawer.dispose();
    expect(standIn.visible).toBe(true);
  });

  it("renders all 5 Fun and games tiles and all 7 Bad ideas tiles (including Hair tonic) in 4x2 grid", () => {
    const stage = makeStage("film");
    let recorded!: RecordedCanvas;
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => {
        recorded = makeMockCanvas(w, h);
        return recorded.canvas;
      },
    });
    const world = makeWorldWithHouseCard(null);
    const frame = makeFrame();

    // Fun and games: 5 items ($30->$20, $10, $10, $30->$40, $40->$50)
    drawer.draw(
      world,
      frame,
      {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "grid",
        selectedItemId: null,
      },
      200,
    );
    expect(recorded.texts).toContain("Fun and games");
    expect(recorded.texts.filter((t) => t === "$10").length).toBeGreaterThanOrEqual(2);
    expect(recorded.texts).toContain("$20");
    expect(recorded.texts).toContain("$40");
    expect(recorded.texts).toContain("$50");

    // Bad ideas: 7 items — must include the 7th item (Hair tonic: $20 struck -> $30)
    recorded.texts.length = 0;
    drawer.draw(
      world,
      frame,
      {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "grid",
        selectedItemId: null,
      },
      200,
    );
    expect(recorded.texts).toContain("Bad ideas");
    // 7 tiles produce 7 current prices plus 3 struck prices = 10 "$" labels
    const dollarLabels = recorded.texts.filter((t) => t.startsWith("$"));
    expect(dollarLabels).toHaveLength(10);
    expect(dollarLabels.filter((t) => t === "$30")).toHaveLength(3); // bottle_rocket, clippers, tonic
    expect(dollarLabels.filter((t) => t === "$40")).toHaveLength(1); // extinguisher

    drawer.dispose();
  });

  it("keeps held-in-hand left and right poses tilted toward the player eye and clear of fingers and table rim", () => {
    const eyePos: readonly [number, number, number] = [0, config.seat.eyeHeightM, SEATS.You.at[1]];
    const leftRest = restPose("left", config);
    const rightRest = restPose("right", config);
    const leftPose = computeHeldCardPose("left", leftRest.p, eyePos);
    const rightPose = computeHeldCardPose("right", rightRest.p, eyePos);

    for (const [side, pose, wrist] of [
      ["left", leftPose, leftRest],
      ["right", rightPose, rightRest],
    ] as const) {
      // Lifted above wrist and above table rail so fingers/rim cannot clip bottom edge
      const bottomEdgeY = pose.p[1] - ((CARD_HEIGHT_M * pose.scale) / 2) * Math.sin(pose.rot[0]);
      expect(bottomEdgeY).toBeGreaterThan(TABLE.feltY + TABLE.railRise + 0.05);
      expect(pose.p[1]).toBeGreaterThan(wrist.p[1] + 0.05);

      // Shifted inward from wrist and forward inside the felt radius
      if (side === "right") {
        expect(pose.p[0]).toBeLessThan(wrist.p[0]);
        expect(pose.rot[1]).toBeLessThan(0); // gentle inward yaw toward eye
      } else {
        expect(pose.p[0]).toBeGreaterThan(wrist.p[0]);
        expect(pose.rot[1]).toBeGreaterThan(0);
      }
      expect(Math.hypot(pose.p[0], pose.p[2])).toBeLessThan(TABLE.feltRadius - 0.08);
      expect(pose.rot[0]).toBeCloseTo(HELD_CARD_PITCH_RAD, 5);
      expect(pose.scale).toBeCloseTo(HELD_CARD_SCALE, 5);

      // Exact 3D OBB-to-hand clearance against all 25 rendered joints, palm slab, and left watch (>8 mm)
      const pos = new THREE.Vector3(...pose.p);
      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(pose.rot[0], pose.rot[1], pose.rot[2], "XYZ"),
      );
      const invQuat = quat.clone().invert();
      const hx = (CARD_WIDTH_M * pose.scale) / 2;
      const hy = (CARD_THICKNESS_M * pose.scale) / 2;
      const hz = (CARD_HEIGHT_M * pose.scale) / 2;

      const j = jointsOf(side, { p: wrist.p, q: wrist.q }, wrist.pinch, wrist.curl);
      let minClear = Infinity;
      let thumbDist = Infinity;
      for (let i = 0; i < JOINT_NAMES.length; i++) {
        const pt = new THREE.Vector3(j[i * 7], j[i * 7 + 1], j[i * 7 + 2]);
        if (JOINT_NAMES[i] === "thumb-tip") thumbDist = pos.distanceTo(pt);
        const local = pt.clone().sub(pos).applyQuaternion(invQuat);
        const clamped = new THREE.Vector3(
          Math.max(-hx, Math.min(hx, local.x)),
          Math.max(-hy, Math.min(hy, local.y)),
          Math.max(-hz, Math.min(hz, local.z)),
        );
        minClear = Math.min(minClear, local.distanceTo(clamped) - DRAWN.jointRadiusM);
      }
      const pq = new THREE.Quaternion(...wrist.q);
      const pCenter = new THREE.Vector3(...DRAWN.palmAtM)
        .applyQuaternion(pq)
        .add(new THREE.Vector3(...wrist.p));
      for (const sx of [-0.5, 0, 0.5]) {
        for (const sy of [-0.5, 0.5]) {
          for (const sz of [-0.5, 0, 0.5]) {
            const v = new THREE.Vector3(
              sx * DRAWN.palmM[0],
              sy * DRAWN.palmM[1],
              sz * DRAWN.palmM[2],
            )
              .applyQuaternion(pq)
              .add(pCenter);
            const local = v.sub(pos).applyQuaternion(invQuat);
            const clamped = new THREE.Vector3(
              Math.max(-hx, Math.min(hx, local.x)),
              Math.max(-hy, Math.min(hy, local.y)),
              Math.max(-hz, Math.min(hz, local.z)),
            );
            minClear = Math.min(minClear, local.distanceTo(clamped));
          }
        }
      }
      expect(minClear, `${side} hand clips held card`).toBeGreaterThan(0.008);
      // Tighter Pass 7 proximity: card center stays within 10 cm of thumb tip (down from 12.5 cm in Pass 6)
      expect(thumbDist).toBeLessThan(0.105);
    }

    // Exercise live left-hand draw path
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });
    const world = makeWorldWithHouseCard("left");
    drawer.draw(
      world,
      makeFrame(),
      {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "grid",
        selectedItemId: null,
      },
      200,
    );
    const expectedLeft = computeHeldCardPose("left", world.hands.left.wrist.p, eyePos);
    expect(drawer.cardMesh.position.x).toBeCloseTo(expectedLeft.p[0], 5);
    expect(drawer.cardMesh.position.y).toBeCloseTo(expectedLeft.p[1], 5);
    expect(drawer.cardMesh.position.z).toBeCloseTo(expectedLeft.p[2], 5);
    drawer.dispose();
  });

  it("every one of the eighteen models has its foot at its own origin, so a model set on a top neither floats nor sinks", () => {
    // Where a bought thing lands is the table's to choose (the lead's ruling B357); what is the shop's is that
    // each model's lowest point is at y = 0 of the model, which is what puts its foot on the foot of its thing's box.
    for (const id of SHOWCASE_PROP_IDS) {
      const prop = buildShopPropMesh(id);
      const box = new THREE.Box3().setFromObject(prop);
      expect(Math.abs(box.min.y)).toBeLessThanOrEqual(0.002);
      disposeObject3D(prop);
    }
  });

  it("spawns active 3D shop props from world.shop.bought and cleans up all resources on dispose()", () => {
    const stage = makeStage("rough");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h).canvas,
    });

    const world = makeWorldWithHouseCard(null);
    const frame = makeFrame();
    const state: HouseCardState = {
      open: true,
      pickedUpTonight: true,
      category: "Buy it again",
      view: "grid",
      selectedItemId: null,
    };

    // Initially no bought props
    drawer.draw(world, frame, state, 200);
    expect(drawer.activePropsGroup.children).toHaveLength(0);

    // Buying tonic + boombox spawns 2 distinct 3D prop groups at distinct felt positions
    world.shop.bought.push({ uid: "bought.1", item: "tonic", tick: 10 }, { uid: "bought.2", item: "boombox", tick: 42 });
    drawer.draw(world, frame, state, 120);
    expect(drawer.activePropsGroup.children).toHaveLength(2);
    expect(drawer.activePropsGroup.children[0].name).toBe("shop.prop.tonic");
    expect(drawer.activePropsGroup.children[1].name).toBe("shop.prop.boombox");
    expect(drawer.activePropsGroup.children[0].position.x).not.toBeCloseTo(
      drawer.activePropsGroup.children[1].position.x,
      3,
    );

    // Spy on geometry & material disposal before clearing/disposing
    const cardGeoDispose = vi.spyOn(drawer.cardMesh.geometry, "dispose");
    const faceMat = drawer.cardMesh.material as THREE.MeshStandardMaterial;
    const texDispose = vi.spyOn(faceMat.map!, "dispose");

    // Clearing bought list (new night) removes spawned props
    world.shop.bought.length = 0;
    drawer.draw(world, frame, state, 200);
    expect(drawer.activePropsGroup.children).toHaveLength(0);

    // Re-spawn one prop and verify full drawer.dispose()
    world.shop.bought.push({ uid: "bought.1", item: "camera", tick: 100 });
    drawer.draw(world, frame, state, 160);
    expect(drawer.activePropsGroup.children).toHaveLength(1);

    drawer.dispose();
    expect(cardGeoDispose).toHaveBeenCalledTimes(1);
    expect(texDispose).toHaveBeenCalled();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();

    // Idempotent second dispose + post-dispose draw is a safe no-op
    expect(() => drawer.dispose()).not.toThrow();
    expect(() => drawer.draw(world, frame, state, 200)).not.toThrow();
  });
});
