import * as THREE from "three";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { emptyWorld, type Ctx, type FrameInfo, type Inputs, type Stage, type World } from "../src/core/world";
import { BOUGHT } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import {
  createShopEngine,
  REACH_UNDER_SECONDS,
  secondsToTicks,
  SHOP_ITEMS,
  shopSystem,
  SLIDE_ACROSS_SECONDS,
} from "../src/shop";
import { buildShopScene as buildShopSceneAlone } from "../src/shop/draw3d";
import { buildShopPropMesh, disposeObject3D } from "../src/shop/props3d";
import { drawnCountOf, picturesOf, PICTURES_WITH_ALL_BOUGHT, picturesWithAllBought, tableStandIn, withTable } from "./shop.things-helper";

// Every scene of this file is given the things of world.shop.bought before each draw, as the table's system
// gives them in the game (tests/shop.things-helper.ts; the lead's ruling B357: the shop places nothing itself).
// Of the eighteen things bought, the shop draws a model for eleven; the other seven are second copies of the
// table's own things and are the table's to draw.
const buildShopScene = (...args: Parameters<typeof buildShopSceneAlone>) => withTable(buildShopSceneAlone(...args));
const DRAWN_OF_18 = drawnCountOf(SHOP_ITEMS.map((item) => ({ item: item.id })));

const makeMockCanvas = (width = 256, height = 160): HTMLCanvasElement => {
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
    globalAlpha: 1,
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    rotate: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    fillText: vi.fn(),
    strokeText: vi.fn(),
    measureText: vi.fn((text: string) => ({ width: text.length * 14 })),
  };

  return {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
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

const emptyInputs = (presses: string[] = []): Inputs =>
  ({
    presses,
  }) as unknown as Inputs;

interface ResourceSnapshot {
  geometries: Set<THREE.BufferGeometry>;
  materials: Set<THREE.Material>;
  textures: Set<THREE.Texture>;
}

const collectResources = (root: THREE.Object3D): ResourceSnapshot => {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const r = obj as THREE.Object3D & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (r.geometry) geometries.add(r.geometry);
    if (!r.material) return;
    const mats = Array.isArray(r.material) ? r.material : [r.material];
    for (const m of mats) {
      if (!m) continue;
      materials.add(m);
      for (const value of Object.values(m)) {
        if (value && typeof value === "object" && (value as THREE.Texture).isTexture) {
          textures.add(value as THREE.Texture);
        }
      }
    }
  });

  return { geometries, materials, textures };
};

interface DisposeTracker {
  geoCounts: Map<THREE.BufferGeometry, number>;
  matCounts: Map<THREE.Material, number>;
  texCounts: Map<THREE.Texture, number>;
  restore(): void;
}

const trackDisposals = (): DisposeTracker => {
  const geoCounts = new Map<THREE.BufferGeometry, number>();
  const matCounts = new Map<THREE.Material, number>();
  const texCounts = new Map<THREE.Texture, number>();

  const origGeo = THREE.BufferGeometry.prototype.dispose;
  const origMat = THREE.Material.prototype.dispose;
  const origTex = THREE.Texture.prototype.dispose;

  const geoSpy = vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (
    this: THREE.BufferGeometry,
  ) {
    geoCounts.set(this, (geoCounts.get(this) ?? 0) + 1);
    return origGeo.call(this);
  });
  const matSpy = vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (
    this: THREE.Material,
  ) {
    matCounts.set(this, (matCounts.get(this) ?? 0) + 1);
    return origMat.call(this);
  });
  const texSpy = vi.spyOn(THREE.Texture.prototype, "dispose").mockImplementation(function (
    this: THREE.Texture,
  ) {
    texCounts.set(this, (texCounts.get(this) ?? 0) + 1);
    return origTex.call(this);
  });

  return {
    geoCounts,
    matCounts,
    texCounts,
    restore() {
      geoSpy.mockRestore();
      matSpy.mockRestore();
      texSpy.mockRestore();
    },
  };
};

const assertAllDisposedOnce = (
  snap: ResourceSnapshot,
  tracker: DisposeTracker,
  label: string,
): void => {
  for (const g of snap.geometries) {
    expect(tracker.geoCounts.get(g) ?? 0, `${label}: BufferGeometry dispose count`).toBe(1);
  }
  for (const m of snap.materials) {
    expect(tracker.matCounts.get(m) ?? 0, `${label}: Material dispose count`).toBe(1);
  }
  for (const t of snap.textures) {
    expect(tracker.texCounts.get(t) ?? 0, `${label}: Texture dispose count`).toBe(1);
  }
};

