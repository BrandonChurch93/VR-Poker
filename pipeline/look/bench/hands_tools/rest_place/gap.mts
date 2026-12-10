// gap.mts: the hand's ten points (wrist, four knuckles, five finger ends, as handPoints gives them) against the player's
// roll (a box) and the player's glass (a cylinder), by sum, for two hands: the hands' rest (restPose) and the hand no
// source has moved (the world's empty hand: +-0.18, table + 0.03 as the night gives it, 0.42, no turn, flat). A read.
const R = process.cwd() + "/";
const { restPose } = await import(R + "src/hands/poses.ts");
const { handPoints, HAND } = await import(R + "src/hands/skeleton.ts");
const { config } = await import(R + "src/core/config.ts");
const flat = (o: any, out: number[][] = []): number[][] => { if (Array.isArray(o) && o.length === 3 && o.every((x) => typeof x === "number")) out.push(o); else if (o && typeof o === "object") for (const v of Object.values(o)) flat(v, out); return out; };
const roll = { c: [-0.172, 0.767, 0.292], h: [0.033, 0.027, 0.027] };       // the first table's builder's numbers (STATED): size 0.066 0.054 0.054
const glass = { x: 0.238, z: 0.328, r: 0.039, foot: 0.740, top: 0.825 };    // size 0.078 0.085 0.078
const toBox = (p: number[]) => { const d = [0, 1, 2].map((i) => Math.abs(p[i] - roll.c[i]) - roll.h[i]); const out = Math.hypot(...d.map((x) => Math.max(x, 0))); return out > 0 ? out : Math.max(...d); };
const toCyl = (p: number[]) => { const dr = Math.hypot(p[0] - glass.x, p[2] - glass.z) - glass.r; const dy = Math.max(glass.foot - p[1], p[1] - glass.top); const out = Math.hypot(Math.max(dr, 0), Math.max(dy, 0)); return out > 0 ? out : Math.max(dr, dy); };
const rad = HAND.knuckleRadius as number;
const read = (name: string, side: "left" | "right", wrist: { p: number[]; q: number[] }, pinch: number, curl: number[]) => {
  const hp: any = handPoints(side, wrist as any, pinch, curl as any); const pts: number[][] = [wrist.p, ...hp.tips, ...hp.knuckles];   // pinchPoint and palmPoint are not points of the flesh
  const lo = Math.min(...pts.map((p) => p[1]));
  const b = Math.min(...pts.map(toBox)), g = Math.min(...pts.map(toCyl));
  const mm = (x: number) => (x * 1000).toFixed(1);
  console.log(`${name}, ${side}: wrist ${wrist.p.map((x) => (x * 1000).toFixed(1)).join(", ")} mm; ${pts.length} points, the lowest ${mm(lo)} mm (less the radius ${mm(lo - rad)}); nearest point to the roll ${mm(b)} mm (less the radius ${mm(b - rad)}), to the glass ${mm(g)} mm (less the radius ${mm(g - rad)}); points inside the roll ${pts.filter((p) => toBox(p) < 0).length}, inside the glass ${pts.filter((p) => toCyl(p) < 0).length}; within the radius of the roll ${pts.filter((p) => toBox(p) < rad).length}, of the glass ${pts.filter((p) => toCyl(p) < rad).length}`);
};
console.log(`table height ${config.seat.tableHeightM}; the radius taken for a point ${(rad * 1000).toFixed(1)} mm (HAND.knuckleRadius)`);
for (const side of ["left", "right"] as const) { const r = restPose(side, config); read("the hands' rest (restPose)", side, { p: r.p, q: r.q }, r.pinch, r.curl as any); }
for (const side of ["left", "right"] as const) read("the hand no source moved", side, { p: [side === "left" ? -0.18 : 0.18, 0.7758, 0.42], q: [0, 0, 0, 1] }, 0, [0, 0, 0, 0, 0]);
