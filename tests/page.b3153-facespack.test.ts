import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { readLaughSound } from "../src/faces/laugh-sound";
import { readPerformance } from "../src/faces/performance";
import { isFirstNightLine } from "../src/sound/loader";

const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const PUBLIC_FACES = path.join(ROOT, "public", "faces");
const PUBLIC_OPUS = path.join(ROOT, "public", "audio", "opus");

const walkJson = (dir: string): string[] => {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (d: string) => {
    for (const name of fs.readdirSync(d).sort()) {
      const p = path.join(d, name);
      if (fs.statSync(p).isDirectory()) walk(p);
      else if (p.endsWith(".json")) out.push(p);
    }
  };
  walk(dir);
  return out;
};

describe("B3153 faces pack: trim dead sidecars + unused row metadata and split later-night rows", () => {
  it("keeps pre-Sit-down faces pack <= 2.2 MB with only first-night rows and valid laugh sidecars, while preserving identical readPerformance and readLaughSound values for all 657 rows and 627 sidecars", () => {
    if (!fs.existsSync(path.join(DIST, "packs", "manifest.json"))) {
      execSync("VRP_SKIP_LOBBY_STILL=1 npm run build", { cwd: ROOT, stdio: "inherit" });
    }
    const manifest = JSON.parse(fs.readFileSync(path.join(DIST, "packs", "manifest.json"), "utf8")) as {
      faces: string | null;
      facesLater?: string | null;
      sizes: Record<string, number>;
    };
    expect(manifest.faces).toBeTruthy();
    const facesPath = path.join(DIST, manifest.faces!);
    const facesBytes = fs.statSync(facesPath).size;

    const facesPack = JSON.parse(fs.readFileSync(facesPath, "utf8")) as {
      v: number;
      index: unknown;
      rows: Record<string, unknown>;
      sidecars: Record<string, unknown>;
    };

    const facesLaterPack = manifest.facesLater
      ? (JSON.parse(fs.readFileSync(path.join(DIST, manifest.facesLater), "utf8")) as {
          v: number;
          rows: Record<string, unknown>;
          sidecars: Record<string, unknown>;
        })
      : null;

    // 1. Pre-Sit-down pack size bound (5.01 MB before -> ~1.83 MB after).
    expect(facesBytes).toBeLessThanOrEqual(2_200_000);
    // 2. Later-night rows are split out into facesLater.
    expect(manifest.facesLater).toBeTruthy();
    expect(facesLaterPack).not.toBeNull();
    for (const id of Object.keys(facesPack.rows)) {
      expect(isFirstNightLine(id)).toBe(true);
    }
    for (const id of Object.keys(facesLaterPack!.rows)) {
      expect(isFirstNightLine(id)).toBe(false);
    }

    // 3. Every sidecar kept in faces/facesLater must be a valid laugh sidecar (0 dead sidecars).
    const allPackedSidecars: Record<string, unknown> = {
      ...facesPack.sidecars,
      ...(facesLaterPack?.sidecars ?? {}),
    };
    for (const [k, v] of Object.entries(allPackedSidecars)) {
      expect(readLaughSound(v), `dead sidecar kept: ${k}`).not.toBeNull();
    }

    // 4. Value-for-value parity across ALL 657 raw face rows.
    const allPackedRows: Record<string, unknown> = {
      ...facesPack.rows,
      ...(facesLaterPack?.rows ?? {}),
    };
    const rawFaceFiles = walkJson(PUBLIC_FACES).filter((f) => path.basename(f) !== "index.json");
    expect(Object.keys(allPackedRows).length).toBe(rawFaceFiles.length);
    for (const file of rawFaceFiles) {
      const id = path.basename(file, ".json");
      const rawPerf = readPerformance(JSON.parse(fs.readFileSync(file, "utf8")));
      const packedPerf = readPerformance(allPackedRows[id]);
      expect(packedPerf, `performance mismatch for ${id}`).toEqual(rawPerf);
    }

    // 5. Value-for-value parity across ALL 627 raw sidecars.
    const rawSidecarFiles = walkJson(PUBLIC_OPUS);
    for (const file of rawSidecarFiles) {
      const key = path.relative(path.join(ROOT, "public"), file).split(path.sep).join("/");
      const rawLaugh = readLaughSound(JSON.parse(fs.readFileSync(file, "utf8")));
      const packedLaugh = allPackedSidecars[key] ? readLaughSound(allPackedSidecars[key]) : null;
      expect(packedLaugh, `laugh sidecar mismatch for ${key}`).toEqual(rawLaugh);
    }

    console.log(
      `B3153 faces pack MEASURED: faces=${(facesBytes / 1e6).toFixed(2)}MB (${Object.keys(facesPack.rows).length} rows, ${Object.keys(facesPack.sidecars).length} sidecars), facesLater=${(fs.statSync(path.join(DIST, manifest.facesLater!)).size / 1e6).toFixed(2)}MB (${Object.keys(facesLaterPack!.rows).length} rows, ${Object.keys(facesLaterPack!.sidecars).length} sidecars), parity=${rawFaceFiles.length} rows + ${rawSidecarFiles.length} sidecars`,
    );
  });
});
