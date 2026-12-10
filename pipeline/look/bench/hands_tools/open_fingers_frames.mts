// Two reads in one file, run one at a time with tsx from the tree's top (never a test, never the game's):
//   MODE=open npx tsx open_fingers_frames.mts 3200 0.15     MODE=palm npx tsx open_fingers_frames.mts 9300 0.3
if ((process.env.MODE ?? 'palm') === 'open') {
// A read of hands_unit_twentyfive's, never committed: by the script's own numbers, the ticks of hand.whole (seed 1987) at which a hand's four
// fingers are open, and which way its palm faces the eyes then. No draw.
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const night = startNight({ preset: "hand.whole", seed: 1987 });
const w = night.engine.world;
const rot = (q: number[], v: number[]) => { const [x, y, z, s] = q; const [a, b, c] = v; const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); return [a + s * tx + (y * tz - z * ty), b + s * ty + (z * tx - x * tz), c + s * tz + (x * ty - y * tx)]; };
const runs: Record<string, { from: number; to: number; curlLo: number; curlHi: number; faceLo: number; faceHi: number; holds: Set<string>; grips: Set<string>; dist: number }[]> = { left: [], right: [] };
const cur: Record<string, any> = { left: null, right: null }; const least: Record<string, { curl: number; tick: number; face: number }> = { left: { curl: 9, tick: 0, face: 0 }, right: { curl: 9, tick: 0, face: 0 } };
const last = Number(process.argv[2] ?? 3200), OPEN = Number(process.argv[3] ?? 0.15);
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  for (const side of ["left", "right"] as const) {
    const h = w.hands[side]; const four = (h.curl[1] + h.curl[2] + h.curl[3] + h.curl[4]) / 4; const palm = rot(h.wrist.q as number[], [0, -1, 0]); const e = w.hands.head.p as number[]; const p = h.wrist.p as number[];
    const d = [e[0] - p[0], e[1] - p[1], e[2] - p[2]]; const n = Math.hypot(d[0], d[1], d[2]); const face = (palm[0] * d[0] + palm[1] * d[1] + palm[2] * d[2]) / n;
    if (four < least[side].curl) least[side] = { curl: four, tick: t, face };
    if (four <= OPEN) {
      if (!cur[side]) cur[side] = { from: t, to: t, curlLo: four, curlHi: four, faceLo: face, faceHi: face, holds: new Set(), grips: new Set(), dist: n };
      const c = cur[side]; c.to = t; c.curlLo = Math.min(c.curlLo, four); c.curlHi = Math.max(c.curlHi, four); c.faceLo = Math.min(c.faceLo, face); c.faceHi = Math.max(c.faceHi, face); c.holds.add(String(h.holds)); c.grips.add(String(h.grip)); c.dist = Math.min(c.dist, n);
    } else if (cur[side]) { runs[side].push(cur[side]); cur[side] = null; }
  }
}
for (const side of ["left", "right"]) {
  if (cur[side]) runs[side].push(cur[side]);
  console.log(`${side}: the four fingers' mean curl ${OPEN} or under in ${runs[side].length} stretches over ${last} ticks; the least curl ${least[side].curl.toFixed(3)} at tick ${least[side].tick} (palm to the eyes ${least[side].face.toFixed(2)})`);
  for (const r of runs[side].slice(0, 30)) console.log(`   ticks ${r.from} to ${r.to} (${r.to - r.from + 1}): curl ${r.curlLo.toFixed(2)} to ${r.curlHi.toFixed(2)}; palm to the eyes ${r.faceLo.toFixed(2)} to ${r.faceHi.toFixed(2)} (1 the palm faces the eyes, -1 the back); holds ${[...r.holds].join(",")}; grip ${[...r.grips].join(",")}; nearest to the eyes ${r.dist.toFixed(2)} m`);
}

} else {
// A read of hands_unit_twentyfive's, never committed: stretches of hand.whole (seed 1987) at which a hand's palm faces the eyes, and the four fingers' curl then. No draw.
const R = `${process.cwd()}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const night = startNight({ preset: "hand.whole", seed: 1987 });
const w = night.engine.world;
const rot = (q: number[], v: number[]) => { const [x, y, z, s] = q; const [a, b, c] = v; const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a); return [a + s * tx + (y * tz - z * ty), b + s * ty + (z * tx - x * tz), c + s * tz + (x * ty - y * tx)]; };
const last = Number(process.argv[2] ?? 9300), FACE = Number(process.argv[3] ?? 0.3);
const runs: any = { left: [], right: [] }, cur: any = { left: null, right: null }, tot: any = { left: 0, right: 0 }, best: any = { left: { v: -9 }, right: { v: -9 } };
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  for (const side of ["left", "right"] as const) {
    const h = w.hands[side]; const four = (h.curl[1] + h.curl[2] + h.curl[3] + h.curl[4]) / 4; const palm = rot(h.wrist.q as number[], [0, -1, 0]); const e = w.hands.head.p as number[]; const p = h.wrist.p as number[];
    const d = [e[0] - p[0], e[1] - p[1], e[2] - p[2]]; const n = Math.hypot(d[0], d[1], d[2]); const face = (palm[0] * d[0] + palm[1] * d[1] + palm[2] * d[2]) / n;
    // an open palm's worth: the palm's facing times how open the fingers are
    const v = face * (1 - four); if (v > best[side].v) best[side] = { v, t, face, four, holds: h.holds, grip: h.grip };
    if (face >= FACE) { tot[side]++;
      if (!cur[side]) cur[side] = { from: t, to: t, cLo: four, cHi: four, fLo: face, fHi: face, holds: new Set(), grips: new Set(), dist: n };
      const c = cur[side]; c.to = t; c.cLo = Math.min(c.cLo, four); c.cHi = Math.max(c.cHi, four); c.fLo = Math.min(c.fLo, face); c.fHi = Math.max(c.fHi, face); c.holds.add(String(h.holds)); c.grips.add(String(h.grip)); c.dist = Math.min(c.dist, n);
    } else if (cur[side]) { runs[side].push(cur[side]); cur[side] = null; }
  }
}
for (const side of ["left", "right"]) {
  if (cur[side]) runs[side].push(cur[side]);
  const b = best[side];
  console.log(`${side}: palm to the eyes ${FACE} or over on ${tot[side]} of ${last} ticks, ${runs[side].length} stretches; the most open palm toward the eyes: tick ${b.t}, facing ${b.face.toFixed(2)}, four fingers' curl ${b.four.toFixed(2)}, holds ${b.holds}, grip ${b.grip}`);
  const long = runs[side].filter((r: any) => r.to - r.from >= 20).sort((a: any, b: any) => a.cLo - b.cLo).slice(0, 12).sort((a: any, b: any) => a.from - b.from);
  for (const r of long) console.log(`   ${r.from} to ${r.to} (${r.to - r.from + 1}): curl ${r.cLo.toFixed(2)} to ${r.cHi.toFixed(2)}; facing ${r.fLo.toFixed(2)} to ${r.fHi.toFixed(2)}; holds ${[...r.holds].join(",")}; grip ${[...r.grips].join(",")}; nearest ${r.dist.toFixed(2)} m`);
}

}
