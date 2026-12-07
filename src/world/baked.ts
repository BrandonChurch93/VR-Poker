// B2457 (2): Runtime loader for pre-baked lossless WebP pictures (14 material layers, dartboard,
// and fixed-size card/caption backings). Decodes with no colour conversion and no premultiplied alpha
// so every pixel matches the untouched makers value-for-value. Falls back to the maker and logs once
// in the console if a stored file is missing.
import { layerPixels } from "./look";
import type { Layer } from "./textures";

export type BakedTier = "rough" | "preview" | "film";

export interface BakedManifest {
  layers: Record<string, { file: string; px: number; slope: number }>;
  dartboard: Record<string, { file: string; size: number }>;
  backings: Record<
    string,
    {
      file: string;
      width: number;
      height: number;
      kind: "soft" | "card";
      capPx: number;
      ground?: [number, number, number];
    }
  >;
}

export interface BakedStats {
  loadedLayers: string[];
  loadedDartboards: number[];
  loadedBackings: string[];
  makerLayers: string[];
  makerDartboards: number[];
  makerBackings: string[];
  fallbacks: string[];
}

export const backingKey = (
  kind: "soft" | "card",
  width: number,
  height: number,
  capPx: number,
  ground?: readonly [number, number, number],
): string => {
  const g = ground ? ground.map((v) => v.toString(16).padStart(2, "0")).join("") : "default";
  return `${kind}_${width}x${height}_c${capPx}_${g}`;
};

const bakedLayers = new Map<string, Layer>();
const bakedDartboards = new Map<number, Uint8Array>();
const bakedBackings = new Map<string, Uint8ClampedArray>();

const expectedLayers = new Set<string>();
const expectedDartboards = new Set<number>();
const expectedBackings = new Set<string>();

const makerLayers = new Set<string>();
const makerDartboards = new Set<number>();
const makerBackings = new Set<string>();
const warnedFallbacks = new Set<string>();

let manifestLoaded: BakedManifest | null = null;
let preloadAttempted = false;
const preloadPromises = new Map<BakedTier, Promise<void>>();

const syncWindowStats = (): void => {
  if (typeof window === "undefined") return;
  (window as unknown as { __vrPokerBaked?: BakedStats }).__vrPokerBaked = bakedStats();
};

export const bakedStats = (): BakedStats => ({
  loadedLayers: [...bakedLayers.keys()],
  loadedDartboards: [...bakedDartboards.keys()],
  loadedBackings: [...bakedBackings.keys()],
  makerLayers: [...makerLayers],
  makerDartboards: [...makerDartboards],
  makerBackings: [...makerBackings],
  fallbacks: [...warnedFallbacks],
});

const warnFallbackOnce = (id: string, detail: string): void => {
  if (warnedFallbacks.has(id)) return;
  warnedFallbacks.add(id);
  console.warn(`[baked] missing stored picture for ${id}; falling back to maker (${detail})`);
  syncWindowStats();
};

// Shared offscreen WebGL2 FBO decoder: preserves exact RGBA bytes with zero colour-space
// conversion and zero alpha premultiplication (crucial when alpha < 255, e.g. layer tone channel).
interface GlDecoder {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  tex: WebGLTexture;
  fbo: WebGLFramebuffer;
}

let sharedDecoder: GlDecoder | null = null;

const getDecoder = (): GlDecoder | null => {
  if (sharedDecoder) return sharedDecoder;
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) return null;
  sharedDecoder = { canvas, gl, tex, fbo };
  return sharedDecoder;
};

const releaseDecoder = (): void => {
  if (!sharedDecoder) return;
  const { gl, tex, fbo, canvas } = sharedDecoder;
  sharedDecoder = null;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.deleteTexture(tex);
  gl.deleteFramebuffer(fbo);
  canvas.width = 1;
  canvas.height = 1;
  gl.getExtension("WEBGL_lose_context")?.loseContext();
};

