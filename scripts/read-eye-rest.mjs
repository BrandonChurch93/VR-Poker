#!/usr/bin/env node
// B2232 (3): Reads eyeball_L and eyeball_R rest quaternions directly from a head GLB file's own
// glTF node record (never hardcoded). Used both as a CLI reader and imported by tests.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const RAD = Math.PI / 180;

/** Extracts the JSON chunk of a binary glTF (.glb) buffer. */
export const parseGlbJson = (buf) => {
  if (buf.length < 20 || buf.readUInt32LE(0) !== 0x46546c67) {
    throw new Error("read-eye-rest: not a valid GLB file");
  }
  const jsonLen = buf.readUInt32LE(12);
  const jsonType = buf.readUInt32LE(16);
  if (jsonType !== 0x4e4f534a) {
    throw new Error("read-eye-rest: first GLB chunk is not JSON");
  }
  return JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
};

/** Head-space yaw (deg, +left) and pitch (deg, +down) of node-local +Z under quaternion [x,y,z,w]. */
const forwardAnglesDeg = ([x, y, z, w]) => {
  const fx = 2 * (x * z + y * w);
  const fy = 2 * (y * z - x * w);
  const fz = 1 - 2 * (x * x + y * y);
  return {
    yaw: Math.atan2(fx, fz) / RAD,
    pitch: Math.atan2(-fy, Math.hypot(fx, fz)) / RAD,
  };
};

/**
 * Reads `eyeball_L` and `eyeball_R` rest quaternions (`[x, y, z, w]`) from a head `.glb` file.
 * When a node omits `rotation`, glTF defaults it to identity `[0, 0, 0, 1]`.
 */
export const readEyeRestFromGlb = (filePath) => {
  const buf = readFileSync(filePath);
  const sha256 = createHash("sha256").update(buf).digest("hex");
  const gltf = parseGlbJson(buf);
  const nodes = gltf.nodes ?? [];
  const find = (name) => {
    const node = nodes.find((n) => n.name === name);
    if (!node) throw new Error(`read-eye-rest: ${filePath} has no node named ${name}`);
    const r = node.rotation ?? [0, 0, 0, 1];
    return [Number(r[0]), Number(r[1]), Number(r[2]), Number(r[3])];
  };
  const left = find("eyeball_L");
  const right = find("eyeball_R");
  return {
    file: filePath,
    sha256,
    eyeRest: { left, right },
    nodeForwardDeg: {
      left: forwardAnglesDeg(left),
      right: forwardAnglesDeg(right),
    },
  };
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error("Usage: node scripts/read-eye-rest.mjs <head.glb> [...]");
    process.exit(1);
  }
  console.log(JSON.stringify(files.map(readEyeRestFromGlb), null, 2));
}
