#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 4.
// Opens the real VR-Poker game scene (Join 37 src/world/lights.ts + src/world/look.ts G3 grade,
// config/look.json) on both `film` and `rough` tiers and captures raw PNGs of:
//   1. seat_front_grid         — player-seat view of the room & house card on the table felt
//   2. card_front_grid         — close-up front category grid view (Buy it again, 6 tiles)
//   3. card_detail_affordable  — expanded detail view, affordable BUY state (Hair tonic, $30 <= $200)
//   4. card_detail_short       — expanded detail view, short-funds struck-through BUY (Boombox, $50 > $20)
//   5. props_closeup           — close-up of 12 3D miniature clay-style shop props on the table felt
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass4");
const RAW_DIR = join(OUT_DIR, "raw");
mkdirSync(RAW_DIR, { recursive: true });

const cfg = config();
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 33;
const WIDTH = 1280;
const HEIGHT = 720;

const SHOTS = [
  {
    name: "seat_front_grid",
    label: "Player Seat View — House Card on Table (Grid)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: null, // live table position [0.055, feltY, 0.29]
      showProps: false,
    },
    camera: {
      place: [0.0, 1.18, 0.82],
      aim: [0.02, 0.82, -0.05],
      fov: 62,
    },
  },
  {
    name: "card_front_grid",
    label: "House Card Front Grid (Buy it again — 6 Tiles)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Buy it again",
        view: "grid",
        selectedItemId: null,
      },
      playerNonPotDollars: 200,
      cardPose: { p: [0.04, 0.86, 0.42], rot: [0.76, 0, 0] },
      showProps: false,
    },
    camera: {
      // Distance ~1.22 m matches config/look.json thin-lens focusM (1.25 m) for sharp 16-sample film focus
      place: [0.04, 1.70, 1.30],
      aim: [0.04, 0.86, 0.42],
      fov: 10.5,
    },
  },
  {
    name: "card_detail_affordable",
    label: "Expanded Detail — Affordable BUY (Hair tonic, $30 <= $200)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Bad ideas",
        view: "detail",
        selectedItemId: "tonic",
      },
      playerNonPotDollars: 200,
      cardPose: { p: [0.04, 0.86, 0.42], rot: [0.76, 0, 0] },
      showProps: false,
    },
    camera: {
      place: [0.04, 1.70, 1.30],
      aim: [0.04, 0.86, 0.42],
      fov: 10.5,
    },
  },
  {
    name: "card_detail_short",
    label: "Expanded Detail — Short-Funds Struck BUY (Boombox, $50 > $20)",
    override: {
      cardState: {
        open: true,
        pickedUpTonight: true,
        category: "Fun and games",
        view: "detail",
        selectedItemId: "boombox",
      },
      playerNonPotDollars: 20,
      cardPose: { p: [0.04, 0.86, 0.42], rot: [0.76, 0, 0] },
      showProps: false,
    },
    camera: {
      place: [0.04, 1.70, 1.30],
      aim: [0.04, 0.86, 0.42],
      fov: 10.5,
    },
  },
  {
    name: "props_closeup",
    label: "Close-Up — 3D Miniature Shop Props on Table Felt",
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
      showProps: true,
    },
    camera: {
      // Distance ~1.22 m matches config/look.json thin-lens focusM (1.25 m) for sharp 16-sample film focus
      place: [0.0, 1.50, 1.02],
      aim: [0.0, 0.81, 0.02],
      fov: 19.5,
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

for (const tier of ["rough", "film"]) {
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

    const tierRec = {
      tier,
      samples: info.samples,
      loadSeconds: Number(loadSeconds.toFixed(2)),
      shots: [],
    };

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
      tierRec.shots.push({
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
    tierRec.pageErrors = errs;
    manifest.tiers[tier] = tierRec;
  } finally {
    await close();
  }
}

writeFileSync(join(OUT_DIR, "capture_manifest.json"), JSON.stringify(manifest, null, 2));
console.log(`Done. Manifest written to ${relative(root, join(OUT_DIR, "capture_manifest.json"))}`);