export const decodeWebpRgba = async (blob: Blob, width: number, height: number): Promise<Uint8Array> => {
  const dec = getDecoder();
  if (!dec) throw new Error("WebGL2 unavailable for lossless WebP decode");
  const bmp = await createImageBitmap(blob, { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  try {
    const { gl, tex, fbo, canvas } = dec;
    if (canvas.width < width) canvas.width = width;
    if (canvas.height < height) canvas.height = height;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const out = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, out);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return out;
  } finally {
    bmp.close();
  }
};

const fetchRgba = async (url: string, width: number, height: number): Promise<Uint8Array | null> => {
  try {
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const blob = await resp.blob();
    return await decodeWebpRgba(blob, width, height);
  } catch {
    return null;
  }
};

export const preloadBakedPictures = (tier: BakedTier, baseUrl = "./baked"): Promise<void> => {
  if (typeof window === "undefined" || typeof fetch !== "function" || typeof createImageBitmap !== "function") {
    return Promise.resolve();
  }
  const existing = preloadPromises.get(tier);
  if (existing) return existing;
  const task = (async () => {
    preloadAttempted = true;
    syncWindowStats();

  if (!manifestLoaded) {
    try {
      const resp = await fetch(`${baseUrl}/manifest.json`);
      if (resp.ok) manifestLoaded = (await resp.json()) as BakedManifest;
    } catch {
      manifestLoaded = null;
    }
  }
  if (!manifestLoaded) {
    syncWindowStats();
    return;
  }

  const px = layerPixels(tier);
  const dartSize = tier === "rough" ? 256 : 512;
  const tasks: Promise<void>[] = [];

  for (const [key, entry] of Object.entries(manifestLoaded.layers)) {
    if (entry.px !== px || bakedLayers.has(key)) continue;
    expectedLayers.add(key);
    tasks.push(
      fetchRgba(`${baseUrl}/${entry.file}`, entry.px, entry.px).then((data) => {
        if (data) bakedLayers.set(key, { px: entry.px, data, slope: entry.slope });
      }),
    );
  }

  const dartEntry = manifestLoaded.dartboard[String(dartSize)];
  if (dartEntry && !bakedDartboards.has(dartSize)) {
    expectedDartboards.add(dartSize);
    tasks.push(
      fetchRgba(`${baseUrl}/${dartEntry.file}`, dartSize, dartSize).then((data) => {
        if (data) bakedDartboards.set(dartSize, data);
      }),
    );
  }

  for (const [key, entry] of Object.entries(manifestLoaded.backings)) {
    // Load backings matching this tier's capPx (rough uses 70 and 46 for rankingCard; film uses 105)
    const isRoughCap = entry.capPx <= 80;
    if ((tier === "rough") !== isRoughCap || bakedBackings.has(key)) continue;
    expectedBackings.add(key);
    tasks.push(
      fetchRgba(`${baseUrl}/${entry.file}`, entry.width, entry.height).then((data) => {
        if (data) bakedBackings.set(key, new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength));
      }),
    );
  }

  try {
    await Promise.all(tasks);
  } finally {
    releaseDecoder();
  }
  syncWindowStats();
  })();
  preloadPromises.set(tier, task);
  return task;
};

export const getBakedLayer = (name: string, px: number): Layer | undefined => {
  const key = `${name}.${px}`;
  const hit = bakedLayers.get(key);
  if (hit) return hit;
  if (preloadAttempted) {
    makerLayers.add(key);
    if (expectedLayers.has(key) || !manifestLoaded) {
      warnFallbackOnce(key, `layer.${key}.webp`);
    }
    syncWindowStats();
  }
  return undefined;
};

export const getBakedDartboard = (size: number): Uint8Array | undefined => {
  const hit = bakedDartboards.get(size);
  if (hit) return hit;
  if (preloadAttempted) {
    makerDartboards.add(size);
    if (expectedDartboards.has(size) || !manifestLoaded) {
      warnFallbackOnce(`dartboard.${size}`, `dartboard.${size}.webp`);
    }
    syncWindowStats();
  }
  return undefined;
};

export const getBakedBacking = (
  kind: "soft" | "card",
  width: number,
  height: number,
  capPx: number,
  ground?: readonly [number, number, number],
): Uint8ClampedArray | undefined => {
  const key = backingKey(kind, width, height, capPx, ground);
  const hit = bakedBackings.get(key);
  if (hit) return hit;
  if (preloadAttempted && expectedBackings.has(key)) {
    makerBackings.add(key);
    warnFallbackOnce(`backing.${key}`, `backing.${key}.webp`);
    syncWindowStats();
  }
  return undefined;
};
