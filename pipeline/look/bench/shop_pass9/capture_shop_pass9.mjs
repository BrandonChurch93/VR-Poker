#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 9.
// Renders all 18 bespoke 3D PBR props together on the lit felt tray (overview + low hero angle)
// plus an 8-prop live ACTIVE_PROP_SLOTS tabletop view, in both film (16spp) and rough (1spp),
// and records before-vs-after per-prop mesh/draw-call/triangle counts under Join 37 lighting & G3 grade.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass9");
const RAW_DIR = join(OUT_DIR, "raw");
const MANIFEST_PATH = join(OUT_DIR, "capture_manifest.json");
mkdirSync(RAW_DIR, { recursive: true });

const cfg = config();
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 33;
const WIDTH = 1280;
const HEIGHT = 720;

// Exact pre-Pass-9 (ec9ab933) per-prop mesh/draw-call/triangle counts for before-vs-after comparison.
const BEFORE_PASS9_PROPS = {
  lighter: { meshes: 7, drawCalls: 7, triangles: 140 },
  whiskey_bottle: { meshes: 7, drawCalls: 7, triangles: 272 },
  glass: { meshes: 6, drawCalls: 6, triangles: 664 },
  beer: { meshes: 6, drawCalls: 6, triangles: 376 },
  dice: { meshes: 2, drawCalls: 12, triangles: 24 },
  peanuts: { meshes: 13, drawCalls: 13, triangles: 2284 },
  tonic: { meshes: 6, drawCalls: 6, triangles: 232 },
  boombox: { meshes: 16, drawCalls: 16, triangles: 960 },
  extinguisher: { meshes: 8, drawCalls: 8, triangles: 698 },
  camera: { meshes: 10, drawCalls: 10, triangles: 248 },
  hairspray: { meshes: 5, drawCalls: 5, triangles: 632 },
  flare: { meshes: 3, drawCalls: 3, triangles: 216 },
  ball: { meshes: 1, drawCalls: 1, triangles: 816 },
  darts: { meshes: 15, drawCalls: 15, triangles: 396 },
  clippers: { meshes: 3, drawCalls: 3, triangles: 36 },
  quarters: { meshes: 5, drawCalls: 5, triangles: 368 },
  firecrackers: { meshes: 25, drawCalls: 25, triangles: 992 },
  bottle_rocket: { meshes: 4, drawCalls: 4, triangles: 192 },
};

const CARD_CLOSED = {
  open: false,
  pickedUpTonight: true,
  category: "Buy it again",
  view: "grid",
  selectedItemId: null,
};

const SHOTS = [
  {
    name: "pass9_all18_overview",
    label: "Pass 9 — All 18 Bespoke 3D PBR Props on Lit Felt Tray (Overview)",
    override: {
      cardState: CARD_CLOSED,
      playerNonPotDollars: 200,
      cardPose: null,
      showProps: "all18",
      bought: [],
    },
    camera: {
      // Distance ~1.25 m matches config/look.json thin-lens focusM (1.25 m) for crisp 16-sample film focus
      place: [0.0, 1.56, 1.02],
      aim: [0.0, 0.81, 0.02],
      fov: 25.5,
    },
  },
  {
    name: "pass9_all18_low_angle",
    label: "Pass 9 — All 18 Bespoke 3D PBR Props on Lit Felt Tray (Low Hero Angle)",
    override: {
      cardState: CARD_CLOSED,
      playerNonPotDollars: 200,
      cardPose: null,
      showProps: "all18",
      bought: [],
    },
    camera: {
      place: [0.05, 1.24, 1.18],
      aim: [0.0, 0.815, 0.015],
      fov: 23.5,
    },
  },
  {
    name: "pass9_active_tabletop",
    label: "Pass 9 — 8 Merged Props Live on ACTIVE_PROP_SLOTS (Active Tabletop View)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: null,
      showProps: false,
      bought: [
        { item: "boombox", tick: 10 },
        { item: "firecrackers", tick: 20 },
        { item: "peanuts", tick: 30 },
        { item: "darts", tick: 40 },
        { item: "dice", tick: 50 },
        { item: "camera", tick: 60 },
        { item: "whiskey_bottle", tick: 70 },
        { item: "lighter", tick: 80 },
      ],
    },
    camera: {
      place: [0.0, 1.44, 0.94],
      aim: [-0.02, 0.78, -0.06],
      fov: 46,
    },
  },
];

