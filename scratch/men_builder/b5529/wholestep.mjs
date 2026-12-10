import { readFileSync } from "node:fs";
const [a, b] = [process.argv[2], process.argv[3]].map((f) => JSON.parse(readFileSync(f, "utf8")));
const d = (p, q) => 1000 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const by = (x) => new Map(x.rows.filter((r) => r.target.man === "Sal").map((r) => [r.tick, r]));
const A = by(a), B = by(b);
const lo = Number(process.argv[4] ?? 81752), hi = Number(process.argv[5] ?? 81800);
for (let t = lo; t <= hi; t++) {
  const n = A.get(t), o = B.get(t), n0 = A.get(t - 1), o0 = B.get(t - 1);
  if (!n || !o || !n0 || !o0) continue;
  const bf = (r) => (r.before ? `${r.before.action}.${r.before.variant}@${r.before.since}${r.before.span !== undefined ? ` span ${r.before.span}` : ""}` : "-");
  console.log(`${t}${t % 4 === 0 ? " STEP" : "     "} ${n.action}.${n.variant}(${n.actionSince}) cut ${n.cut} before ${bf(n)} | hold R step: new ${d(n.holdR, n0.holdR).toFixed(2)} old ${d(o.holdR, o0.holdR).toFixed(2)} mm | wrist R: new ${d(n.wristR, n0.wristR).toFixed(2)} old ${d(o.wristR, o0.wristR).toFixed(2)} | new against old on the tick: hold R ${d(n.holdR, o.holdR).toFixed(2)} mm`);
}
