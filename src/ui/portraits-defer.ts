// B3198 (2): Defers loading the three UI speaker portraits (/assets/ui/portrait-{sal,vince,donnie}.png,
// ~1.16 MB total) until after firstDrawEnd in live mode, while gating Sit down via portraitsButtonReady()
// so no caption plate is ever drawn before all three built-head portraits have arrived.
// Kept free of three.js so src/main.ts can coordinate without pulling src/ui/words3d.ts eagerly.

let deferMode = false;
let begun = false;
let loader: (() => Promise<void>) | null = null;
let loadPromise: Promise<void> | null = null;
let resolveGate: (() => void) | null = null;
let gatePromise: Promise<void> | null = null;

export const deferPortraits = (on: boolean): void => {
  deferMode = on;
  begun = false;
  loader = null;
  loadPromise = null;
  resolveGate = null;
  gatePromise = on
    ? new Promise<void>((resolve) => {
        resolveGate = resolve;
      })
    : null;
};

/** Called by buildWords() to register its portrait loader. Returns true if loading is deferred past firstDrawEnd. */
export const registerPortraitLoader = (start: () => Promise<void>): boolean => {
  if (!deferMode || begun) return false;
  loader = start;
  return true;
};

/** Starts fetching the deferred portraits after firstDrawEnd. Idempotent. */
export const beginDeferredPortraits = (): Promise<void> => {
  if (!deferMode) return Promise.resolve();
  begun = true;
  if (!loadPromise) {
    const start = loader;
    loader = null;
    loadPromise = (start ? start() : Promise.resolve()).finally(() => {
      resolveGate?.();
      resolveGate = null;
    });
  }
  return loadPromise;
};

/** Resolves once all deferred portraits have finished loading (or immediately when not deferred). */
export const portraitsButtonReady = (): Promise<void> => {
  if (!deferMode) return Promise.resolve();
  if (loadPromise) return loadPromise;
  return gatePromise ?? Promise.resolve();
};

/**
 * Pure-CPU 8-bit RGB/RGBA non-interlaced PNG decoder using the browser's built-in DecompressionStream("deflate").
 * Decodes portrait PNGs after firstDrawEnd without touching 2D canvas GPU readback (which otherwise blocks on
 * the active WebGL frame queue in software-rendered browsers). Returns null for unsupported PNG formats so the
 * caller can fall back to HTMLImageElement + canvas.
 */
export const decodePngRgba = async (
  buf: ArrayBuffer,
): Promise<{ width: number; height: number; data: Uint8ClampedArray } | null> => {
  if (typeof DecompressionStream === "undefined") return null;
  const bytes = new Uint8Array(buf);
  if (bytes.length < 33) return null;
  // PNG signature: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] !== 0x89 ||
    bytes[1] !== 0x50 ||
    bytes[2] !== 0x4e ||
    bytes[3] !== 0x47 ||
    bytes[4] !== 0x0d ||
    bytes[5] !== 0x0a ||
    bytes[6] !== 0x1a ||
    bytes[7] !== 0x0a
  ) {
    return null;
  }
  const view = new DataView(buf);
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatParts: Uint8Array[] = [];
  let idatTotal = 0;
  let off = 8;
  while (off + 12 <= bytes.length) {
    const len = view.getUint32(off);
    const type = view.getUint32(off + 4);
    const dataStart = off + 8;
    const dataEnd = dataStart + len;
    if (dataEnd + 4 > bytes.length) return null;
    if (type === 0x49484452 /* IHDR */) {
      if (len < 13) return null;
      width = view.getUint32(dataStart);
      height = view.getUint32(dataStart + 4);
      bitDepth = bytes[dataStart + 8]!;
      colorType = bytes[dataStart + 9]!;
      interlace = bytes[dataStart + 12]!;
    } else if (type === 0x49444154 /* IDAT */) {
      idatParts.push(bytes.subarray(dataStart, dataEnd));
      idatTotal += len;
    } else if (type === 0x49454e44 /* IEND */) {
      break;
    }
    off = dataEnd + 4;
  }
  if (width <= 0 || height <= 0 || bitDepth !== 8 || (colorType !== 2 && colorType !== 6) || interlace !== 0 || idatTotal === 0) {
    return null;
  }
  const idat = new Uint8Array(idatTotal);
  let pos = 0;
  for (const part of idatParts) {
    idat.set(part, pos);
    pos += part.length;
  }
  const inflated = new Uint8Array(
    await new Response(new Blob([idat]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer(),
  );
  const bpp = colorType === 6 ? 4 : 3;
  const stride = width * bpp;
  if (inflated.length < height * (stride + 1)) return null;
  const raw = new Uint8Array(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = inflated[y * (stride + 1)]!;
    const srcOff = y * (stride + 1) + 1;
    const dstOff = y * stride;
    const prevOff = (y - 1) * stride;
    if (filter === 0) {
      raw.set(inflated.subarray(srcOff, srcOff + stride), dstOff);
    } else if (filter === 1) {
      for (let x = 0; x < stride; x++) {
        const left = x >= bpp ? raw[dstOff + x - bpp]! : 0;
        raw[dstOff + x] = (inflated[srcOff + x]! + left) & 0xff;
      }
    } else if (filter === 2) {
      for (let x = 0; x < stride; x++) {
        const up = y > 0 ? raw[prevOff + x]! : 0;
        raw[dstOff + x] = (inflated[srcOff + x]! + up) & 0xff;
      }
    } else if (filter === 3) {
      for (let x = 0; x < stride; x++) {
        const left = x >= bpp ? raw[dstOff + x - bpp]! : 0;
        const up = y > 0 ? raw[prevOff + x]! : 0;
        raw[dstOff + x] = (inflated[srcOff + x]! + ((left + up) >> 1)) & 0xff;
      }
    } else if (filter === 4) {
      for (let x = 0; x < stride; x++) {
        const a = x >= bpp ? raw[dstOff + x - bpp]! : 0;
        const b = y > 0 ? raw[prevOff + x]! : 0;
        const c = y > 0 && x >= bpp ? raw[prevOff + x - bpp]! : 0;
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        raw[dstOff + x] = (inflated[srcOff + x]! + pr) & 0xff;
      }
    } else {
      return null;
    }
  }
  if (bpp === 4) {
    return { width, height, data: new Uint8ClampedArray(raw.buffer, raw.byteOffset, raw.byteLength) };
  }
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let i = 0, j = 0; i < raw.length; i += 3, j += 4) {
    rgba[j] = raw[i]!;
    rgba[j + 1] = raw[i + 1]!;
    rgba[j + 2] = raw[i + 2]!;
    rgba[j + 3] = 255;
  }
  return { width, height, data: rgba };
};
