#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 14.
// Renders Join 37 film-tier (16 spp, src/world/lights.ts + src/world/look.ts G3 grade) views of:
//  1. Detail View (affordable) with detailFocus: "buy"
//  2. Detail View (affordable) with detailFocus: "back"
//  3. Detail View (SHORT / unaffordable) with detailFocus: "buy"
//  4. Detail View (SHORT / unaffordable) with detailFocus: "back"
//  5. room.v1 tabletop view with all 18 active 3D props seated on the felt across ACTIVE_PROP_SLOTS
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass14");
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

const ALL_18_BOUGHT = [
  "lighter",
  "whiskey_bottle",
  "glass",
  "beer",
  "dice",
  "peanuts",
  "darts",
  "ball",
  "quarters",
  "camera",
  "boombox",
  "hairspray",
  "flare",
  "firecrackers",
  "bottle_rocket",
  "extinguisher",
  "clippers",
  "tonic",
].map((item, idx) => ({ item, tick: 10 + idx * 5 }));

const SHOTS = [
  {
    name: "detail_afford_buy",
    label: "1. Detail View Affordable ($100) — detailFocus: \"buy\"",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
        hoveredItemId: null,
        detailFocus: "buy",
      },
      playerNonPotDollars: 100,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "detail_afford_back",
    label: "2. Detail View Affordable ($100) — detailFocus: \"back\"",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
        hoveredItemId: null,
        detailFocus: "back",
      },
      playerNonPotDollars: 100,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "detail_short_buy",
    label: "3. Detail View SHORT ($20) — detailFocus: \"buy\"",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
        hoveredItemId: null,
        detailFocus: "buy",
      },
      playerNonPotDollars: 20,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "detail_short_back",
    label: "4. Detail View SHORT ($20) — detailFocus: \"back\"",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
        hoveredItemId: null,
        detailFocus: "back",
      },
      playerNonPotDollars: 20,
      cardPose: CARD_CLOSEUP_POSE,
      heldBy: null,
      bought: [],
      showProps: false,
    },
    camera: CARD_CLOSEUP_CAM,
  },
  {
    name: "room_v1_active_props",
    label: "5. room.v1 — All 18 Active 3D Props Seated on Felt (ACTIVE_PROP_SLOTS)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
        hoveredItemId: "whiskey_bottle",
        detailFocus: null,
      },
      playerNonPotDollars: 100,
      heldBy: null,
      bought: ALL_18_BOUGHT,
      showProps: false,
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

const res = await runCapture("film");
manifest.tiers.film = {
  tier: "film",
  samples: res.info.samples,
  loadSeconds: Number(res.loadSeconds.toFixed(2)),
  errors: res.errs,
  shots: res.results,
};

writeFileSync(join(OUT_DIR, "capture_manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log("Wrote capture_manifest.json");
