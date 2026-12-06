#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 8.
// Renders the 6 newly upgraded Buy-it-again 3D PBR props (lighter, whiskey_bottle, glass, beer,
// dice, peanuts) on the lit felt tray (film 16spp + rough 1spp), live ACTIVE_PROP_SLOTS spawn,
// and a ?lamp=0 dark-room proof confirming zero emissive glow under Join 37 lighting & G3 grade.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass8");
const RAW_DIR = join(OUT_DIR, "raw");
const MANIFEST_PATH = join(OUT_DIR, "capture_manifest.json");
mkdirSync(RAW_DIR, { recursive: true });

const cfg = config();
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 33;
const WIDTH = 1280;
const HEIGHT = 720;

const CARD_CLOSED = {
  open: false,
  pickedUpTonight: true,
  category: "Buy it again",
  view: "grid",
  selectedItemId: null,
};

const LIT_SHOTS = [
  {
    name: "pass8_tray_overview",
    label: "Pass 8 — 6 Upgraded 3D PBR Props on Lit Felt Tray (Overview)",
    override: {
      cardState: CARD_CLOSED,
      playerNonPotDollars: 200,
      cardPose: null,
      showProps: "pass8",
      bought: [],
    },
    camera: {
      // Distance ~1.22 m matches config/look.json thin-lens focusM (1.25 m) for crisp 16-sample film focus
      place: [0.0, 1.50, 1.02],
      aim: [0.0, 0.81, 0.02],
      fov: 18.5,
    },
  },
  {
    name: "pass8_tray_low_angle",
    label: "Pass 8 — 6 Upgraded 3D PBR Props on Lit Felt Tray (Low Hero Angle)",
    override: {
      cardState: CARD_CLOSED,
      playerNonPotDollars: 200,
      cardPose: null,
      showProps: "pass8",
      bought: [],
    },
    camera: {
      place: [0.06, 1.24, 1.16],
      aim: [0.0, 0.82, 0.01],
      fov: 17.5,
    },
  },
  {
    name: "pass8_active_felt",
    label: "Pass 8 — All 6 Upgraded Props Live on ACTIVE_PROP_SLOTS (Zero Collisions)",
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
      showProps: false,
      bought: [
        { item: "lighter", tick: 10 },
        { item: "whiskey_bottle", tick: 20 },
        { item: "glass", tick: 30 },
        { item: "beer", tick: 40 },
        { item: "dice", tick: 50 },
        { item: "peanuts", tick: 60 },
      ],
    },
    camera: {
      place: [0.0, 1.44, 0.94],
      aim: [-0.02, 0.78, -0.06],
      fov: 46,
    },
  },
];

const LAMP_OUT_SHOT = {
  name: "pass8_lamp_out",
  label: "Pass 8 — Lamp-Out Proof (?lamp=0) Confirming Zero Emissive Glow",
  override: {
    cardState: CARD_CLOSED,
    playerNonPotDollars: 200,
    cardPose: null,
    showProps: "pass8",
    bought: [],
  },
  camera: {
    place: [0.0, 1.50, 1.02],
    aim: [0.0, 0.81, 0.02],
    fov: 18.5,
  },
};

const manifest = {
  preset: PRESET,
  seed: SEED,
  frame: FRAME,
  width: WIDTH,
  height: HEIGHT,
  tiers: {},
};

const runCapture = async (tier, queryExtra, shots) => {
  const opened = now();
  const { page, close, consoleLines } = await openPage({
    width: WIDTH,
    height: HEIGHT,
    tier,
    seed: SEED,
    query: { preset: PRESET, shopbench: "1", ...queryExtra },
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
        `[${tier}${queryExtra.lamp === "0" ? "/lamp=0" : ""}] ${shot.name}: ${relative(root, outPath)} (${drawSeconds.toFixed(2)}s, ${stats.samples} samples, ${stats.calls} calls)`,
      );
      results.push({
        name: shot.name,
        label: shot.label,
        lamp: queryExtra.lamp === "0" ? 0 : 1,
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
  const lit = await runCapture(tier, {}, LIT_SHOTS);
  const dark = await runCapture(tier, { lamp: "0" }, [LAMP_OUT_SHOT]);
  manifest.tiers[tier] = {
    tier,
    samples: lit.info.samples,
    loadSeconds: Number(lit.loadSeconds.toFixed(2)),
    shots: [...lit.results, ...dark.results],
    pageErrors: [...new Set([...lit.errs, ...dark.errs])],
  };
}

writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Done. Manifest written to ${relative(root, MANIFEST_PATH)}`);
