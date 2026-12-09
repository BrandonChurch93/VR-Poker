#!/usr/bin/env npx tsx
// B2457 (2): Build-time baker for the 14 material layers, the dartboard, and the fixed-size
// card/caption backings. Draws each picture using the untouched makers' own code and writes
// lossless exact WebP files + manifest.json to public/baked/.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { config } from "../src/core/config";
import { KINDS } from "../src/scenes/table/kinds";
import { makeLayer } from "../src/world/textures";
import { materialNumbers, type MaterialName } from "../src/world/look";
import { dartboardTexture } from "../src/scenes/room/dartboard";
import { drawBacking, makePixels, type Colour } from "../src/ui/lettering/lettering";
import type { BackingKind } from "../src/ui/tuning";
import { capPxFor, captionCard, helpCard, rankingCard, rankingCardInsideLeft, rankingCardOutside } from "../src/ui/cards";
import { backingKey, type BakedManifest } from "../src/world/baked";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "public", "baked");
fs.mkdirSync(OUT_DIR, { recursive: true });

const writeLosslessWebp = (outPath: string, width: number, height: number, rgba: Uint8Array | Uint8ClampedArray): number => {
  const res = spawnSync(
    "python3",
    [
      "-c",
      "import sys; from PIL import Image; w,h,p=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; raw=sys.stdin.buffer.read(); Image.frombytes('RGBA',(w,h),raw).save(p,format='WEBP',lossless=True,exact=True,quality=80)",
      String(width),
      String(height),
      outPath,
    ],
    { input: Buffer.from(rgba.buffer, rgba.byteOffset, rgba.byteLength) },
  );
  if (res.status !== 0) {
    throw new Error(`Pillow lossless exact WebP failed for ${outPath}: ${res.stderr?.toString("utf8")}`);
  }
  return fs.statSync(outPath).size;
};

const manifest: BakedManifest = {
  layers: {},
  dartboard: {},
  backings: {},
};

const MATERIAL_NAMES: string[] = [
  "clay",
  "eye",
  "plaster",
  "wood",
  "steel",
  "floor",
  "wool",
  "leather",
  "satin",
  "knit",
  "denim",
  "backdrop",
  "plain",
  "smoke",
  "enamel",
];

let totalBytes = 0;

// 1. All 14 material layers x 2 tiers (512 rough, 1024 film)
for (const px of [512, 1024]) {
  for (const name of MATERIAL_NAMES) {
    const nums = materialNumbers(name as MaterialName);
    if (!nums?.layer) continue;
    const key = `${name}.${px}`;
    const file = `layer.${key}.webp`;
    const layer = makeLayer(nums.layer, px);
    totalBytes += writeLosslessWebp(path.join(OUT_DIR, file), px, px, layer.data);
    manifest.layers[key] = { file, px, slope: layer.slope };
  }
}

// 2. Dartboard x 2 tiers (256 rough, 512 film)
// For the next reader of the flat files (the lead's B4364 (2), Dec 8, 2026; a comment only, no code moved):
// dartboard.256.webp and dartboard.512.webp are the board as drawn flipped top to bottom, and not flipped
// left to right. The maker's first row is the board's foot and the rows are written here as they are, while
// a WebP's first row is its top. So in the file alone the top group's 2 reads as a 5; on the board it is a
// 2. MEASURED on the 512 file, Dec 8: with the file flipped top to bottom the top group's first digit
// matches the 2's glyph in 34 of 35 cells (the 5's in 18); as stored it matches the 5's in 28, the 2's in 24.
for (const tier of ["rough", "film"] as const) {
  const size = tier === "rough" ? 256 : 512;
  const file = `dartboard.${size}.webp`;
  const tex = dartboardTexture(tier);
  totalBytes += writeLosslessWebp(path.join(OUT_DIR, file), size, size, tex.image.data as Uint8Array);
  manifest.dartboard[String(size)] = { file, size };
}

// 3. Fixed-size backings x 2 tiers
const [panelW, , panelH] = KINDS.ranking_card.size;
const panelAspect = panelW / panelH;

interface BackingSpec {
  kind: BackingKind;
  width: number;
  height: number;
  capPx: number;
  ground?: [number, number, number];
}

const specs: BackingSpec[] = [];
for (const tier of ["rough", "film"] as const) {
  const baseCap = capPxFor(tier, config);
  const rcCap = tier === "rough" ? Math.max(24, Math.round(baseCap * (46 / 70))) : baseCap;
  const rc = rankingCard(rcCap, false, panelAspect);
  const rl = rankingCardInsideLeft(baseCap, panelAspect);
  const ro = rankingCardOutside(baseCap, panelAspect);
  const hc = helpCard({ capPx: baseCap, hold: null });
  const cc = captionCard({ rows: ["There he is!"], face: null, speaker: "donnie", capPx: baseCap, config });
  specs.push(
    { kind: "card", width: rc.pixels.width, height: rc.pixels.height, capPx: rcCap, ground: [242, 234, 216] },
    { kind: "card", width: rl.pixels.width, height: rl.pixels.height, capPx: baseCap, ground: [242, 234, 216] },
    { kind: "card", width: ro.pixels.width, height: ro.pixels.height, capPx: baseCap, ground: [182, 170, 146] },
    { kind: "card", width: hc.pixels.width, height: hc.pixels.height, capPx: baseCap, ground: [242, 234, 218] },
    { kind: "soft", width: cc.pixels.width, height: cc.pixels.height, capPx: baseCap },
  );
}

for (const s of specs) {
  const key = backingKey(s.kind, s.width, s.height, s.capPx, s.ground);
  if (manifest.backings[key]) continue;
  const file = `backing.${key}.webp`;
  const px = makePixels(s.width, s.height);
  drawBacking(px, s.kind, s.capPx, false, s.ground as Colour | undefined);
  totalBytes += writeLosslessWebp(path.join(OUT_DIR, file), s.width, s.height, px.data);
  manifest.backings[key] = {
    file,
    width: s.width,
    height: s.height,
    kind: s.kind,
    capPx: s.capPx,
    ...(s.ground ? { ground: s.ground } : {}),
  };
}

fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(
  `Baked ${Object.keys(manifest.layers).length} layers, ${Object.keys(manifest.dartboard).length} dartboards, ${Object.keys(manifest.backings).length} backings (${(totalBytes / 1e6).toFixed(2)} MB total) -> public/baked/`,
);
