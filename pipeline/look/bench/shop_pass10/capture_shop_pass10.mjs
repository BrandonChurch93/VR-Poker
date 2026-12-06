#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 10.
// Opens the real VR-Poker game scene (Join 37 src/world/lights.ts + src/world/look.ts G3 grade,
// config/look.json) on both `rough` (1spp) and `film` (16spp) tiers and captures close-ups of
// all 3 house-card tabs + detail view exercising active/inactive tabs, hover highlight,
// low-bankroll unaffordable dimming ("SHORT"), and already-owned ("OWNED" / "OWNED x2") badges.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass10");
const RAW_DIR = join(OUT_DIR, "raw");
mkdirSync(RAW_DIR, { recursive: true });

const cfg = config();
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 33;
const WIDTH = 1280;
const HEIGHT = 720;

const CARD_CLOSEUP_POSE = { p: [0.04, 0.86, 0.42], rot: [0.76, 0, 0] };
const CARD_CLOSEUP_CAM = {
  place: [0.04, 1.70, 1.30],
  aim: [0.04, 0.86, 0.42],
  fov: 10.5,
};

const SHOTS = [
  {
    name: "tab1_buy_it_again",
    label: "Tab 1: Buy it again ($10 bankroll — Hover: Glass, Short: Whiskey, Owned: Beer & Peanuts x2)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: "glass",
      },
      playerNonPotDollars: 10,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [
        { item: "beer", tick: 10 },
        { item: "peanuts", tick: 15 },
        { item: "peanuts", tick: 20 },
      ],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "tab2_fun_and_games",
    label: "Tab 2: Fun and games ($20 bankroll — Hover: Darts, Short: Camera & Boombox, Owned: Ball & Boombox)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: "darts",
      },
      playerNonPotDollars: 20,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [
        { item: "ball", tick: 12 },
        { item: "boombox", tick: 22 },
      ],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "tab3_bad_ideas",
    label: "Tab 3: Bad ideas ($20 bankroll, 4x2 grid — Hover+Short: Tonic, Owned: Flare & Extinguisher)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: "tonic",
      },
      playerNonPotDollars: 20,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [
        { item: "flare", tick: 30 },
        { item: "extinguisher", tick: 35 },
      ],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "detail_owned_short",
    label: "Detail View: Boombox ($20 bankroll — Struck BUY + Owned Badge)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
        hoveredItemId: null,
      },
      playerNonPotDollars: 20,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [{ item: "boombox", tick: 22 }],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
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
