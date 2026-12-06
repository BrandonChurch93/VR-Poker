#!/usr/bin/env node
// Live WebGL/Three.js verification capture for Phase 6 Shop Pass 7.
// Captures before (cad50aa6) and after (Pass 7) held-in-hand player-seat views + close-up contact
// views on both `film` (16spp) and `rough` (1spp) tiers under Join 37 lighting & G3 grade.
//
// Usage:
//   node pipeline/look/bench/shop_pass7/capture_shop_pass7.mjs --phase before
//   node pipeline/look/bench/shop_pass7/capture_shop_pass7.mjs --phase after
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const OUT_DIR = resolve(root, "pipeline/look/bench/shop_pass7");
const RAW_DIR = join(OUT_DIR, "raw");
const MANIFEST_PATH = join(OUT_DIR, "capture_manifest.json");
mkdirSync(RAW_DIR, { recursive: true });

const phaseIdx = process.argv.indexOf("--phase");
const PHASE = phaseIdx >= 0 ? process.argv[phaseIdx + 1] : "after";
if (PHASE !== "before" && PHASE !== "after") {
  throw new Error(`Invalid --phase ${PHASE}; expected "before" or "after"`);
}

const cfg = config();
const PRESET = "hand.before-draw";
const SEED = cfg.seed;
const FRAME = 33;
const WIDTH = 1280;
const HEIGHT = 720;

const BEFORE_SHOTS = [
  {
    name: "before_held_right_seat",
    label: "Before (cad50aa6) Held-in-Hand Right — Player Seat View",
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
    name: "before_held_left_seat",
    label: "Before (cad50aa6) Held-in-Hand Left — Player Seat View",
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
];

const AFTER_SHOTS = [
  {
    name: "after_held_right_seat",
    label: "After (Pass 7) Held-in-Hand Right — Player Seat View",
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
    name: "after_held_left_seat",
    label: "After (Pass 7) Held-in-Hand Left — Player Seat View",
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
    name: "after_held_right_closeup",
    label: "After (Pass 7) Held-in-Hand Right — Close-up Contact & Clearance View",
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
      // Three-quarter side/seat close-up showing thumb, index fingertip, knuckles, palm, and rail gap
      place: [-0.10, 0.96, 0.66],
      aim: [0.14, 0.80, 0.34],
      fov: 32,
    },
  },
  {
    name: "after_held_left_closeup",
    label: "After (Pass 7) Held-in-Hand Left — Close-up Contact & Clearance View",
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
      place: [0.10, 0.96, 0.66],
      aim: [-0.14, 0.80, 0.34],
      fov: 32,
    },
  },
];

const SHOTS = PHASE === "before" ? BEFORE_SHOTS : AFTER_SHOTS;

const manifest = existsSync(MANIFEST_PATH)
  ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))
  : {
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
      const cardPose = await page.evaluate(() => {
        const m = window.vrPokerShopBench.getCardMesh();
        return {
          p: [Number(m.position.x.toFixed(4)), Number(m.position.y.toFixed(4)), Number(m.position.z.toFixed(4))],
          rot: [Number(m.rotation.x.toFixed(4)), Number(m.rotation.y.toFixed(4)), Number(m.rotation.z.toFixed(4))],
          scale: Number(m.scale.x.toFixed(4)),
        };
      });
      const outPath = join(RAW_DIR, `${shot.name}_${tier}.png`);
      writeFileSync(outPath, pngOf(dataUrl));
      console.log(
        `[${PHASE}/${tier}] ${shot.name}: ${relative(root, outPath)} (${drawSeconds.toFixed(2)}s, ${stats.samples} samples, pose=${JSON.stringify(cardPose.p)})`,
      );
      results.push({
        name: shot.name,
        label: shot.label,
        phase: PHASE,
        file: relative(OUT_DIR, outPath),
        drawSeconds: Number(drawSeconds.toFixed(2)),
        cardPose,
        stats,
      });
    }

    const errs = consoleLines.filter((l) => /^(error|pageerror)/.test(l));
    if (errs.length > 0) {
      console.error(`[${PHASE}/${tier}] page errors:`, errs);
    }
    return { info, loadSeconds, results, errs };
  } finally {
    await close();
  }
};

for (const tier of ["rough", "film"]) {
  const res = await runCapture(tier, SHOTS);
  const existing = manifest.tiers[tier] ?? {
    tier,
    samples: res.info.samples,
    loadSeconds: Number(res.loadSeconds.toFixed(2)),
    shots: [],
    pageErrors: [],
  };
  const byName = new Map(existing.shots.map((s) => [s.name, s]));
  for (const r of res.results) byName.set(r.name, r);
  manifest.tiers[tier] = {
    tier,
    samples: res.info.samples,
    loadSeconds: Number(res.loadSeconds.toFixed(2)),
    shots: [...byName.values()],
    pageErrors: [...new Set([...(existing.pageErrors ?? []), ...res.errs])],
  };
}

writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
console.log(`Done (${PHASE}). Manifest written to ${relative(root, MANIFEST_PATH)}`);
