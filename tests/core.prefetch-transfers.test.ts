import { setImmediate } from "node:timers/promises";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { afterEach, expect, it, vi } from "vitest";
import { loadGlb, prefetchGlbs, tierGlbPaths } from "../src/core/prefetch";

const gate = <T>() => {
  let release!: (value: T) => void;
  const pending = new Promise<T>(resolve => { release = resolve; });
  return { pending, release };
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("observes all model bytes once, even after the loader claims a pending transfer, without waiting for parsing", async () => {
  const base = "/transfers/";
  const paths = tierGlbPaths("rough", base);
  const body = gate<ArrayBuffer>();
  const parsing = gate<GLTF>();
  const bytes = new ArrayBuffer(13);
  const get = vi.fn(async (url: string) => ({
    ok: true, arrayBuffer: () => url === paths[0] ? body.pending : Promise.resolve(new ArrayBuffer(1)),
  }));
  vi.stubGlobal("window", {});
  vi.stubGlobal("fetch", get);
  const loader = new GLTFLoader();
  const model = {} as GLTF;
  const parse = vi.spyOn(loader, "parseAsync").mockImplementation(async data => data === bytes ? parsing.pending : model);
  const fallback = vi.spyOn(loader, "loadAsync").mockResolvedValue(model);
  const done = vi.fn();
  const first = prefetchGlbs("rough", base).then(done);
  const shared = prefetchGlbs("rough", base).then(done);
  expect(get.mock.calls.map(([url]) => url)).toEqual(paths);
  const claimed = loadGlb(paths[0], loader);
  await Promise.all(paths.slice(1).map(url => loadGlb(url, loader)));
  await setImmediate(); // Drain already-resolved promises, not a wall-time deadline.
  expect(done).not.toHaveBeenCalled();
  expect(parse).toHaveBeenCalledTimes(paths.length - 1);
  body.release(bytes);
  await setImmediate();
  expect(done).toHaveBeenCalledTimes(2);
  expect(parse).toHaveBeenCalledWith(bytes, "");
  expect(fallback).not.toHaveBeenCalled();
  parsing.release(model);
  await Promise.all([first, shared]);
  expect(await claimed).toBe(model);
  await loadGlb(paths[0], loader);
  expect(fallback).toHaveBeenCalledExactlyOnceWith(paths[0]);
});

it("settles missed transfers and leaves only those models to the normal loader", async () => {
  const base = "/missing/";
  const paths = tierGlbPaths("film", base);
  vi.stubGlobal("window", {});
  vi.stubGlobal("fetch", async (url: string) => {
    if (url === paths[0]) throw new TypeError("offline");
    if (url === paths[1]) return new Response(null, { status: 503 });
    if (url === paths[2]) return { ok: true, arrayBuffer: async () => { throw new Error("short body"); } };
    return new Response(new Uint8Array([1]));
  });
  const loader = new GLTFLoader();
  const parse = vi.spyOn(loader, "parseAsync").mockResolvedValue({} as GLTF);
  const fallback = vi.spyOn(loader, "loadAsync").mockResolvedValue({} as GLTF);
  await prefetchGlbs("film", base);
  await Promise.all(paths.map(url => loadGlb(url, loader)));
  expect(fallback.mock.calls.map(([url]) => url)).toEqual(paths.slice(0, 3));
  expect(parse).toHaveBeenCalledTimes(paths.length - 3);
});
