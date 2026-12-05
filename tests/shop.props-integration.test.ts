import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import {
  emptyWorld,
  noTurn,
  type Ctx,
  type FrameInfo,
  type Inputs,
  type Stage,
  type World,
} from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { system as tableSystem } from "../src/scenes/table/index";
import { PLACES, ROOM, TABLE } from "../src/scenes/table/layout";
import { MEN_NAMES, SHOP_ITEMS, type ShopItemId } from "../src/shop/catalog";
import { isFlareLit, isManFrosted, isManSooty, isManWet } from "../src/shop/comeback";
import { buildShopScene } from "../src/shop/draw3d";
import type { HouseCardState } from "../src/shop/menu";
import {
  ACTIVE_PROP_SLOTS,
  buildShopPropMesh,
  disposeObject3D,
  SHOWCASE_PROP_IDS,
} from "../src/shop/props3d";
import { shopSystem } from "../src/shop/system";
import { buildLights } from "../src/world/lights";

const makeStage = (tier: Stage["tier"]): Stage => {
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
    clock: config.clock,
  }) as unknown as Ctx;

const makeInputs = (tick: number): Inputs => ({
  tick,
  head: { p: [0, 1.22, 0.72], q: noTurn() },
  hands: {
    left: {
      tracked: false,
      wrist: { p: [-0.2, 0.9, 0.5], q: noTurn() },
      pinch: 0,
      curl: [0, 0, 0, 0, 0],
      joints: null,
    },
    right: {
      tracked: false,
      wrist: { p: [0.2, 0.9, 0.5], q: noTurn() },
      pinch: 0,
      curl: [0, 0, 0, 0, 0],
      joints: null,
    },
  },
  presses: [],
});

const makeFrame = (tier: Stage["tier"] = "rough", frame = 0): FrameInfo =>
  ({
    tick: frame,
    shutter: 0,
    next: null,
    frame,
    seed: config.seed,
    tier,
    diagnostic: "none",
    captions: false,
  }) as unknown as FrameInfo;

const makeMockCanvas = (width: number, height: number): HTMLCanvasElement => {
  const ctx2d = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineJoin: "round",
    lineCap: "round",
    font: "",
    textAlign: "left",
    textBaseline: "middle",
    globalAlpha: 1,
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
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
    measureText: vi.fn((text: string) => ({ width: text.length * 12 })),
  };
  return {
    width,
    height,
    getContext: (kind: string) => (kind === "2d" ? ctx2d : null),
  } as unknown as HTMLCanvasElement;
};

const aabbCornersXZ = (box: THREE.Box3): readonly [number, number][] => [
  [box.min.x, box.min.z],
  [box.max.x, box.min.z],
  [box.min.x, box.max.z],
  [box.max.x, box.max.z],
];

const CORE_TABLE_PROP_IDS = new Set([
  "ashtray",
  "lighter",
  "cards.You",
  "glass.You",
  "money.You",
]);

/**
 * Builds 3D AABBs for the five core player-side table props (`ashtray`, `lighter`, `cards.You`,
 * `glass.You`, `money.You`) from the real initialized `tableSystem` (`world.things.list`) plus
 * `PLACES` layout slots (since `cards.You` are dealt into their layout row during a hand).
 */
