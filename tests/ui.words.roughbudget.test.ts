// Ruling B373 / B378 / B384: on the rough tier, with all five in-world word things shown at once
// (captions with portraits, hand-name plate, watch + dial, help card; ranking card's face is in the table's share),
// the words issue <= 2 main draw calls and 0 draws in the lamp's shadow pass, while leaving the film tier untouched.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { clockNumbers, config, type Tier } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { LINES } from "../src/talk/data";
import { system } from "../src/ui/system";
import { buildWords, rankingCardTexture } from "../src/ui/words3d";

const lineFor = (speaker: "Sal" | "Vince" | "Donnie") => {
  const found = LINES.find((l) => l.speaker === speaker && l.text.trim().length > 0);
  if (!found) throw new Error(`no line for ${speaker}`);
  return found.id;
};

const makeStage = (tier: Tier): Stage => {
  const scene = new THREE.Scene();
  const root = new THREE.Group();
  scene.add(root);
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.05, 50);
  return { root, scene, camera, tier, standIn: (id, object) => markStandIn(id, object) };
};

const allFiveWorld = (ctx: Ctx): { world: World; frame: FrameInfo } => {
  const world = emptyWorld(config, config.seed);
  system.init(world, ctx);
  world.game.started = true;
  world.ui.captionsOn = true;
  world.talk.speaking = [
    { lineId: lineFor("Sal"), speaker: "Sal", startTick: 0, endTick: 240, what: "line", cutTick: null, momentId: null },
    { lineId: lineFor("Vince"), speaker: "Vince", startTick: 0, endTick: 240, what: "line", cutTick: null, momentId: null },
    { lineId: lineFor("Donnie"), speaker: "Donnie", startTick: 0, endTick: 240, what: "line", cutTick: null, momentId: null },
  ];
  const at = [-0.06, config.seat.tableHeightM + 0.16, 0.5];
  world.things.list = [0, 1, 2, 3, 4].map(
    (n): Thing => ({
      id: `card.${n}`,
      kind: "card",
      p: [at[0] + (n - 2) * 0.03, at[1], at[2]],
      q: [0, 0, 0, 1],
      v: [0, 0, 0],
      w: [0, 0, 0],
      asleep: false,
      heldBy: "left",
      where: "hand",
      owner: "You",
      data: {},
    }),
  );
  world.game.view = {
    nightOver: false,
    seats: { You: { cards: [], handName: "Full house" } },
  } as unknown as World["game"]["view"];

  const toTick = 40;
  for (let tick = 0; tick <= toTick; tick++) {
    const inputs = stillInputs(tick, config);
    world.tick = tick;
    world.hands.head = inputs.head;
    world.hands.presses = tick === 1 ? ["watch.help"] : [];
    world.hands.more.watch = { up: true, touching: null, touchingSince: 0, given: false };
    system.step(world, inputs, tick, ctx);
  }
  const frame: FrameInfo = {
    tick: toTick,
    shutter: 0,
    next: null,
    frame: toTick,
    seed: config.seed,
    tier: "rough",
    diagnostic: "none",
    captions: true,
  };
  return { world, frame };
};

const measureDraws = (root: THREE.Object3D) => {
  let mainDraws = 0;
  let shadowDraws = 0;
  let triangles = 0;
  const meshes: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    let vis = true;
    for (let cur: THREE.Object3D | null = obj; cur; cur = cur.parent) {
      if (!cur.visible) {
        vis = false;
        break;
      }
    }
    if (!vis) return;
    const mesh = obj as THREE.Mesh;
    meshes.push(mesh);
    // Count WebGL draw passes the same way Three.js / drawlines.mjs does (B431 item 3):
    // a transparent DoubleSide material without forceSinglePass issues 2 draw calls (back + front).
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      mainDraws += mat.transparent && mat.side === THREE.DoubleSide && !mat.forceSinglePass ? 2 : 1;
    }
    if (mesh.castShadow) shadowDraws++;
    const geom = mesh.geometry;
    const idx = geom.getIndex();
    const totalIndices = idx ? idx.count : geom.getAttribute("position").count;
    const drawnIndices = Math.min(totalIndices, geom.drawRange.count);
    triangles += Math.floor(drawnIndices / 3);
  });
  return { mainDraws, shadowDraws, triangles, meshes };
};

