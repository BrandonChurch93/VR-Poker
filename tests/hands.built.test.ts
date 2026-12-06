// The built clay hands in the game (src/hands/built.ts) and what the hands' system does where they cannot be had.
// In a browser a hand file that does not load is an error thrown by name: nothing is drawn in the hands' place, and
// no ball or stick is built (B441: nothing ships with a stand-in). With no browser there is nothing to load.
import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import type { Stage } from "../src/core/world";
import { builtHandFile, loadBuiltHands } from "../src/hands/built";
import { handsSystem } from "../src/hands";
import { tablePort } from "../src/hands/table-port";

// The balls-and-sticks builder with a counter on it: the same builder, and how often it was called.
vi.mock("../src/hands/draw", async (original) => {
  const real = await original<typeof import("../src/hands/draw")>();
  return { ...real, buildHands: vi.fn(real.buildHands) };
});
import { buildHands } from "../src/hands/draw";

const g = globalThis as Record<string, unknown>;
const loaderHad = GLTFLoader.prototype.loadAsync;
const had = { window: g.window, self: g.self, createImageBitmap: g.createImageBitmap };
afterEach(() => {
  GLTFLoader.prototype.loadAsync = loaderHad;
  vi.mocked(buildHands).mockClear();
  for (const [k, v] of Object.entries(had)) {
    if (v === undefined) delete g[k];
    else g[k] = v;
  }
});
/** As in a browser: `window` is there. The files are read off the disk by the loader given, where one is given. */
const asInABrowser = () => {
  g.window = globalThis;
  g.self = globalThis;
  g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
};
const stageOf = (tier: "film" | "rough" = "rough") => {
  const root = new THREE.Group();
  const flagged: string[] = [];
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string) => void flagged.push(id) } as unknown as Stage;
  return { stage, root, flagged };
};
const fromDisk = async (url: string) => {
  const buf = fs.readFileSync(path.resolve(process.cwd(), "public", url.replace(/^\//, "")));
  return new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, "");
};
const meshesUnder = (root: THREE.Object3D): number => {
  let n = 0;
  root.traverse((o) => void ((o as THREE.Mesh).isMesh && n++));
  return n;
};

describe("the built clay hands in the game", () => {
  it("with no browser there is nothing to load", async () => {
    expect(typeof window).toBe("undefined");
    const { stage, root } = stageOf();
    expect(await loadBuiltHands(stage)).toBeNull();
    expect(root.children).toEqual([]);
  });

  it("in a browser both hands of the tier are loaded, posed from the world and taken away again; nothing is flagged", async () => {
    asInABrowser();
    const { stage, root, flagged } = stageOf("rough");
    const asked: string[] = [];
    const built = await loadBuiltHands(stage, (url) => (asked.push(url), fromDisk(url)));
    expect(built).not.toBeNull();
    expect(asked.sort()).toEqual([builtHandFile("/", "left", "rough"), builtHandFile("/", "right", "rough")]);
    expect(root.children.map((c) => c.name).sort()).toEqual(["hands.built.left", "hands.built.right"]);
    expect(flagged).toEqual([]);
    const engine = createEngine({ seed: 3, config, systems: [handsSystem(tablePort)] });
    engine.step(2);
    built!.draw(engine.world);
    for (const side of ["left", "right"] as const) {
      const at = root.getObjectByName(`hands.built.${side}`)!.position;
      const wrist = engine.world.hands[side].wrist.p;
      expect(Math.hypot(at.x - wrist[0], at.y - wrist[1], at.z - wrist[2])).toBeLessThan(1e-9);
    }
    built!.dispose();
    built!.dispose();
    expect(root.children).toEqual([]);
  });

  it("in a browser a hand file that does not load is an error by name, and nothing is left on the stage", async () => {
    asInABrowser();
    const { stage, root } = stageOf("film");
    const lost = async (url: string) => (url.includes("right-hand") ? Promise.reject(new Error("404")) : fromDisk(url));
    await expect(loadBuiltHands(stage, lost)).rejects.toThrow(/the built right hand did not load \(\/models\/hands\/right-hand\.film\.glb\): 404/);
    expect(root.children).toEqual([]);
  });

  it("the hands' system: in a browser with no file to be had the build fails and no ball, stick or other shape is built; with no browser the skeleton's balls are", async () => {
    // no browser: the joints' balls and bones, for tests
    const node = stageOf();
    const a = handsSystem(tablePort);
    await a.build!(node.stage, {} as never);
    expect(node.root.children.map((c) => c.name)).toEqual(["hands.left-hand", "hands.right-hand"]);
    expect(node.flagged).toEqual([]);
    a.dispose?.();
    // a browser where the files cannot be fetched (no server behind the page's address here)
    asInABrowser();
    const page = stageOf();
    const b = handsSystem(tablePort);
    await expect(Promise.resolve(b.build!(page.stage, {} as never))).rejects.toThrow(/hands: the built (left|right) hand did not load/);
    expect(meshesUnder(page.root)).toBe(0);
    expect(page.flagged).toEqual([]);
    // and drawing after the failed build draws nothing and does not throw
    const engine = createEngine({ seed: 3, config, systems: [b] });
    engine.step(1);
    expect(() => b.draw?.(engine.world, { dt: 1 / 72, alpha: 0, time: 0 } as never)).not.toThrow();
    expect(meshesUnder(page.root)).toBe(0);
    b.dispose?.();
  });

  it("the balls-and-sticks builder is never called in a browser, whether the hand files load or not; with no browser it is called once (B473, 3)", async () => {
    // no browser: called once (so the counter is on the builder the system calls)
    const node = stageOf();
    const a = handsSystem(tablePort);
    await a.build!(node.stage, {} as never);
    expect(vi.mocked(buildHands)).toHaveBeenCalledTimes(1);
    a.dispose?.();
    vi.mocked(buildHands).mockClear();
    // a browser whose hand files load (read off the disk in the network's place): the two clay hands and nothing else
    asInABrowser();
    GLTFLoader.prototype.loadAsync = ((url: string) => fromDisk(url)) as typeof GLTFLoader.prototype.loadAsync;
    for (const tier of ["rough", "film"] as const) {
      const page = stageOf(tier);
      const b = handsSystem(tablePort);
      await b.build!(page.stage, {} as never);
      expect(page.root.children.map((c) => c.name).sort()).toEqual(["hands.built.left", "hands.built.right"]);
      expect(page.flagged).toEqual([]);
      // built again (a tier switch): still never
      await b.build!(page.stage, {} as never);
      expect(page.root.children.map((c) => c.name).sort()).toEqual(["hands.built.left", "hands.built.right"]);
      b.dispose?.();
      expect(page.root.children).toEqual([]);
    }
    expect(vi.mocked(buildHands)).toHaveBeenCalledTimes(0);
    // a browser whose hand files do not load: the build fails, and still never
    GLTFLoader.prototype.loadAsync = (() => Promise.reject(new Error("404"))) as typeof GLTFLoader.prototype.loadAsync;
    const lost = stageOf();
    const c = handsSystem(tablePort);
    await expect(Promise.resolve(c.build!(lost.stage, {} as never))).rejects.toThrow(/did not load/);
    expect(vi.mocked(buildHands)).toHaveBeenCalledTimes(0);
    c.dispose?.();
  });
});