const buildCoreTablePropBoxes = (world: Readonly<World>): Array<{ name: string; box: THREE.Box3 }> => {
  const boxes: Array<{ name: string; box: THREE.Box3 }> = [];

  // 1. Live things initialized by tableSystem.init()
  const coreThingPredicates: ReadonlyArray<{
    label: string;
    match: (t: World["things"]["list"][number]) => boolean;
  }> = [
    { label: "ashtray", match: (t) => t.kind === "ashtray" },
    { label: "lighter", match: (t) => t.kind === "lighter" },
    { label: "glass.You", match: (t) => t.kind === "glass" && t.owner === "You" },
    {
      label: "money.You",
      match: (t) => (t.kind === "stack" || t.kind === "roll") && t.owner === "You",
    },
  ];
  for (const { label, match } of coreThingPredicates) {
    const matched = world.things.list.filter((t) => t.where === "table" && match(t));
    expect(matched.length, `tableSystem should initialize ${label}`).toBeGreaterThan(0);
    for (const t of matched) {
      const k = KINDS[t.kind];
      const geo = new THREE.BoxGeometry(k.size[0], k.size[1], k.size[2]);
      const mesh = new THREE.Mesh(geo);
      mesh.position.set(t.p[0], t.p[1], t.p[2]);
      mesh.quaternion.set(t.q[0], t.q[1], t.q[2], t.q[3]);
      mesh.updateMatrixWorld(true);
      boxes.push({ name: `${label}:${t.id}`, box: new THREE.Box3().setFromObject(mesh) });
      geo.dispose();
    }
  }

  // 2. Layout-measured core slots (including cards.You row when dealt)
  for (const place of PLACES) {
    if (!CORE_TABLE_PROP_IDS.has(place.id)) continue;
    for (let i = 0; i < place.parts.length; i++) {
      const part = place.parts[i];
      const k = KINDS[part.kind];
      const geo = new THREE.BoxGeometry(k.size[0], k.size[1], k.size[2]);
      const mesh = new THREE.Mesh(geo);
      mesh.position.set(part.at[0], TABLE.feltY + k.size[1] / 2, part.at[1]);
      mesh.rotation.y = part.yaw;
      mesh.updateMatrixWorld(true);
      boxes.push({ name: `layout:${place.id}[${i}]`, box: new THREE.Box3().setFromObject(mesh) });
      geo.dispose();
    }
  }

  return boxes;
};

const defaultOpenCardState = (): HouseCardState => ({
  open: true,
  pickedUpTonight: true,
  category: "Buy it again",
  view: "grid",
  selectedItemId: null,
  hoveredItemId: null,
});

