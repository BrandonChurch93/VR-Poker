// B920 (2) / B922 (4): `src/faces/store.ts` asks for wordless voice sidecar `.json` files
// ONLY for ids held by `public/audio/manifest.json` (`manifest.items[id]`) and ONLY in the
// single set the page plays (`first` or `second`), so a list-read night of seed 2 produces
// zero 404 responses.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { clearManifestCache, loadFaceIndex, loadPerformance, loadPerformances } from "../src/faces/store";
import { readManifest } from "../src/sound/manifest";
import { readTheList } from "../src/sound/testing/listread";

type ScriptLine = { id: string; kind?: string; words?: string };
const SCRIPT_LINES = JSON.parse(readFileSync(join(resolve(__dirname, ".."), "script/lines.json"), "utf8")) as ScriptLine[];

const ROOT = resolve(__dirname, "..");
const PUBLIC_DIR = join(ROOT, "public");

const installDiskFetch = () => {
  const asked: { url: string; status: number }[] = [];
  const orig = globalThis.fetch;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    const url = String(input);
    const rel = url.replace(/^\/+/, "");
    const disk = join(PUBLIC_DIR, rel);
    if (!existsSync(disk)) {
      asked.push({ url, status: 404 });
      return new Response("Not Found", { status: 404 });
    }
    asked.push({ url, status: 200 });
    const body = readFileSync(disk, "utf8");
    return new Response(body, { status: 200, headers: { "content-type": "application/json" } });
  }) as typeof fetch;
  return {
    asked,
    restore: () => {
      globalThis.fetch = orig;
    },
  };
};

describe("src/faces/store.ts sidecar loading (B920 (2))", () => {
  afterEach(() => {
    clearManifestCache();
  });

  it("asks only for manifest-held wordless ids and only in the active set (first vs second)", async () => {
    const manifest = readManifest(JSON.parse(readFileSync(join(PUBLIC_DIR, "audio/manifest.json"), "utf8"))).manifest;
    const unshippedWordless = SCRIPT_LINES
      .filter((l) => (l.words === "" || l.kind === "cue") && !(l.id in manifest.items))
      .slice(0, 3)
      .map((l) => l.id);
    // When every wordless/cue row is shipped in the manifest, omit one real wordless row from a cloned
    // manifest so its /faces/<id>.json still resolves (200) while its /audio/ sidecar must not be fetched.
    let activeManifest = manifest;
    let unshippedIds = unshippedWordless;
    if (unshippedIds.length === 0) {
      const heldOut = SCRIPT_LINES.find(
        (l) => (l.words === "" || l.kind === "cue") && l.id !== "F1.03" && l.id !== "C6.21" && l.id in manifest.items,
      );
      expect(heldOut).toBeDefined();
      unshippedIds = [heldOut!.id];
      const trimmedItems = { ...manifest.items };
      delete trimmedItems[heldOut!.id];
      activeManifest = { ...manifest, items: trimmedItems };
    }
    const disk = installDiskFetch();
    try {
      // Shipped wordless rows (F1.03, C6.21) + manifest-absent ids on set "first" (opus)
      const first = await loadPerformances({
        url: "/faces",
        ids: ["F1.03", "C6.21", ...unshippedIds],
        manifest: activeManifest,
        set: "first",
      });
      const fourOhFoursFirst = disk.asked.filter((r) => r.status === 404);
      expect(fourOhFoursFirst).toEqual([]);
      expect(disk.asked.some((r) => r.url === "/audio/opus/voice/F1.03.json")).toBe(true);
      expect(disk.asked.some((r) => r.url === "/audio/opus/voice/C6.21.json")).toBe(true);
      expect(disk.asked.some((r) => r.url.includes("/audio/mp3/"))).toBe(false);
      for (const id of unshippedIds) {
        expect(disk.asked.some((r) => r.url.includes(`${id}.json`) && r.url.includes("/audio/"))).toBe(false);
      }
      expect(first.get("F1.03")?.sound?.bursts.length).toBeGreaterThan(0);
      expect(first.get("C6.21")?.sound?.bursts.length).toBeGreaterThan(0);

      // Active set "second" (mp3) asks only mp3 and never opus
      disk.asked.length = 0;
      const pSecond = await loadPerformance("/faces", "F1.03", { manifest, set: "second" });
      expect(disk.asked.filter((r) => r.status === 404)).toEqual([]);
      expect(disk.asked.some((r) => r.url === "/audio/mp3/voice/F1.03.json")).toBe(true);
      expect(disk.asked.some((r) => r.url.includes("/audio/opus/"))).toBe(false);
      expect(pSecond?.sound?.bursts.length).toBeGreaterThan(0);
    } finally {
      disk.restore();
    }
  });

  it("a list-read night of seed 2 asks no address that answers 404", async () => {
    await readTheList();
    const set = makeSystems();
    const engine = createEngine({ seed: 2, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const ids = new Set<string>();
    let ticks = 0;
    while (!engine.world.game.over && ticks++ < 400000) {
      engine.step(1);
      for (const s of engine.world.talk.started) ids.add(s.lineId);
    }
    expect(engine.world.game.over).toBe(true);
    expect(ids.size).toBeGreaterThan(0);

    // Also include every row in public/faces/index.json (as the scene loader does on page start).
    const disk = installDiskFetch();
    try {
      const idx = await loadFaceIndex("/faces");
      expect(idx).not.toBeNull();
      const allIds = [...new Set([...ids, ...Object.keys(idx!.rows)])];
      await loadPerformances({ url: "/faces", ids: allIds });
      const fourOhFours = disk.asked.filter((r) => r.status === 404);
      expect(fourOhFours).toEqual([]);
      // Only the single active set (opus) was queried for voice sidecars, never mp3.
      expect(disk.asked.some((r) => r.url.includes("/audio/opus/voice/") && r.url.endsWith(".json"))).toBe(true);
      expect(disk.asked.some((r) => r.url.includes("/audio/mp3/voice/"))).toBe(false);
    } finally {
      disk.restore();
    }
  }, 180_000);
});
