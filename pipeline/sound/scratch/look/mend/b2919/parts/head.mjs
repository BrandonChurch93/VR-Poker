import { readFileSync } from "node:fs";
const R = new URL("file:///home/user/workspace/VR-Poker/");
const { fromSrc } = await import(R.href + "tools/lib/src.mjs");
const { config } = await import(R.href + "tools/lib/paths.mjs");
const cfg = config();
const { makeWorldTake } = await fromSrc("capture", "worldtake.ts");
const turn = (q, v) => { const [x, y, z, w] = q, [vx, vy, vz] = v; const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx); return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)]; };
for (const [id, ticks] of [["C6.09", 139], ["D2.r04", 44], ["H2.05", 125], ["D3.23", 166], ["H2.07", 239]]) {
  const take = makeWorldTake({ preset: "night.later", seed: cfg.seed, line: id, ticks, cards: null, gag: null, captions: true });
  const line = take.sound.find((r) => r.kind === "line" && r.action === "play");
  const hs = take.slices.hands;
  const seen = new Map();
  for (const [t, h] of hs) { const k = JSON.stringify([h.head.p.map((v) => +v.toFixed(3)), h.head.q.map((v) => +v.toFixed(3))]); if (!seen.has(k)) seen.set(k, t); }
  console.log(id, "ticks", take.ticks, "start", take.startTick, "line tick", line.tick ?? line.t ?? null, "keys", Object.keys(line).join(","), "hand slices", hs.length, "different head poses", seen.size);
  let n = 0;
  for (const [k, t] of seen) { if (n++ > 3) break; const [p, q] = JSON.parse(k); const f = turn(q, [0, 0, -1]); const to = line.at.map((v, i) => v - p[i]); const len = Math.hypot(...to); const az = Math.atan2(f[0] * to[2] - f[2] * to[0], f[0] * to[0] + f[2] * to[2]) * 180 / Math.PI; console.log("   from tick", t, "head p", p.join(" "), "q", q.join(" "), "forward", f.map((v) => v.toFixed(3)).join(" "), "distance", len.toFixed(3), "angle to the mouth, deg", az.toFixed(1)); }
}