describe("Shop Pass 20 — End-to-end 18-prop table clearance, active-effect wiring & film/rough parity", () => {
  it("mounts all 18 catalog props alongside real tableSystem with zero sinking, <=1mm float, inside feltRadius/room bounds, and zero core-prop or pairwise collisions across film and rough tiers", () => {
    const ctx = makeCtx();
    const tiers: readonly Stage["tier"][] = ["film", "rough"];
    const orderings: ReadonlyArray<{ label: string; ids: readonly ShopItemId[] }> = [
      { label: "SHOP_ITEMS", ids: SHOP_ITEMS.map((item) => item.id) },
      { label: "SHOWCASE_PROP_IDS", ids: SHOWCASE_PROP_IDS },
    ];

    for (const tier of tiers) {
      for (const { label, ids } of orderings) {
        const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
        tableSystem.init(world, ctx);
        const coreBoxes = buildCoreTablePropBoxes(world);

        world.shop.bought = ids.map((item, idx) => ({ uid: `bought.${idx + 1}`, item, tick: 100 + idx }));

        const stage = makeStage(tier);
        const drawer = buildShopScene(stage, ctx, { createCanvas: makeMockCanvas });
        drawer.draw(world, makeFrame(tier, 1), defaultOpenCardState(), 500);
        drawer.activePropsGroup.updateMatrixWorld(true);

        expect(drawer.activePropsGroup.children, `${tier}/${label} mounted count`).toHaveLength(18);

        const mounted: Array<{ id: ShopItemId; slot: number; box: THREE.Box3 }> = [];
        for (let i = 0; i < 18; i++) {
          const propObj = drawer.activePropsGroup.children[i];
          const box = new THREE.Box3().setFromObject(propObj);
          const id = ids[i];
          mounted.push({ id, slot: i, box });

          // Zero felt-sinking and zero floating > 1 mm
          expect(
            box.min.y,
            `${tier}/${label} slot ${i} (${id}) sinks below felt: minY=${box.min.y.toFixed(6)}`,
          ).toBeGreaterThanOrEqual(TABLE.feltY - 1e-5);
          expect(
            box.min.y,
            `${tier}/${label} slot ${i} (${id}) floats > 1 mm above felt: minY=${box.min.y.toFixed(6)}`,
          ).toBeLessThanOrEqual(TABLE.feltY + 0.001);
          expect(
            box.max.y,
            `${tier}/${label} slot ${i} (${id}) positive height`,
          ).toBeGreaterThan(TABLE.feltY + 0.005);

          // Inside TABLE.feltRadius and valid room bounds
          for (const [cx, cz] of aabbCornersXZ(box)) {
            const r = Math.hypot(cx, cz);
            expect(
              r,
              `${tier}/${label} slot ${i} (${id}) exceeds TABLE.feltRadius (${r.toFixed(4)} > ${TABLE.feltRadius})`,
            ).toBeLessThanOrEqual(TABLE.feltRadius);
          }
          expect(box.min.x).toBeGreaterThan(ROOM.x0);
          expect(box.max.x).toBeLessThan(ROOM.x1);
          expect(box.min.z).toBeGreaterThan(ROOM.z0);
          expect(box.max.z).toBeLessThan(ROOM.z1);
          expect(box.max.y).toBeLessThan(ROOM.ceiling);

          // Zero overlap with core table props (ashtray, lighter, cards.You, glass.You, money.You)
          for (const core of coreBoxes) {
            expect(
              box.intersectsBox(core.box),
              `${tier}/${label} slot ${i} (${id}) overlaps core table prop ${core.name}`,
            ).toBe(false);
          }
        }

        // Zero pairwise collisions when all 18 are mounted simultaneously
        for (let a = 0; a < mounted.length; a++) {
          for (let b = a + 1; b < mounted.length; b++) {
            expect(
              mounted[a].box.intersectsBox(mounted[b].box),
              `${tier}/${label} collision between slot ${a} (${mounted[a].id}) and slot ${b} (${mounted[b].id})`,
            ).toBe(false);
          }
        }

        drawer.dispose();
      }
    }
  });

  it("guarantees every 18x18 prop-to-slot assignment clears all 5 core table props and sits within [0, 1 mm] of TABLE.feltY", () => {
    const ctx = makeCtx();
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    tableSystem.init(world, ctx);
    const coreBoxes = buildCoreTablePropBoxes(world);

    for (let si = 0; si < ACTIVE_PROP_SLOTS.length; si++) {
      const slot = ACTIVE_PROP_SLOTS[si];
      for (const item of SHOP_ITEMS) {
        const mesh = buildShopPropMesh(item.id);
        mesh.position.set(slot.x, TABLE.feltY, slot.z);
        mesh.rotation.y = slot.yaw;
        mesh.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(mesh);

        expect(box.min.y, `${item.id}@slot${si} no sinking`).toBeGreaterThanOrEqual(
          TABLE.feltY - 1e-5,
        );
        expect(box.min.y, `${item.id}@slot${si} <= 1mm float`).toBeLessThanOrEqual(
          TABLE.feltY + 0.001,
        );
        for (const core of coreBoxes) {
          expect(
            box.intersectsBox(core.box),
            `${item.id}@slot${si} overlaps ${core.name}`,
          ).toBe(false);
        }
        disposeObject3D(mesh);
      }
    }
  });

  it("verifies film vs rough parity (identical slot placement, world bounds, bounded draw calls) and zero unintended emissive materials at ?lamp=0", () => {
    const ctx = makeCtx();
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    tableSystem.init(world, ctx);
    world.shop.bought = SHOP_ITEMS.map((item, idx) => ({ uid: `bought.${idx + 1}`, item: item.id, tick: 50 + idx }));

    const canvasDims: Record<"film" | "rough", [number, number]> = {
      film: [0, 0],
      rough: [0, 0],
    };

    const mountTier = (tier: "film" | "rough") => {
      const stage = makeStage(tier);
      const lights = buildLights(stage.root, [1.2, 2.0, -1.9]);
      // Simulate ?lamp=0 lighting state
      lights.set(
        { lamp: 0, neon: 1, bulb: [0, 1.61, 0], pivot: [0, 2.4, 0] },
        makeFrame(tier, 0),
      );
      expect(lights.lamp.intensity).toBe(0);
      expect(lights.lamp.castShadow).toBe(false);

      const drawer = buildShopScene(stage, ctx, {
        createCanvas: (w, h) => {
          canvasDims[tier] = [w, h];
          return makeMockCanvas(w, h);
        },
      });
      drawer.draw(world, makeFrame(tier, 1), defaultOpenCardState(), 400);
      drawer.group.updateMatrixWorld(true);
      return { stage, drawer, lights };
    };

    const film = mountTier("film");
    const rough = mountTier("rough");

    // House card texture resolution scales by tier while world bounds stay identical
    expect(canvasDims.film[0]).toBe(1024);
    expect(canvasDims.rough[0]).toBe(512);
    const filmCardBox = new THREE.Box3().setFromObject(film.drawer.cardMesh);
    const roughCardBox = new THREE.Box3().setFromObject(rough.drawer.cardMesh);
    expect(filmCardBox.min.distanceTo(roughCardBox.min)).toBeLessThan(1e-6);
    expect(filmCardBox.max.distanceTo(roughCardBox.max)).toBeLessThan(1e-6);

    // Check house card materials have zero emissive at ?lamp=0
    for (const cardMesh of [film.drawer.cardMesh, rough.drawer.cardMesh]) {
      const mats = Array.isArray(cardMesh.material) ? cardMesh.material : [cardMesh.material];
      for (const m of mats) {
        expect(m).toBeInstanceOf(THREE.MeshStandardMaterial);
        const std = m as THREE.MeshStandardMaterial;
        expect(std.emissive.getHex() === 0x000000 || std.emissiveIntensity === 0).toBe(true);
        expect(std.emissiveMap).toBeNull();
      }
    }

    expect(film.drawer.activePropsGroup.children).toHaveLength(18);
    expect(rough.drawer.activePropsGroup.children).toHaveLength(18);

    let filmTotalDraws = 0;
    let roughTotalDraws = 0;

    for (let i = 0; i < 18; i++) {
      const fp = film.drawer.activePropsGroup.children[i];
      const rp = rough.drawer.activePropsGroup.children[i];
      const itemId = SHOP_ITEMS[i].id;

      // Identical slot placement
      expect(fp.position.distanceTo(rp.position), `${itemId} slot position parity`).toBeLessThan(
        1e-9,
      );
      expect(Math.abs(fp.rotation.y - rp.rotation.y), `${itemId} yaw parity`).toBeLessThan(1e-9);

      // Identical world bounds
      const fb = new THREE.Box3().setFromObject(fp);
      const rb = new THREE.Box3().setFromObject(rp);
      expect(fb.min.distanceTo(rb.min), `${itemId} box.min parity`).toBeLessThan(1e-6);
      expect(fb.max.distanceTo(rb.max), `${itemId} box.max parity`).toBeLessThan(1e-6);

      // Bounded draw calls + zero unintended emissive materials at ?lamp=0
      const auditProp = (obj: THREE.Object3D, tierLabel: string): number => {
        let draws = 0;
        obj.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (!mesh.isMesh) return;
          draws += 1;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            expect(
              m,
              `${tierLabel}/${itemId} must use MeshStandardMaterial (not unlit MeshBasicMaterial)`,
            ).toBeInstanceOf(THREE.MeshStandardMaterial);
            const std = m as THREE.MeshStandardMaterial;
            expect(
              std.emissive.getHex() === 0x000000 || std.emissiveIntensity === 0,
              `${tierLabel}/${itemId} unexpected emissive at ?lamp=0`,
            ).toBe(true);
            expect(std.emissiveMap, `${tierLabel}/${itemId} emissiveMap must be null`).toBeNull();
          }
        });
        expect(draws, `${tierLabel}/${itemId} draw calls`).toBeGreaterThanOrEqual(1);
        expect(draws, `${tierLabel}/${itemId} bounded draw calls`).toBeLessThanOrEqual(8);
        return draws;
      };

      const fd = auditProp(fp, "film");
      const rd = auditProp(rp, "rough");
      expect(fd, `${itemId} film vs rough draw count`).toBe(rd);
      filmTotalDraws += fd;
      roughTotalDraws += rd;
    }

    expect(filmTotalDraws).toBe(roughTotalDraws);
    expect(filmTotalDraws).toBeLessThanOrEqual(90);

    film.drawer.dispose();
    rough.drawer.dispose();
  });

  it("keeps boombox radio mute, extinguisher two-act lifecycle, and drinks/cigars/gags finite and clean across night rollovers and full disposal", () => {
    const ctx = makeCtx();
    const shop = shopSystem({ config });
    const world = emptyWorld(config, config.seed, "capture", "hand.before-draw");
    tableSystem.init(world, ctx);
    shop.init(world, ctx);

    const stage = makeStage("film");
    const drawer = buildShopScene(stage, ctx, { createCanvas: makeMockCanvas });
    const engine = shop.engine();

    const stepTick = (tick: number, happenings: World["game"]["happenings"] = []) => {
      world.tick = tick;
      world.game.happenings = happenings;
      shop.step(world, makeInputs(tick), tick, ctx);
      drawer.draw(world, makeFrame("film", tick), engine.menu, engine.availableDollars);
    };

    // 1. Boombox radio mute lifecycle: play -> radioDucked & boomboxPlaying -> stop -> restored -> play again
    stepTick(10);
    const playRes = engine.useItem({ item: "boombox", kind: "play" });
    expect(playRes.effect.events.map((e) => e.event)).toEqual(["use.boombox.play"]);
    expect(engine.recovery.room.boomboxPlaying).toBe(true);
    expect(engine.recovery.room.radioDucked).toBe(true);
    stepTick(11);
    expect(world.shop.boomboxPlaying).toBe(true);

    const stopRes = engine.useItem({ item: "boombox", kind: "stop" });
    expect(stopRes.effect.events.map((e) => e.event)).toEqual(["use.boombox.stop"]);
    expect(stopRes.effect.sounds.some((s) => s.key === "boombox.tape" && s.action === "stop")).toBe(
      true,
    );
    expect(engine.recovery.room.boomboxPlaying).toBe(false);
    expect(engine.recovery.room.radioDucked).toBe(false);
    stepTick(12);
    expect(world.shop.boomboxPlaying).toBe(false);

    // Restart boombox so it is actively playing when the night rolls over later
    engine.useItem({ item: "boombox", kind: "play" });
    expect(engine.recovery.room.boomboxPlaying).toBe(true);
    expect(engine.recovery.room.radioDucked).toBe(true);

    // 2. Extinguisher two-act lifecycle (pull_pin -> squeeze -> release) after lighting flames
    stepTick(20);
    engine.useItem({ item: "lighter", kind: "flick" });
    engine.useItem({ item: "flare", kind: "strike" });
    engine.useItem({ item: "hairspray", kind: "spray_through_flame", men: ["Donnie"] });
    expect(engine.recovery.room.lighterLit).toBe(true);
    expect(isFlareLit(engine.recovery, 20)).toBe(true);
    expect(engine.recovery.room.sootFireActive).toBe(true);
    expect(isManSooty(engine.recovery, "Donnie", 20)).toBe(true);

    // Act 1: pull_pin does not extinguish or raise blast events
    stepTick(25);
    const pinRes = engine.useItem({ item: "extinguisher", kind: "pull_pin" });
    expect(pinRes.effect.events).toEqual([]);
    expect(pinRes.effect.sounds).toEqual([
      { id: "ext.pin", tick: engine.tick, source: "extinguisher" },
    ]);
    expect(isFlareLit(engine.recovery, engine.tick)).toBe(true);

    // Act 2: squeeze puts out all flames, frosts men, and schedules displaced protected cards/money
    stepTick(35);
    const squeezeRes = engine.useItem({
      item: "extinguisher",
      kind: "squeeze",
      men: ["Sal", "Donnie"],
      displacedProtected: [{ id: "card.0", kind: "card" }],
    });
    expect(squeezeRes.effect.events.map((e) => e.event)).toEqual([
      "use.extinguisher.blast.sal",
      "use.extinguisher.blast.donnie",
    ]);
    expect(squeezeRes.effect.sounds).toEqual([
      { id: "ext.start", tick: engine.tick, source: "extinguisher" },
      {
        id: "ext.blast",
        tick: engine.tick,
        source: "extinguisher",
        key: "ext.blast",
        action: "play",
      },
    ]);
    expect(engine.recovery.room.flareLitUntilTick).toBeNull();
    expect(engine.recovery.room.lighterLit).toBe(false);
    expect(engine.recovery.room.cigarLit).toBe(false);
    expect(engine.recovery.room.sootFireActive).toBe(false);
    expect(isManFrosted(engine.recovery, "Sal", engine.tick)).toBe(true);
    expect(isManFrosted(engine.recovery, "Donnie", engine.tick)).toBe(true);
    expect(engine.recovery.displaced).toHaveLength(1);
    expect(Number.isFinite(engine.recovery.displaced[0].returnByTick)).toBe(true);

    // Act 3: release stops ext.blast and plays ext.end
    stepTick(50);
    const releaseRes = engine.useItem({ item: "extinguisher", kind: "release" });
    expect(releaseRes.effect.sounds).toEqual([
      {
        id: "ext.blast",
        tick: engine.tick,
        source: "extinguisher",
        key: "ext.blast",
        action: "stop",
      },
      { id: "ext.end", tick: engine.tick, source: "extinguisher" },
    ]);

    // 3. Drinks, cigars, hair/clippers/tonic & gags
    stepTick(60);
    engine.useItem({ item: "whiskey_bottle", kind: "pour_on_man", man: "Vince" });
    engine.useItem({ item: "whiskey_bottle", kind: "break" });
    engine.useItem({ item: "glass", kind: "throw_drink_at_man", man: "Sal" });
    engine.useItem({ item: "glass", kind: "break" });
    engine.useItem({ item: "beer", kind: "pour_on_man", man: "Donnie" });
    engine.useItem({ item: "peanuts", kind: "throw_at_man", man: "Vince" });
    engine.useItem({ item: "dice", kind: "throw_at_man", man: "Donnie" });
    engine.useItem({ item: "darts", kind: "throw_board", bullseye: true });
    engine.useItem({ item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true });
    engine.useItem({ item: "quarters", kind: "crack_roll" });
    engine.useItem({ item: "camera", kind: "snap", centerMan: "Sal" });
    engine.useItem({ item: "firecrackers", kind: "light_string" });
    engine.useItem({ item: "bottle_rocket", kind: "launch" });
    engine.useItem({ item: "bottle_rocket", kind: "spent" });
    engine.handOnMan({ kind: "grab", man: "Sal", thing: "cigar" });
    engine.handOnMan({ kind: "cigar_cutter", man: "Sal" });
    engine.useItem({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" });
    engine.useItem({ item: "tonic", kind: "shake_on_man", man: "Sal" });

    expect(isManWet(engine.recovery, "Vince", 60)).toBe(true);
    expect(engine.recovery.hair.salBald).toBe(false);
    expect(engine.recovery.hair.donnieMustacheWhole).toBe(false);
    expect(engine.recovery.hair.salShufflePending).toBe(true);
    expect(engine.onShuffleStart()).toBe(true);
    expect(engine.recovery.hair.salShufflePending).toBe(false);

    // Mount all 18 bought props on the felt before hand end + night rollover
    world.shop.bought = SHOP_ITEMS.map((item, idx) => ({ uid: `bought.${idx + 1}`, item: item.id, tick: 70 + idx }));
    drawer.draw(world, makeFrame("film", 70), engine.menu, engine.availableDollars);
    expect(drawer.activePropsGroup.children).toHaveLength(18);

    // Hand end tidies between-hands mess and keeps all state finite
    stepTick(80, [
      {
        kind: "hand_ended",
        hand: 1,
        dollarsAfter: { You: 200, Sal: 200, Vince: 200, Donnie: 200 },
        tick: 80,
      },
    ]);
    expect(engine.recovery.room.betweenHandsMess).toEqual({
      brokenGlass: false,
      spilledDrink: false,
      scorch: false,
      knockedOver: false,
    });
    const memBeforeRollover = engine.exportMemory();
    expect(Number.isFinite(memBeforeRollover.tick)).toBe(true);
    for (const m of MEN_NAMES) {
      expect(Number.isFinite(memBeforeRollover.temper[m])).toBe(true);
      expect(Number.isFinite(world.men[m].temper)).toBe(true);
    }

    // 4. Night rollover cleanly stops boombox, resets hair/flames/frost/soot/wet/tempers/bought props
    const soundsBeforeRollover = engine.sounds.length;
    stepTick(90, [{ kind: "night_started", night: 2 } as unknown as World["game"]["happenings"][number]]);
    const rolloverSounds = engine.sounds.slice(soundsBeforeRollover);
    expect(rolloverSounds.some((s) => s.key === "boombox.tape" && s.action === "stop")).toBe(true);
    expect(rolloverSounds.some((s) => s.key === "boombox.hiss" && s.action === "stop")).toBe(true);

    expect(engine.recovery.room.boomboxPlaying).toBe(false);
    expect(engine.recovery.room.radioDucked).toBe(false);
    expect(engine.recovery.room.cigarLit).toBe(true);
    expect(engine.recovery.room.lighterLit).toBe(false);
    expect(engine.recovery.room.flareLitUntilTick).toBeNull();
    expect(engine.recovery.room.sootFireActive).toBe(false);
    expect(engine.recovery.room.prints).toEqual([]);
    expect(engine.recovery.displaced).toEqual([]);
    expect(engine.recovery.hair.salBald).toBe(true);
    expect(engine.recovery.hair.donnieMustacheWhole).toBe(true);
    expect(world.shop.boomboxPlaying).toBe(false);
    expect(world.shop.bought).toEqual([]);
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    for (const m of MEN_NAMES) {
      expect(engine.temper.temper[m]).toBe(0);
      expect(world.men[m].temper).toBe(0);
      expect(engine.recovery.men[m].frostedUntilTick).toBeNull();
      expect(engine.recovery.men[m].sootyUntilTick).toBeNull();
      expect(engine.recovery.men[m].wetUntilTick).toBeNull();
    }

    // 5. Full disposal is idempotent and leaves post-dispose draw() a safe no-op
    drawer.dispose();
    drawer.dispose();
    shop.dispose();
    shop.dispose();
    expect(drawer.activePropsGroup.children).toHaveLength(0);
    expect(stage.root.getObjectByName("shop.scene")).toBeUndefined();
    expect(() =>
      drawer.draw(world, makeFrame("film", 95), engine.menu, engine.availableDollars),
    ).not.toThrow();
  });
});
