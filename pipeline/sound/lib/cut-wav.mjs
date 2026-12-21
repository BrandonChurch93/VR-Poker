// Shared by the shipper and the offline gesture verifier. This leaf must
// not import ship.mjs: that module itself depends on the offline mixer.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const runEncoder = (args) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`ffmpeg failed: ${String(r.stderr).slice(0, 300)}`);
};

export const renderCut = (src, out, { start = null, seconds = null, filters = [] } = {}) => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const cut = start === null ? [] : ["-ss", String(start), "-t", String(seconds)];
  const af = filters.length ? ["-af", filters.join(",")] : [];
  runEncoder([...cut, "-i", src, ...af, "-c:a", "pcm_s16le", "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact", out]);
  return out;
};

export const peakAttenuation = (truePeak, maxDb) =>
  Number.isFinite(truePeak) && truePeak > maxDb ? Math.floor((maxDb - truePeak) * 10) / 10 : 0;

export const voiceCut = (raw, levelled, gain) =>
  gain ? renderCut(raw, levelled, { filters: [`volume=${gain}dB`] }) : raw;