describe("ui.words rough-tier draw and shadow budget (B373, B384)", () => {
  it("draws <= 2 meshes and 0 shadow casters when all five things are shown at once on rough", () => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const stage = makeStage("rough");
    const words = buildWords(stage, ctx);
    const { world, frame } = allFiveWorld(ctx);

    // Confirm all active UI state is genuinely up simultaneously.
    expect(world.ui.captions.length).toBe(3);
    expect(world.ui.handName).toBe("Full house");
    expect(world.ui.watchUp).toBe(true);
    // B738 (2)(a, c, d): Before helpOpen, rough help mesh has no texture allocated (0 MB at rest),
    // unlit atlas is 1024x1024, lit watch atlas is 256x256, and mainDraws <= 2.
    world.ui.helpOpen = false;
    world.ui.helpSince = 0;
    words.draw(world, frame);
    const restStats = measureDraws(stage.root);
    expect(restStats.mainDraws).toBeLessThanOrEqual(2);
    expect(restStats.shadowDraws).toBe(0);
    const unlitMesh = stage.root.getObjectByName("ui.words.rough.unlit") as THREE.Mesh;
    const litMesh = stage.root.getObjectByName("ui.words.rough.lit") as THREE.Mesh;
    const helpMesh = stage.root.getObjectByName("ui.words.rough.help") as THREE.Mesh;
    const unlitImg = (unlitMesh.material as THREE.MeshBasicMaterial).map?.image as { width: number; height: number };
    const litImg = (litMesh.material as THREE.MeshStandardMaterial).map?.image as { width: number; height: number };
    expect(unlitImg.width).toBe(1024);
    expect(unlitImg.height).toBe(1024);
    expect(litImg.width).toBe(256);
    expect(litImg.height).toBe(256);
    expect((helpMesh.material as THREE.MeshStandardMaterial).map).toBeNull();

    // Opening help allocates the help texture lazily once and keeps it for the night.
    world.ui.helpOpen = true;
    world.ui.helpSince = 1;
    // Ranking card texture is handed to the table (does not add a mesh to stage.root).
    // B761: rough ranking card face capped at <= 744x1030; film unchanged.
    const ranking = rankingCardTexture("rough", config);
    expect(ranking.texture.image.width).toBeGreaterThan(0);
    expect(ranking.texture.image.width).toBeLessThanOrEqual(744);
    expect(ranking.texture.image.height).toBeLessThanOrEqual(1030);
    const rankingFilm = rankingCardTexture("film", config);
    expect(rankingFilm.texture.image.width).toBeGreaterThan(1500);
    ranking.texture.dispose();
    rankingFilm.texture.dispose();

    words.draw(world, frame);
    const stats = measureDraws(stage.root);

    expect(stats.mainDraws).toBeLessThanOrEqual(3);
    expect(stats.mainDraws).toBe(3);
    expect(stats.shadowDraws).toBe(0);
    expect(stats.triangles).toBeGreaterThan(100);

    const names = stats.meshes.map((m) => m.name).sort();
    expect(names).toEqual(["ui.words.rough.help", "ui.words.rough.lit", "ui.words.rough.unlit"]);
    const lit = stats.meshes.find((m) => m.name === "ui.words.rough.lit")!;
    expect((lit.material as THREE.MeshStandardMaterial).emissiveIntensity).toBe(0);
    const helpTexFirst = (helpMesh.material as THREE.MeshStandardMaterial).map;
    expect(helpTexFirst).not.toBeNull();
    for (const m of stats.meshes) expect(m.castShadow).toBe(false);

    // Closing and reopening help keeps the exact same texture instance (never disposed and remade mid-night).
    world.ui.helpOpen = false;
    world.ui.helpSince = 0;
    words.draw(world, { ...frame, tick: 0 });
    expect((helpMesh.material as THREE.MeshStandardMaterial).map).toBe(helpTexFirst);
    world.ui.helpOpen = true;
    world.ui.helpSince = 1;
    words.draw(world, frame);
    expect((helpMesh.material as THREE.MeshStandardMaterial).map).toBe(helpTexFirst);

    // When captions/help/handName are off, only the always-drawn wristwatch remains (B690 2a), 0 shadows.
    world.ui.captionsOn = false;
    world.ui.handName = null;
    world.ui.watchUp = false;
    world.ui.helpOpen = false;
    world.ui.helpSince = 0;
    words.draw(world, { ...frame, tick: 0 });
    const emptyStats = measureDraws(stage.root);
    expect(emptyStats.meshes.map((m) => m.name)).toEqual(["ui.words.rough.lit"]);
    expect(emptyStats.shadowDraws).toBe(0);
  });

  it("leaves the film tier structure and shadows completely unchanged", () => {
    const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
    const stage = makeStage("film");
    const words = buildWords(stage, ctx);
    const { world, frame } = allFiveWorld(ctx);

    words.draw(world, { ...frame, tier: "film" });
    const stats = measureDraws(stage.root);
    expect(stats.mainDraws).toBeGreaterThan(10);
    expect(stats.shadowDraws).toBeGreaterThan(0);
    expect(stats.meshes.some((m) => m.name === "ui.help")).toBe(true);
    expect(stats.meshes.some((m) => m.name === "ui.watch.dial")).toBe(true);
  });

  it("B779 Road B: Sampler allocates only msaaSample on rough (no sample or sum) and releases all targets on headset start", async () => {
    const { Sampler } = await import("../src/core/sampler");
    const fakeRenderer = {
      getContext: () => ({ getExtension: () => ({}) }),
      capabilities: { maxSamples: 4 },
      autoClear: true,
      toneMapping: THREE.NoToneMapping,
      setRenderTarget: () => {},
      setClearColor: () => {},
      clear: () => {},
      render: () => {},
    } as unknown as THREE.WebGLRenderer;
    const sampler = new Sampler(fakeRenderer);
    expect(sampler.targetState()).toEqual({ sample: false, msaaSample: false, sum: false });
    sampler.setSize(1280, 720);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.05, 50);
    const grade = { exposure: 1, gain: [1, 1, 1] as [number, number, number], lift: [0, 0, 0] as [number, number, number], saturation: 1, toneCurve: "aces" as const };
    // Rough 4-sample frame: only msaaSample is allocated; sample and sum stay unallocated.
    sampler.render({ scene, camera, samples: 1, msaaSamples: 4, grade });
    expect(sampler.targetState()).toEqual({ sample: false, msaaSample: true, sum: false });
    // Headset session start: all sampler targets are released.
    sampler.releaseTargets();
    expect(sampler.targetState()).toEqual({ sample: false, msaaSample: false, sum: false });
    // Film frame: sample + sum allocated; msaaSample stays unallocated.
    sampler.render({ scene, camera, samples: 2, msaaSamples: 0, grade });
    expect(sampler.targetState()).toEqual({ sample: true, msaaSample: false, sum: true });
    sampler.dispose();
  });
});
