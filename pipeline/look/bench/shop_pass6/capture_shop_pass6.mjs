#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 6.
// Opens the real VR-Poker game scene (Join 37 src/world/lights.ts + src/world/look.ts G3 grade,
// config/look.json) on both `film` (16spp) and `rough` (1spp) tiers and captures raw PNGs of:
//   1. card_fun_and_games  — close-up of "Fun and games" category tab (5 tiles, all bespoke icons)
//   2. card_bad_ideas      — close-up of "Bad ideas" category tab (7 tiles in 4x2 grid, all bespoke icons)
//   3. held_right_seat     — player-seat view of live held-in-hand house card (hc.heldBy = "right")
//   4. held_left_seat      — player-seat view of live held-in-hand house card (hc.heldBy = "left")
//   5. active_props_seat   — player-seat view of 5 live bought props on the real poker table felt
//   6. active_props_table  — elevated closer view of the 5 live bought props verifying flush felt contact & clearance
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass6");
const RAW_DIR = join(OUT_DIR, "raw");
mkdirSync(RAW_DIR, { recursive: true });

const cfg = config();
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 33;
const WIDTH = 1280;
const HEIGHT = 720;

const REPRESENTATIVE_BOUGHT = [
  { item: "boombox", tick: 10 },
  { item: "extinguisher", tick: 20 },
  { item: "tonic", tick: 30 },
  { item: "darts", tick: 40 },
  { item: "flare", tick: 50 },
];

const SHOTS = [
  {
    name: "card_fun_and_games",
    label: "House Card Grid — Fun and games (5 Tiles, Bespoke Icons & Struck Prices)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: { p: [0.04, 0.86, 0.42], rot: [0.76, 0, 0] },
      heldBy: null,
      bought: [],
      showProps: false,
    },
    camera: {
      place: [0.04, 1.70, 1.30],
      aim: [0.04, 0.86, 0.42],
      fov: 10.5,
    },
  },
  {
    name: "card_bad_ideas",
    label: "House Card Grid — Bad ideas (7 Tiles in 4x2 Grid, All Bespoke Icons)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: { p: [0.04, 0.86, 0.42], rot: [0.76, 0, 0] },
      heldBy: null,
      bought: [],
      showProps: false,
    },
    camera: {
      place: [0.04, 1.70, 1.30],
      aim: [0.04, 0.86, 0.42],
      fov: 10.5,
    },
  },
  {
    name: "held_right_seat",
    label: "Held-in-Hand Pose (Right Hand, hc.heldBy='right') — Player Seat View",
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
      heldBy: "right",
      bought: [],
      showProps: false,
    },
    camera: {
      place: [0.0, 1.18, 0.82],
      aim: [0.02, 0.86, 0.10],
      fov: 56,
    },
  },
  {
    name: "held_left_seat",
    label: "Held-in-Hand Pose (Left Hand, hc.heldBy='left') — Player Seat View",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: null,
      heldBy: "left",
      bought: [],
      showProps: false,
    },
    camera: {
      place: [0.0, 1.18, 0.82],
      aim: [-0.02, 0.86, 0.10],
      fov: 56,
    },
  },
  {
    name: "active_props_seat",
    label: "Live Bought Props on Real Poker Table (5 Items) — Player Seat View",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: null,
      heldBy: null,
      bought: REPRESENTATIVE_BOUGHT,
      showProps: false,
    },
    camera: {
      place: [0.0, 1.18, 0.82],
      aim: [0.0, 0.81, -0.02],
      fov: 60,
    },
  },
  {
    name: "active_props_table",
    label: "Live Bought Props on Real Poker Table — Elevated Clearance Check",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: null,
      heldBy: null,
      bought: REPRESENTATIVE_BOUGHT,
      showProps: false,
    },
    camera: {
      place: [0.0, 1.56, 0.96],
      aim: [0.0, 0.80, 0.04],
      fov: 38,
    },
  },
];

const manifest = {
  preset: PRESET,
  seed: SEED,
  frame: FRAME,
  width: WIDTH,
  height: HEIGHT,
  tiers: {},
};

const runCapture = async (tier, shots) => {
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

    const results = [];
    for (const shot of shots) {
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
  const res = await runCapture(tier, SHOTS);
  manifest.tiers[tier] = {
    tier,
    samples: res.info.samples,
    loadSeconds: Number(res.loadSeconds.toFixed(2)),
    shots: res.results,
    pageErrors: res.errs,
  };
}

writeFileSync(join(OUT_DIR, "capture_manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Done. Manifest written to ${relative(root, join(OUT_DIR, "capture_manifest.json"))}`);
