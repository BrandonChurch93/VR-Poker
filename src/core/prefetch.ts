// B2599 (2): Parallel startup prefetch for the tier's 11 .glb models so network fetches run beside
// sound.prepare() and preloadBakedPictures() while buildSystems() keeps its exact deterministic
// scene-graph insertion order. Each prefetched ArrayBuffer is consumed once via GLTFLoader.parseAsync()
// (zero duplicate fetches, even when served with Cache-Control: no-store) and freed immediately.
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { noteRoomProgress } from "./packs";
import { jpegProfile } from "./jpeg-profile";
import type { Stage } from "./world";

const prefetched = new Map<string, Promise<ArrayBuffer | null>>();
let glbTotal = 11;
let glbScore = 0;
const bumpRoom = (delta: number): void => {
  glbScore += delta;
  noteRoomProgress(glbScore / Math.max(1, glbTotal));
};

const normalizeUrl = (url: string): string => {
  if (typeof location === "undefined") return url;
  try {
    return new URL(url, location.href).href;
  } catch {
    return url;
  }
};

/** The 11 .glb asset paths loaded by buildSystems() for a tier. */
export const tierGlbPaths = (tier: Stage["tier"], base = "./"): string[] => {
  const set = tier === "film" ? "film" : "rough";
  return [
    `${base}models/hands/left-hand.${set}.glb`,
    `${base}models/hands/right-hand.${set}.glb`,
    `${base}models/table/table.${set}.glb`,
    `${base}models/table/table_props.${set}.glb`,
    `${base}assets/men/sal-head.${set}.glb`,
    `${base}assets/men/sal-body.${set}.glb`,
    `${base}assets/men/vince-head.${set}.glb`,
    `${base}assets/men/vince-body.${set}.glb`,
    `${base}assets/men/donnie-head.${set}.glb`,
    `${base}assets/men/donnie-body.${set}.glb`,
    `${base}models/room/room.${set}.glb`,
  ];
};

/** Reports when the tier's raw transfers settle, independently of GLTF parsing and scene construction. */
export const prefetchGlbs = async (tier: Stage["tier"], base = "./"): Promise<void> => {
  if (typeof window === "undefined" || typeof fetch !== "function") return;
  const paths = tierGlbPaths(tier, base);
  glbTotal = paths.length;
  const transfers: Promise<void>[] = [];
  for (const url of paths) {
    const key = normalizeUrl(url);
    const task = prefetched.get(key) ?? fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => {
        bumpRoom(0.3);
        return buf;
      })
      .catch(() => null);
    prefetched.set(key, task);
    // loadGlb can remove a pending entry immediately. Observe it here, and
    // never retain an already-consumed buffer waiting for a slower model.
    transfers.push(task.then(() => {}));
  }
  await Promise.all(transfers);
};

/**
 * Loads a .glb using an already-prefetched ArrayBuffer when available (consuming and freeing it once),
 * otherwise falls back to GLTFLoader.loadAsync(url) with identical semantics.
 */
export const loadGlb = async (url: string, loader: GLTFLoader = new GLTFLoader()): Promise<GLTF> => {
  // register() deduplicates the callback when the table and props share a loader.
  if (/(?:^|\/)(?:table|table_props|sal-head)\.(?:rough|film)\.glb(?:[?#]|$)/.test(url)) loader.register(jpegProfile);
  const key = normalizeUrl(url);
  const pending = prefetched.get(key);
  if (pending) {
    prefetched.delete(key);
    const buf = await pending;
    if (buf) {
      const gltf = await loader.parseAsync(buf, "");
      bumpRoom(0.7);
      return gltf;
    }
  }
  const gltf = await loader.loadAsync(url);
  bumpRoom(0.7);
  return gltf;
};
