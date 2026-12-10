// Which of a row card's nine points (corners, middles of the sides, middle) lie under a resting hand: plumb (straight down) and from the seat's eyes. My own measure, not the table's.
const R = process.env.R ?? process.cwd() + "/";
const { restPose, CURLS } = await import(R + "src/hands/poses.ts");
const { handPoints, HAND } = await import(R + "src/hands/skeleton.ts");
const { elbowFor } = await import(R + "src/hands/sleeve.ts");
const { config } = await import(R + "src/core/config.ts");
const tp: any = await import(R + "src/hands/table-port.ts");
const H = config.seat.tableHeightM, EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const HALF = (process.env.HALF ?? "0.03175,0.04445").split(",").map(Number); const ROWZ = 0.418, ROWX = [-0.148, -0.074, 0, 0.074, 0.148];
if (process.env.KEYS) console.log(Object.keys(tp).join(","));
type P2 = [number, number];
const hull = (pts: P2[]): P2[] => { const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo: P2[] = []; for (const p of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } const up: P2[] = []; for (const p of s.reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
const distTo = (h: P2[], p: P2): number => { let inside = true, d = Infinity; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; const ex = b[0] - a[0], ez = b[1] - a[1]; if (ex * (p[1] - a[1]) - ez * (p[0] - a[0]) < 0) inside = false; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / (ex * ex + ez * ez))); d = Math.min(d, Math.hypot(p[0] - a[0] - t * ex, p[1] - a[1] - t * ez)); } return inside ? -d : d; };
const down = (p: number[], eyes: boolean): P2 => { if (!eyes) return [p[0], p[2]]; const t = (EYE[1] - H) / (EYE[1] - p[1]); return [EYE[0] + t * (p[0] - EYE[0]), EYE[2] + t * (p[2] - EYE[2])]; };
const nine = (cx: number): P2[] => { const o: P2[] = []; for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) o.push([cx + i * HALF[0], ROWZ + j * HALF[1]]); return o; };
export const count = (side: "left" | "right", dx: number, dz: number, curl: number[] | null, eyes: boolean, arm = false): number[] => {
  const sx = side === "left" ? -1 : 1; const r0 = restPose(side, config); const wrist = { p: [r0.p[0] + sx * dx, r0.p[1], r0.p[2] + dz], q: r0.q }; const c = (curl ?? r0.curl) as any;
  const pts = handPoints(side, wrist, r0.pinch, c); const all: number[][] = [wrist.p, ...pts.tips, ...pts.knuckles]; if (arm) { const e = elbowFor(side, wrist, config).elbow; all.push(e); }
  const h = hull(all.map((p) => down(p, eyes))); const r = HAND.knuckleRadius * (eyes ? (EYE[1] - H) / (EYE[1] - wrist.p[1]) : 1);
  return ROWX.map((cx) => nine(cx).filter((p) => distTo(h, p) <= r).length);
};
if (!process.env.QUIET) {
  for (const eyes of [false, true]) for (const arm of [false, true]) { console.log(`${eyes ? "from the eyes" : "plumb"}${arm ? ", the forearm to the elbow counted" : ", the hand alone"}:`);
    for (const [name, dx, dz] of [["stands", 0, 0], ["moved 40 outward and 7 toward the player", 0.04, 0.007], ["moved 65 outward", 0.065, 0], ["moved 40 inward and 7 toward the player", -0.04, 0.007], ["moved 65 inward", -0.065, 0]] as const)
      console.log(`   ${name}: left ${count("left", dx, dz, null, eyes, arm).join(" ")} | right ${count("right", dx, dz, null, eyes, arm).join(" ")}  (cards one to five, points of nine)`); }
}
