const R = process.env.R ?? process.cwd() + "/";
const { config } = await import(R + "src/core/config.ts");
const { elbowFor } = await import(R + "src/hands/sleeve.ts");
const { startNight } = await import(R + "src/capture/worldtake.ts");
const { readTheList } = await import(R + "src/sound/testing/listread.ts");
const { dot, dist, sub, norm, add, scale } = await import(R + "src/hands/math.ts");
const { gameViews } = await import(R + "src/capture/views.ts");
const read = await readTheList(); console.log("list read:", read.said.split("\n")[0].slice(0, 110));
const V = gameViews["room.v1"]; const fwd = norm(sub(V.aim, V.from)); const eyes = V.from;
const cr = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rgt = norm(cr(fwd, [0, 1, 0])); const upv = cr(rgt, fwd); const t = Math.tan(((V.fovDeg ?? 70) / 2) * Math.PI / 180);
console.log("view from", eyes, "fov", V.fovDeg, "pitch", (Math.asin(fwd[1]) * 180 / Math.PI).toFixed(1));
const inView = (p: number[]) => { const r = sub(p, eyes); const z = dot(r, fwd); if (z < 0.02) return false; return Math.abs(dot(r, rgt)) <= z * t * 16 / 9 && Math.abs(dot(r, upv)) <= z * t; };
const seen = (wrist: number[], elbow: number[]) => { let far = -1, n = 0; const N = 260; for (let i = 0; i <= N; i++) { const p = add(wrist, scale(sub(elbow, wrist), i / N)); if (inView(p)) { n++; far = i / N; } } return { far: far * dist(wrist, elbow), len: (n / (N + 1)) * dist(wrist, elbow) }; };
for (const seed of (process.env.SEEDS ?? "1987,2,5,9").split(",").map(Number)) {
  const night = startNight({ preset: "hand.whole", seed }); const w = night.engine.world;
  const best: any = { left: { far: -1 }, right: { far: -1 } }; let elbowIn = { left: 0, right: 0 } as any; let ticks = 0;
  for (let k = 1; k <= 9300; k++) { night.engine.step(1); ticks++;
    for (const side of ["left", "right"] as const) { const h = w.hands[side]; const el = elbowFor(side, h.wrist).elbow; const s = seen(h.wrist.p, el);
      if (inView(el)) elbowIn[side]++;
      if (s.far > best[side].far) best[side] = { far: +s.far.toFixed(3), len: +s.len.toFixed(3), tick: k, wrist: h.wrist.p.map((v: number) => +v.toFixed(3)), elbow: el.map((v: number) => +v.toFixed(3)), watchUp: !!w.ui?.watchUp, holds: JSON.stringify(h.holds ?? h.held ?? "").slice(0, 40) }; } }
  console.log(`seed ${seed}, ${ticks} ticks: left`, JSON.stringify(best.left), "elbow in the picture on", elbowIn.left, "ticks; right", JSON.stringify(best.right), "elbow in the picture on", elbowIn.right, "ticks");
}
