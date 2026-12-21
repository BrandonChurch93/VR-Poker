import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { serialize } from "node:v8";
import { root } from "./paths.mjs";

// The synchronous mixer must not load a second model on import. Reconstruct
// only the natural file spans, including the interpolation endpoint. A rig
// can cross a handoff during a tail; a fixed mouth offset cannot follow it.
const batch = (take, config, worldAt, emberPlay, readManifest) => {
  const pieces = readManifest()?.items?.["cigar.draw"]?.pieces;
  if (!pieces) return null;
  const wanted = new Set();
  const { ticks, startTick, sound, soundCount } = take;
  let previous = 0;
  for (const [state, count] of soundCount) {
    for (let i = previous; i < count; i++) {
      const r = sound[i];
      if (!r || !emberPlay(r) || !Number.isSafeInteger(r.tick) || !(r.rate > 0)) continue;
      const start = r.tick - startTick;
      if (r.tick < 0 || Math.max(0, start + 1) !== state) continue;
      const piece = pieces.find(p => p.index === r.take);
      if (!piece?.seconds) continue;
      const last = Math.min(ticks, start + Math.ceil(piece.seconds * take.clock.tickHz / r.rate) + 1);
      for (let at = Math.max(1, state); at <= last; at++) {
        wanted.add(at);
        if (wanted.size > 10000) return null;
      }
    }
    previous = count;
  }
  const states = [];
  const vector = v => Array.isArray(v) && v.length === 3 &&
    Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
  for (const t of wanted) {
    const w = worldAt(take, t);
    const sal = w.men?.Sal;
    if (!sal || typeof sal.action !== "string" || !Number.isSafeInteger(sal.actionSince) ||
        !Number.isSafeInteger(sal.variant) || !Number.isSafeInteger(sal.actionUntil) ||
        !vector(sal.lookPoint) || !vector(sal.lookFromPoint) ||
        ![sal.lookFromEyes, sal.lookFromShoulders].every(v => v === null || vector(v)) ||
        !Array.isArray(w.things?.list) ||
        !Array.isArray(w.talk?.speaking) || !w.hands?.head) continue;
    // worldAt returns a fresh wrapper around shared slices. v8 preserves that
    // sharing; send the log once, not an ever-growing copy with every pose.
    const { sound: prefix, ...frame } = w;
    states.push([frame, prefix.events.length]);
  }
  if (!states.length) return null;
  const input = serialize({ states, sound, config });
  if (input.length > 256 * 1024 * 1024) return null;
  const result = spawnSync(process.execPath, [join(root, "tools", "lib", "ember-poses.mjs")], {
    input, timeout: 60000, killSignal: "SIGKILL", maxBuffer: 2 * 1024 * 1024, shell: false,
  });
  if (result.status !== 0) return null;
  return new Map(JSON.parse(result.stdout.toString()));
};

// Per sourceTrackOf, not global. A log-only mix, a skipped file, and a
// rejected row never launch this pass. No retries if a model is absent.
export const emberReader = (...args) => {
  let points;
  return w => {
    if (points === undefined) {
      points = null;
      try { points = batch(...args); } catch { /* Preserve the original place. */ }
    }
    return points?.get(w.tick) ?? null;
  };
};
