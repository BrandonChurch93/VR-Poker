// B1846 (2) & B1557 (2): Shared blind-sheet helpers.
// Guarantees that:
//   (1) Every cell's record carries the sha256 & byte size of the exact head GLB file it drew.
//   (2) Every cell's record carries the read-back tick from the page after the draw.
//   (3) Rough and film cells for the same condition and lens differ in pixels (throws if identical).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "../..");

export const headFileInfo = (man, tier, rootDir = ROOT) => {
  if (tier !== "rough" && tier !== "film") {
    throw new Error(`Invalid tier "${tier}" (expected "rough" or "film")`);
  }
  const headFile = `public/assets/men/${String(man).toLowerCase()}-head.${tier}.glb`;
  const abs = resolve(rootDir, headFile);
  const buf = readFileSync(abs);
  const headSha256 = createHash("sha256").update(buf).digest("hex");
  return { headFile, headSha256, headBytes: buf.length };
};

export const countDifferingBytes = (a, b) => {
  const n = Math.min(a.length, b.length);
  let diff = Math.abs(a.length - b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
};

export const buildCellRecord = ({
  cell,
  man,
  tier,
  condition,
  lensDeg,
  askedTick,
  readBackTick,
  png,
  rootDir = ROOT,
}) => {
  if (!Number.isFinite(askedTick) || !Number.isFinite(readBackTick)) {
    throw new Error(`blind sheet cell ${cell}: non-finite tick (asked=${askedTick}, readBack=${readBackTick})`);
  }
  if (readBackTick !== askedTick) {
    throw new Error(`blind sheet cell ${cell}: read-back tick ${readBackTick} differs from asked tick ${askedTick}`);
  }
  const { headFile, headSha256, headBytes } = headFileInfo(man, tier, rootDir);
  const pngSha256 = createHash("sha256").update(png).digest("hex");
  return {
    cell: String(cell),
    man,
    tier,
    condition,
    lensDeg,
    askedTick,
    readBackTick,
    headFile,
    headSha256,
    headBytes,
    pngSha256,
  };
};

export const assertTwoTiersDiffer = (entries) => {
  const byKey = new Map();
  for (const e of entries) {
    const key = `${e.record.man}|${e.record.condition}|${e.record.lensDeg}`;
    const bucket = byKey.get(key) ?? {};
    bucket[e.record.tier] = e;
    byKey.set(key, bucket);
  }
  for (const [key, pair] of byKey.entries()) {
    if (pair.rough && pair.film) {
      if (pair.rough.record.headSha256 === pair.film.record.headSha256) {
        throw new Error(`blind sheet ${key}: rough and film headSha256 are identical (${pair.rough.record.headSha256})`);
      }
      const diff = countDifferingBytes(pair.rough.png, pair.film.png);
      if (diff === 0) {
        throw new Error(
          `blind sheet ${key}: rough (cell ${pair.rough.record.cell}) and film (cell ${pair.film.record.cell}) PNGs are identical (0 differing bytes); both tiers must differ in px`,
        );
      }
    }
  }
};
