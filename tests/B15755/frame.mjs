// Packet codec: RGB8 PNG with filter 4 on every row. GL bytes are bottom-up,
// PNG and the accompanying CSV use top-left coordinates. No resizing or quantizing.
import { strict as assert } from "node:assert";
import { deflateSync, inflateSync } from "node:zlib";

const W = 1280, H = 720, stride = 1 + 3 * W;
const signature = Buffer.from("89504e470d0a1a0a", "hex");
const header = Buffer.from("00000500000002d00802000000", "hex");

function chunk(tag, data) {
  const bytes = Buffer.alloc(12 + data.length);
  bytes.writeUInt32BE(data.length);
  bytes.write(tag, 4);
  data.copy(bytes, 8);
  let crc = -1;
  for (let i = 4; i < bytes.length - 4; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  bytes.writeUInt32BE((crc ^ -1) >>> 0, bytes.length - 4);
  return bytes;
}

function transform(rgba, rows, decode) {
  for (let y = 0; y < H; y++) {
    if (decode) assert.equal(rows[y * stride], 4);
    else rows[y * stride] = 4;
    for (let x = 0; x < W; x++) {
      const index = ((H - 1 - y) * W + x) * 4;
      if (decode) rgba[index + 3] = 255;
      else assert.equal(rgba[index + 3], 255, "nonopaque canvas");
      for (let k = 0; k < 3; k++) {
        const i = index + k, j = y * stride + 1 + 3 * x + k;
        const l = x ? rgba[i - 4] : 0;
        const u = y ? rgba[i + 4 * W] : 0;
        const d = x && y ? rgba[i + 4 * W - 4] : 0;
        const a = Math.abs(u - d), b = Math.abs(l - d), c = Math.abs(l + u - 2 * d);
        const prediction = a <= b && a <= c ? l : b <= c ? u : d;
        if (decode) rgba[i] = rows[j] + prediction;
        else rows[j] = rgba[i] - prediction;
      }
    }
  }
}

export function encode(rgba) {
  assert.equal(rgba.length, W * H * 4);
  const rows = Buffer.alloc(H * stride);
  transform(rgba, rows, false);
  return Buffer.concat([signature, chunk("IHDR", header),
    chunk("IDAT", deflateSync(rows, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

export function decode(png) {
  assert(png.subarray(0, 8).equals(signature) && png.subarray(16, 29).equals(header));
  assert.equal(png.toString("ascii", 37, 41), "IDAT");
  const rows = inflateSync(png.subarray(41, 41 + png.readUInt32BE(33)), { maxOutputLength: H * stride });
  assert.equal(rows.length, H * stride);
  const rgba = Buffer.alloc(W * H * 4);
  transform(rgba, rows, true);
  return rgba;
}

export function restore(rgba, csv) {
  const result = Buffer.from(rgba);
  for (const row of csv.trimEnd().split("\n").slice(1)) {
    const [x,y,,,r,g,b,R,G,B] = row.split(",").map(Number);
    assert(Number.isInteger(x) && x >= 0 && x < W && Number.isInteger(y) && y >= 0 && y < H);
    const i = ((H - 1 - y) * W + x) * 4;
    assert(rgba[i] === r && rgba[i+1] === g && rgba[i+2] === b, "delta input mismatch");
    result.set([R,G,B], i);
  }
  return result;
}