const makeWorldWithHouseCard = (): World => {
  const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
  world.things.list.push({
    id: "house_card.0",
    kind: "house_card",
    where: "table",
    heldBy: null,
    p: [0.055, TABLE.feltY, 0.29],
    q: [0, 0, 0, 1],
    v: [0, 0, 0],
    w: [0, 0, 0],
    asleep: true,
    owner: "You",
    data: {},
  });
  return world;
};

describe("Shop Pass 15: GPU resource disposal audit", () => {
  const originalDocument = globalThis.document;
  let tracker: DisposeTracker;

  beforeEach(() => {
    // Provide a lightweight mock document so all 5 textured props (tonic, extinguisher,
    // whiskey_bottle, beer, dice) and the house card construct real THREE.CanvasTextures.
    (globalThis as unknown as { document: unknown }).document = {
      createElement: (tag: string) => (tag === "canvas" ? makeMockCanvas() : {}),
    };
    tracker = trackDisposals();
  });

  afterEach(() => {
    tracker.restore();
    (globalThis as unknown as { document: unknown }).document = originalDocument;
  });

  it("releases 100% of BufferGeometries, Materials, and CanvasTextures/DataTextures for all 18 3D props", () => {
    const texturedPropIds = new Set(["tonic", "extinguisher", "whiskey_bottle", "beer", "dice"]);

    for (const item of SHOP_ITEMS) {
      const prop = buildShopPropMesh(item.id);
      expect(prop.name).toBe(`shop.prop.${item.id}`);

      const snap = collectResources(prop);
      expect(snap.geometries.size, `${item.id} geometries`).toBeGreaterThan(0);
      expect(snap.materials.size, `${item.id} materials`).toBeGreaterThan(0);
      if (texturedPropIds.has(item.id)) {
        expect(snap.textures.size, `${item.id} CanvasTexture`).toBeGreaterThan(0);
      }

      disposeObject3D(prop);
      assertAllDisposedOnce(snap, tracker, item.id);
    }

    // Also verify DataTexture + non-map texture slots (e.g. normalMap/roughnessMap) are disposed.
    const dataTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    const roughTex = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    const mat = new THREE.MeshStandardMaterial({ normalMap: dataTex, roughnessMap: roughTex });
    const geo = new THREE.BoxGeometry(0.01, 0.01, 0.01);
    const mesh = new THREE.Mesh(geo, mat);
    const snap = collectResources(mesh);
    expect(snap.textures.size).toBe(2);
    disposeObject3D(mesh);
    assertAllDisposedOnce(snap, tracker, "DataTexture slots");
  });

  it("idempotently disposes 100% of house card and active prop GPU resources on teardown", () => {
    const stage = makeStage("film");
    const standIn = new THREE.Group();
    standIn.name = "every house_card";
    stage.root.add(standIn);

    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h),
    });
    const engine = createShopEngine({ config });
    const world = makeWorldWithHouseCard();
    world.shop.bought = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 10 + i }));

    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);
    expect(standIn.visible).toBe(false);

    const snap = collectResources(drawer.group);
    // House card has 1 BoxGeometry, 2 Materials (edge + face), 1 CanvasTexture;
    // plus the geometries and materials of every model the shop draws, and its pictures by name: the card's face,
    // the flare's two, and the labels of the tonic and the extinguisher. (It was "at least 6" while the shop also
    // drew the whiskey bottle, the beer and the dice with their labels; those are the table's models now.)
    expect(snap.geometries.size).toBeGreaterThanOrEqual(19);
    expect(snap.materials.size).toBeGreaterThanOrEqual(20);
    expect(picturesOf(drawer.group)).toEqual(PICTURES_WITH_ALL_BOUGHT);
    expect(snap.textures.size).toBe(PICTURES_WITH_ALL_BOUGHT.length);

    drawer.dispose();
    assertAllDisposedOnce(snap, tracker, "teardown");
    expect(stage.root.children).not.toContain(drawer.group);
    expect(drawer.group.children.length).toBe(0);
    expect(standIn.visible).toBe(true);

    // Second and third dispose() calls + post-dispose draw() must be strictly idempotent no-ops.
    drawer.dispose();
    drawer.dispose();
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    assertAllDisposedOnce(snap, tracker, "idempotent teardown");
    expect(drawer.activePropsGroup.children.length).toBe(0);
  });

  // THE PRINTS' 1 PX BLANK IS THE SCENE'S OWN, LET GO ONCE (the lead's B10194, Dec 17, 2026: "check the owned blank
  // field is disposed exactly once, including restart or canvas repaints, before changing the list"). The kept
  // prints' fields are one instanced shape since B9631 (src/shop/printpicture3d.ts): its material's `map`, and every
  // place of its run of samplers with no whole picture, is one 1 px picture, `shop.print.field.blank`. This row is of
  // that one picture alone, by name: one a build; the same one after repaints of the house card and after things
  // come and go; let go by the scene's own teardown, once, not again by a second teardown or a draw after it; and
  // one each, each let go once, across rebuilds of the tier and the system's own end.
  // SEEN RED Dec 17, 2026 on Q0 bd89d6ab with `blank.dispose()` taken out of printpicture3d.ts for the run:
  // "teardown: the blank's dispose count: expected 0 to be 1"; the source put back and compared after.
  it("the prints' 1 px blank (shop.print.field.blank): one a build, the same through repaints and things coming and going, let go exactly once at teardown and at each rebuild (B10194)", async () => {
    const blanksOf = (root: THREE.Object3D): THREE.Texture[] => [...collectResources(root).textures].filter((t) => t.name === "shop.print.field.blank");
    const let_go = (t: THREE.Texture): number => tracker.texCounts.get(t) ?? 0;
    const all = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 10 + i }));

    // One scene: draws, repaints of the card, things going and coming, the teardown.
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), { createCanvas: (w, h) => makeMockCanvas(w, h) });
    const engine = createShopEngine({ config });
    const world = makeWorldWithHouseCard();
    world.shop.bought = [...all];
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    const first = blanksOf(drawer.group);
    expect(first.length, "blanks in the scene after its first draw").toBe(1);
    const blank = first[0]!;
    const paintsBefore = drawer.canvasRedrawCount;
    for (const dollars of [engine.availableDollars + 10, engine.availableDollars + 20, engine.availableDollars]) drawer.draw(world, makeFrame(), engine.menu, dollars);
    world.shop.bought = all.slice(0, 9);
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    world.shop.bought = [];
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(blanksOf(drawer.group), "the blank with nothing bought: the same one").toEqual([blank]);
    world.shop.bought = [...all];
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    // The repaints were real ones, or this says nothing of them.
    expect(drawer.canvasRedrawCount - paintsBefore, "repaints of the house card in these draws").toBeGreaterThanOrEqual(3);
    expect(blanksOf(drawer.group), "the blank after the repaints and the things' going and coming: the same one").toEqual([blank]);
    expect(let_go(blank), "the blank's dispose count before the teardown").toBe(0);
    drawer.dispose();
    expect(let_go(blank), "teardown: the blank's dispose count").toBe(1);
    drawer.dispose();
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(let_go(blank), "a second teardown and a draw after it: the blank's dispose count").toBe(1);
    expect(blanksOf(drawer.group), "blanks in the scene after its teardown").toEqual([]);

    // A restart: the system builds again, tier after tier, and ends.
    const sys = shopSystem({ config });
    const ctx = makeCtx();
    const again = makeWorldWithHouseCard();
    sys.init(again, ctx);
    again.shop.bought = [...all];
    const tiers: Stage["tier"][] = ["rough", "film", "rough", "film"];
    const stage2 = makeStage("rough");
    const seen: THREE.Texture[] = [];
    for (let i = 0; i < tiers.length; i++) {
      (stage2 as { tier: Stage["tier"] }).tier = tiers[i];
      await sys.build!(stage2, ctx);
      tableStandIn(again);
      sys.draw!(again, makeFrame());
      sys.draw!(again, makeFrame());
      const now = blanksOf(stage2.root.children.filter((c) => c.name === "shop.scene")[0]!);
      expect(now.length, `blanks in build ${i} (${tiers[i]})`).toBe(1);
      expect(seen, `build ${i} (${tiers[i]}): a blank of its own, not an earlier build's`).not.toContain(now[0]);
      seen.forEach((t, k) => expect(let_go(t), `build ${k}'s blank after build ${i}: dispose count`).toBe(1));
      expect(let_go(now[0]!), `build ${i}'s blank while it stands: dispose count`).toBe(0);
      seen.push(now[0]!);
    }
    sys.dispose();
    sys.dispose();
    seen.forEach((t, k) => expect(let_go(t), `build ${k}'s blank after the system's end: dispose count`).toBe(1));
    expect(let_go(blank), "the first scene's blank, at the end: dispose count").toBe(1);
  });

  it("releases 100% of removed prop GPU resources on prop toggle, removal, and re-mount", () => {
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h),
    });
    const engine = createShopEngine({ config });
    const world = makeWorldWithHouseCard();

    // Mount all 18 props.
    const allBought = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 100 + i }));
    world.shop.bought = [...allBought];
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);

    const keptCount = drawnCountOf(allBought.slice(0, 9));
    expect(keptCount).toBeGreaterThan(0);
    expect(keptCount).toBeLessThan(DRAWN_OF_18);
    const keptMeshes = drawer.activePropsGroup.children.slice(0, keptCount);
    const removedMeshes = drawer.activePropsGroup.children.slice(keptCount);
    const keptSnaps = keptMeshes.map((m) => collectResources(m));
    const removedSnaps = removedMeshes.map((m) => collectResources(m));

    // Remove the last 9 props.
    world.shop.bought = allBought.slice(0, 9);
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children.length).toBe(keptCount);

    // Every removed prop's resources must be disposed exactly once; kept props untouched.
    removedSnaps.forEach((s, i) => assertAllDisposedOnce(s, tracker, `removed[${i}]`));
    for (const s of keptSnaps) {
      for (const g of s.geometries) expect(tracker.geoCounts.get(g) ?? 0).toBe(0);
      for (const m of s.materials) expect(tracker.matCounts.get(m) ?? 0).toBe(0);
      for (const t of s.textures) expect(tracker.texCounts.get(t) ?? 0).toBe(0);
    }
    expect(drawer.activePropsGroup.children).toEqual(keptMeshes);

    // Clear all remaining props (e.g. new night).
    world.shop.bought = [];
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children.length).toBe(0);
    keptSnaps.forEach((s, i) => assertAllDisposedOnce(s, tracker, `cleared[${i}]`));

    // Re-mount all 18 props cleanly and then dispose the entire drawer.
    world.shop.bought = [...allBought];
    drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);
    const remountSnap = collectResources(drawer.group);

    drawer.dispose();
    assertAllDisposedOnce(remountSnap, tracker, "remount teardown");
  });

  it("releases 100% of GPU resources across consecutive rough <-> film rebuilds", async () => {
    const sys = shopSystem({ config });
    const ctx = makeCtx();
    const world = makeWorldWithHouseCard();
    sys.init(world, ctx);
    world.shop.bought = SHOP_ITEMS.map((item, i) => ({ uid: `bought.${i + 1}`, item: item.id, tick: 200 + i }));

    const tiers: Stage["tier"][] = ["rough", "film", "rough", "film"];
    const stage = makeStage("rough");
    let prevSnap: ResourceSnapshot | null = null;

    for (let i = 0; i < tiers.length; i++) {
      (stage as { tier: Stage["tier"] }).tier = tiers[i];
      await sys.build!(stage, ctx);

      // Previous build's GPU resources must be 100% disposed before the new tier draws.
      if (prevSnap) {
        assertAllDisposedOnce(prevSnap, tracker, `rebuild before ${tiers[i]}#${i}`);
      }

      // Only one shop.scene group may exist on stage.root at any time.
      const shopGroups = stage.root.children.filter((c) => c.name === "shop.scene");
      expect(shopGroups.length).toBe(1);

      tableStandIn(world);
      sys.draw!(world, makeFrame());
      const curGroup = shopGroups[0];
      const activeProps = curGroup.getObjectByName("shop.active.props") as THREE.Group;
      expect(activeProps.children.length).toBe(DRAWN_OF_18);

      prevSnap = collectResources(curGroup);
      // By tier (B605, B656): the rough tier has one picture more, the shop's small picture of roughness and
      // metalness (`shop.rough-table`); the film tier's are the nine. Each is disposed of once on the rebuild.
      // Step B of the one shape (B1562): a second more on the rough tier, the dice's faces as the one shape of
      // the things at rest reads them (`shop.things.still.faces`). A third, the same shape's labels
      // (`shop.things.still.labels`), in the scene since Step B and seen by this count since the material names them.
      expect(picturesOf(curGroup)).toEqual(picturesWithAllBought(tiers[i]));
      expect(prevSnap.textures.size).toBe(picturesWithAllBought(tiers[i]).length);
      expect(picturesWithAllBought("rough").length).toBe(PICTURES_WITH_ALL_BOUGHT.length + 3);
    }

    // Final teardown via shopSystem.dispose() (idempotent).
    sys.dispose();
    sys.dispose();
    expect(prevSnap).not.toBeNull();
    assertAllDisposedOnce(prevSnap!, tracker, "final film teardown");
    expect(stage.root.children.filter((c) => c.name === "shop.scene").length).toBe(0);
  });
});