const manifest = {
  preset: PRESET,
  seed: SEED,
  frame: FRAME,
  width: WIDTH,
  height: HEIGHT,
  beforePass9Props: BEFORE_PASS9_PROPS,
  afterPass9Props: {},
  tiers: {},
};

const runCapture = async (tier) => {
  const opened = now();
  const { page, close, consoleLines } = await openPage({
    width: WIDTH,
    height: HEIGHT,
    tier,
    seed: SEED,
    query: { preset: PRESET, shopbench: "1" },
  });
  try {
    const loadSeconds = seconds(opened);
    const info = await page.evaluate(() => window.vrPoker.info());
    await page.evaluate(
      async ({ preset, seed }) => {
        const t = await window.vrPoker.makeTake({ preset, seed });
        await window.vrPoker.loadTake(t.text);
      },
      { preset: PRESET, seed: SEED },
    );

    const hasBench = await page.evaluate(() => Boolean(window.vrPokerShopBench));
    if (!hasBench) throw new Error(`vrPokerShopBench not initialized on tier=${tier}`);

    // Measure live post-Pass-9 per-prop mesh/draw-call/triangle counts from the mounted all18 group
    if (tier === "rough") {
      manifest.afterPass9Props = await page.evaluate(() => {
        const pg = window.vrPokerShopBench.getPropsGroup();
        const all18 = pg.getObjectByName("shop.bench.props.all18");
        const out = {};
        for (const prop of all18.children) {
          const id = prop.name.replace(/^shop\.prop\./, "");
          let meshes = 0;
          let drawCalls = 0;
          let triangles = 0;
          prop.traverse((o) => {
            if (o.isMesh) {
              meshes++;
              const isArr = Array.isArray(o.material);
              drawCalls += isArr ? Math.max(1, o.geometry.groups?.length || o.material.length) : 1;
              const idx = o.geometry.index;
              triangles += idx ? idx.count / 3 : o.geometry.attributes.position.count / 3;
            }
          });
          out[id] = { meshes, drawCalls, triangles: Math.round(triangles) };
        }
        return out;
      });
    }

    const results = [];
    for (const shot of SHOTS) {
      await page.evaluate((override) => {
        window.vrPokerShopBench.set(override);
      }, shot.override);
      await page.evaluate(
        ({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov),
        shot.camera,
      );
      const t0 = now();
      const dataUrl = await page.evaluate(
        ({ frame }) => window.vrPoker.still("room.v1", frame),
        { frame: FRAME },
      );
      const drawSeconds = seconds(t0);
      const stats = await page.evaluate(() => window.vrPoker.stats());
      const outPath = join(RAW_DIR, `${shot.name}_${tier}.png`);
      writeFileSync(outPath, pngOf(dataUrl));
      console.log(
        `[${tier}] ${shot.name}: ${relative(root, outPath)} (${drawSeconds.toFixed(2)}s, ${stats.samples} samples, ${stats.calls} calls)`,
      );
      results.push({
        name: shot.name,
        label: shot.label,
        file: relative(OUT_DIR, outPath),
        drawSeconds: Number(drawSeconds.toFixed(2)),
        stats,
      });
    }

    const errs = consoleLines.filter((l) => /^(error|pageerror)/.test(l));
    if (errs.length > 0) {
      console.error(`[${tier}] page errors:`, errs);
    }
    return { info, loadSeconds, results, errs };
  } finally {
    await close();
  }
};

for (const tier of ["rough", "film"]) {
  const res = await runCapture(tier);
  manifest.tiers[tier] = {
    tier,
    samples: res.info.samples,
    loadSeconds: Number(res.loadSeconds.toFixed(2)),
    shots: res.results,
    pageErrors: [...new Set(res.errs)],
  };
}

writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Done. Manifest written to ${relative(root, MANIFEST_PATH)}`);
