import { existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it, vi } from "vitest";
import { config, look } from "../src/core/config";
import { tierGlbPaths } from "../src/core/prefetch";
import { playOnly, siteWorker } from "../src/core/release";
import { copy } from "../src/copy";
import { mountFace } from "../src/ui/faceview";
import type { BakedManifest } from "../src/world/baked";
// @ts-expect-error Node release tool.
import { playerAssets, playerOpening } from "../tools/lib/play-site.mjs";

const roots: string[] = [];
const live = { glbs: tierGlbPaths("rough", ""), pixels: look.materials.pixels.rough };
const fixture = () => {
  const dir = mkdtempSync(join(tmpdir(), "vrp-play-"));
  roots.push(dir);
  const put = (path: string, value = "file") => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), value);
  };
  for (const path of [...live.glbs, "models/test/test-head.rough.glb", "models/hands/build.rough.json",
    "models/room/room.rough.light.png", "models/room/room.rough.light.json"]) {
    put(path);
    put(path.replace(".rough.", ".film."));
  }
  const raw = readFileSync("public/baked/manifest.json", "utf8");
  const manifest = JSON.parse(raw) as BakedManifest;
  for (const group of Object.values(manifest)) {
    for (const entry of Object.values(group) as { file: string }[]) put("baked/" + entry.file);
  }
  put("baked/manifest.json", raw);
  linkSync(join(dir, "baked/manifest.json"), join(dir, "kept.json"));
  put("audio/opus/decode-test.ogg");
  put("audio/mp3/decode-test.mp3");
  return { dir, manifest, raw };
};

describe("the storage-free shared player", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    while (roots.length) rmSync(roots.pop()!, { recursive: true, force: true });
  });
  it("keeps exactly the live assets, both probes and the original manifest outside the copy", () => {
    const { dir, manifest, raw } = fixture();
    expect(playerAssets(dir, live)).toBeGreaterThan(live.glbs.length);
    for (const path of live.glbs) {
      expect(existsSync(join(dir, path))).toBe(true);
      expect(existsSync(join(dir, path.replace(".rough.", ".film.")))).toBe(false);
    }
    expect(readFileSync(join(dir, "kept.json"), "utf8")).toBe(raw);
    const reduced = JSON.parse(readFileSync(join(dir, "baked/manifest.json"), "utf8")) as BakedManifest;
    for (const [key, row] of Object.entries(manifest.layers)) {
      expect(reduced.layers[key]).toEqual(row.px === live.pixels ? row : undefined);
      expect(existsSync(join(dir, "baked", row.file))).toBe(row.px === live.pixels);
    }
    expect(Object.keys(reduced.dartboard)).toEqual(["256"]);
    expect(Object.values(reduced.backings).every((b) => b.capPx <= 80)).toBe(true);
    for (const path of ["audio/opus/decode-test.ogg", "audio/mp3/decode-test.mp3"]) expect(existsSync(join(dir, path))).toBe(true);
  });
  it("does not remove a single recording file when the paired live rig is absent", () => {
    const { dir, raw } = fixture();
    unlinkSync(join(dir, live.glbs[0]));
    expect(() => playerAssets(dir, live)).toThrow();
    expect(readFileSync(join(dir, "baked/manifest.json"), "utf8")).toBe(raw);
    expect(tierGlbPaths("film", "").every((p) => existsSync(join(dir, p)))).toBe(true);
  });
  it("has a regular module, first picture and retry independent of the game bundle", () => {
    const index = '<head><script type="module" crossorigin src="./assets/index-abc.js"></script></head><body></body>';
    const html = playerOpening(index, copy);
    expect(html.match(/assets\/index-abc\.js/g)).toHaveLength(1);
    expect(html.indexOf("opening-retry")).toBeLessThan(html.indexOf("assets/index-abc.js"));
    expect(html).toContain("./lobby-still.png");
    expect(html).not.toMatch(/serviceWorker|vr-poker\/held/);
    expect(() => playerOpening("<head></head><body></body>", copy)).toThrow(/entry module/);
  });
  it("never tries a worker in the player, tolerates a refused getter elsewhere and retains normal caching", () => {
    const get = vi.fn(() => { throw new DOMException("refused", "SecurityError"); });
    vi.stubGlobal("navigator", Object.defineProperty({}, "serviceWorker", { get }));
    vi.stubGlobal("__VR_POKER_PLAY_ONLY__", true);
    expect(playOnly()).toBe(true);
    expect(siteWorker()).toBeUndefined();
    expect(get).not.toHaveBeenCalled();
    vi.stubGlobal("__VR_POKER_PLAY_ONLY__", false);
    expect(siteWorker()).toBeUndefined();
    expect(get).toHaveBeenCalledOnce();
    const worker = {};
    vi.stubGlobal("navigator", { serviceWorker: worker });
    expect(siteWorker()).toBe(worker);
  });
  it("sends the live rig to the face viewer only on the player", async () => {
    const mountFaceViewer = vi.fn(() => ({ dispose: vi.fn() }));
    const ask = { container: {} as HTMLElement, config, man: "Vince" as const, lineId: null, stepped: true, url: "./" };
    for (const play of [true, false]) {
      vi.stubGlobal("__VR_POKER_PLAY_ONLY__", play);
      await mountFace(async () => ({ mountFaceViewer }), ask);
    }
    expect(mountFaceViewer).toHaveBeenNthCalledWith(1, expect.objectContaining({ tier: "rough" }));
    expect(mountFaceViewer).toHaveBeenNthCalledWith(2, expect.not.objectContaining({ tier: "rough" }));
  });
});