describe("Shop Pass 15: 18-item purchase-to-felt-to-persist round-trip", () => {
  const originalDocument = globalThis.document;
  let tracker: DisposeTracker;

  beforeEach(() => {
    (globalThis as unknown as { document: unknown }).document = {
      createElement: (tag: string) => (tag === "canvas" ? makeMockCanvas() : {}),
    };
    tracker = trackDisposals();
  });

  afterEach(() => {
    tracker.restore();
    (globalThis as unknown as { document: unknown }).document = originalDocument;
  });

  it("rejects short, pot-only, non-detail, and duplicate same-tick purchases cleanly", () => {
    // 1) Short bankroll + pot-only money: potDollars must NEVER be spendable.
    const shortEngine = createShopEngine({
      config,
      wallet: { looseStacks: 0, rolls: 0, potDollars: 250 },
    });
    const notDetail = shortEngine.tapBuy();
    expect(notDetail.menu.blockedReason).toBe("not_in_detail_view");
    expect(notDetail.order).toBeNull();

    shortEngine.tapTile("lighter");
    const shortBuy = shortEngine.tapBuy();
    expect(shortBuy.menu.blockedReason).toBe("insufficient_funds");
    expect(shortBuy.payment).toBeNull();
    expect(shortBuy.order).toBeNull();
    expect(shortEngine.wallet.potDollars).toBe(250);
    expect(shortEngine.raisedEvents.some((e) => e.event === "buy.short")).toBe(true);

    // 2) Duplicate buy press when bankroll covers only 1 unit: second tap is rejected immediately.
    const oneItemEngine = createShopEngine({
      config,
      wallet: { looseStacks: 1, rolls: 0, potDollars: 100 }, // $10 non-pot
    });
    const first = oneItemEngine.buyDirect("lighter"); // $10
    expect(first.order).not.toBeNull();
    expect(oneItemEngine.availableDollars).toBe(0);

    const second = oneItemEngine.tapBuy();
    expect(second.menu.blockedReason).toBe("insufficient_funds");
    expect(second.order).toBeNull();
    expect(oneItemEngine.buying.queue.length).toBe(1);

    // 3) Duplicate shop.buy:<id> press in the same tick via shopSystem.step is deduplicated.
    const sys = shopSystem({ config });
    const world = makeWorldWithHouseCard();
    sys.init(world, makeCtx());
    world.hands.presses = ["shop.buy:lighter"];
    sys.step(world, emptyInputs(["shop.buy:lighter", "shop.buy:lighter"]), 1, makeCtx());
    expect(sys.engine().buying.queue.length).toBe(1);
    sys.dispose();
  });

  it("buys all 18 items, decrements bankroll accurately, draws a model for each thing that is the shop's to draw where the table put it, and survives serialize/deserialize without duplicating meshes or moving them", () => {
    const totalPrice = SHOP_ITEMS.reduce((sum, item) => sum + item.price, 0);
    expect(totalPrice).toBe(390);

    // Start with $400 non-pot (15 loose stacks + 5 rolls) and $120 potDollars (untouchable).
    const initialNonPot = 400;
    const initialPot = 120;
    const engine = createShopEngine({
      config,
      wallet: { looseStacks: 15, rolls: 5, potDollars: initialPot },
    });
    expect(engine.availableDollars).toBe(initialNonPot);

    const world = makeWorldWithHouseCard();
    const stage = makeStage("film");
    const drawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h),
    });

    const serveTicks =
      secondsToTicks(REACH_UNDER_SECONDS, config) +
      secondsToTicks(SLIDE_ACROSS_SECONDS, config) +
      2;

    let expectedBankroll = initialNonPot;

    SHOP_ITEMS.forEach((item, idx) => {
      engine.tapCategory(item.category);
      engine.tapTile(item.id);
      const outcome = engine.tapBuy();
      expect(outcome.order, `order for ${item.id}`).not.toBeNull();
      expect(outcome.payment?.ok, `payment for ${item.id}`).toBe(true);

      expectedBankroll -= item.price;
      // Available dollars reflects unpaid order immediately, with zero double-deduction after payment.
      expect(engine.availableDollars, `availableDollars queued for ${item.id}`).toBe(expectedBankroll);

      const { delivered } = engine.advanceTicks(serveTicks);
      expect(delivered.length, `delivered for ${item.id}`).toBe(1);
      expect(delivered[0].itemId).toBe(item.id);
      expect(engine.availableDollars, `availableDollars delivered for ${item.id}`).toBe(expectedBankroll);
      expect(engine.wallet.potDollars).toBe(initialPot);

      engine.syncWorld(world);
      expect(world.shop.bought.length).toBe(idx + 1);
      expect(world.shop.bought[idx].item).toBe(item.id);

      drawer.draw(world, makeFrame(), engine.menu, engine.availableDollars);
      const drawnSoFar = drawnCountOf(world.shop.bought);
      expect(drawer.activePropsGroup.children.length).toBe(drawnSoFar);
      const thing = world.things.list.find((t) => t.id === world.shop.bought[idx].uid);
      expect(thing, `the thing of ${item.id}`).toBeDefined();
      if (drawnCountOf([{ item: item.id }]) === 0) return;

      // The model of this order's first thing: named for it, its foot on the felt where the thing stands, turned as the thing is.
      // B421, point 3: an order of dice is two models and of darts three (one for each thing the table makes), so
      // the model is found by its thing and not as the last of the group; one die and one dart have names of their own.
      const mounted = drawer.activePropsGroup.children.find((c) => c.userData.thing === thing!.id) as THREE.Object3D;
      expect(mounted, `the model of ${item.id}`).toBeDefined();
      expect(drawer.activePropsGroup.children.filter((c) => c.userData.boughtUid === world.shop.bought[idx].uid)).toHaveLength(BOUGHT[item.id].count);
      expect(mounted.name).toBe(item.id === "dice" ? "shop.thing.die" : item.id === "darts" ? "shop.thing.dart" : `shop.prop.${item.id}`);
      expect(mounted.userData.thing).toBe(thing!.id);
      mounted.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(mounted);
      expect(box.min.y).toBeCloseTo(TABLE.feltY, 5);
      expect(mounted.quaternion.toArray().map((n) => +n.toFixed(6))).toEqual(thing!.q.map((n) => +n.toFixed(6)));
    });

    expect(expectedBankroll).toBe(initialNonPot - totalPrice); // $10 remaining
    expect(engine.availableDollars).toBe(10);
    expect(world.shop.bought.length).toBe(18);

    // Snapshot every mounted model and where it is prior to serialize/deserialize.
    const preRefs = [...drawer.activePropsGroup.children];
    const prePoseSnapshot = preRefs.map((m) => ({
      name: m.name,
      x: m.position.x,
      y: m.position.y,
      z: m.position.z,
      yaw: m.rotation.y,
    }));

    // Round-trip World state through JSON.stringify -> JSON.parse.
    const serialized = JSON.stringify(world);
    const restoredWorld = JSON.parse(serialized) as World;
    expect(restoredWorld.shop.bought).toEqual(world.shop.bought);

    // 1) Drawing restored state on the live drawer must NOT duplicate meshes, rebuild, or move them.
    const preDisposeCount = tracker.geoCounts.size + tracker.matCounts.size + tracker.texCounts.size;
    drawer.draw(restoredWorld, makeFrame(), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);
    expect(drawer.activePropsGroup.children).toEqual(preRefs);
    expect(tracker.geoCounts.size + tracker.matCounts.size + tracker.texCounts.size).toBe(preDisposeCount);

    // 2) Rebuilding a fresh drawer from the deserialized World must draw the same models
    //    at the same places with zero duplicates and none moved.
    const firstDrawerSnap = collectResources(drawer.group);
    drawer.dispose();
    assertAllDisposedOnce(firstDrawerSnap, tracker, "pre-reload drawer");

    const reloadedDrawer = buildShopScene(stage, makeCtx(), {
      createCanvas: (w, h) => makeMockCanvas(w, h),
    });
    reloadedDrawer.draw(restoredWorld, makeFrame(), engine.menu, engine.availableDollars);
    expect(reloadedDrawer.activePropsGroup.children.length).toBe(DRAWN_OF_18);

    const postPoseSnapshot = reloadedDrawer.activePropsGroup.children.map((m) => ({
      name: m.name,
      x: m.position.x,
      y: m.position.y,
      z: m.position.z,
      yaw: m.rotation.y,
    }));
    expect(postPoseSnapshot).toEqual(prePoseSnapshot);

    const reloadedSnap = collectResources(reloadedDrawer.group);
    reloadedDrawer.dispose();
    assertAllDisposedOnce(reloadedSnap, tracker, "reloaded drawer");
  });
});
