const R = process.env.R ?? process.cwd() + "/";
const { config } = await import(R + "src/core/config.ts");
const P = await import(R + "src/hands/poses.ts"); if (process.env.RR) Object.assign(P.RANK_READ, JSON.parse(process.env.RR));
const { gripFor, heldAs } = await import(R + "src/hands/grips.ts");
const { sleeveAim, elbowFor, shoulderOf } = await import(R + "src/hands/sleeve.ts");
const { startNight } = await import(R + "src/capture/worldtake.ts");
const { rot, dot, dist, sub, norm, add, scale, qMul, qConj } = await import(R + "src/hands/math.ts");
const deg = (r: number) => (r * 180) / Math.PI;
const ang = (a: number[], b: number[]) => deg(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))));
const eyes = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const { gameViews } = await import(R + "src/capture/views.ts");
const V = gameViews["room.v1"]; const fwd = norm(sub(V.aim, V.from));
const cr = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rgt = norm(cr(fwd, [0, 1, 0])); const upv = cr(rgt, fwd);
const W = 0.105, H = 0.1454;
const shape = { id: "ranking_card", kind: "ranking_card", p: [0, 0.74, 0.17], q: [0, 0, 0, 1], radius: Math.min(W, H) / 2, halfHeight: 0.0004, flat: true, where: "table" };
const side = (process.env.SIDE ?? "right") as "left" | "right";
const grip = gripFor(side, shape);
const measure = () => {
  const pose = P.lookPose(side, config, grip, eyes, "ranking_card");
  const held = heldAs(grip, pose.q).thingInHand;
  const C = add(pose.p, rot(pose.q, held.p)); const q = qMul(pose.q, held.q);
  return { pose, C, q };
};
const show = (tag: string) => {
  const { pose, C, q } = measure();
  const n0 = rot(q, [0, 1, 0]); const toEye = norm(sub(eyes, C)); const n = dot(n0, toEye) >= 0 ? n0 : scale(n0, -1);
  const corners = [[-W / 2, 0, -H / 2], [W / 2, 0, -H / 2], [-W / 2, 0, H / 2], [W / 2, 0, H / 2]].map((c) => add(C, rot(q, c)));
  const t = Math.tan((35 * Math.PI) / 180);
  const scr = [...corners, C].map((c) => { const r = sub(c, eyes); const v = [dot(r, rgt), dot(r, upv), -dot(r, fwd)]; return [v[0] / (-v[2] * t * 16 / 9), v[1] / (-v[2] * t)]; });
  const wr = (() => { const r = sub(pose.p, eyes); const v = [dot(r, rgt), dot(r, upv), -dot(r, fwd)]; return [v[0] / (-v[2] * t * 16 / 9), v[1] / (-v[2] * t)]; })();
  const xs = scr.slice(0, 4).map((s) => s[0]), ys = scr.slice(0, 4).map((s) => s[1]);
  const el = elbowFor(side, pose); const hand = rot(pose.q, [0, 0, 1]); const d = rot(pose.q, rot(sleeveAim(side, pose).q, [0, 0, 1]));
  console.log(`${tag}: RANK_READ ${JSON.stringify(P.RANK_READ)}; card centre ${C.map((v: number) => v.toFixed(3)).join(" ")}, ${dist(C, eyes).toFixed(3)} m from the eyes, its face ${ang(n, toEye).toFixed(1)} deg off square to them, face normal up ${n[1].toFixed(3)} (hand's -y up ${rot(pose.q, [0, -1, 0])[1].toFixed(3)}); in the seat's frame x ${Math.min(...xs).toFixed(2)}..${Math.max(...xs).toFixed(2)}, y ${Math.min(...ys).toFixed(2)}..${Math.max(...ys).toFixed(2)} (the frame is -1..1), centre ${scr[4].map((v) => v.toFixed(2)).join(" ")}; the wrist in the frame ${wr.map((v) => v.toFixed(2)).join(" ")}; lowest corner ${(Math.min(...corners.map((c) => c[1])) - config.seat.tableHeightM).toFixed(3)} m over the felt, nearest corner to the body z ${Math.max(...corners.map((c) => c[2])).toFixed(3)}; wrist ${pose.p.map((v: number) => v.toFixed(3)).join(" ")}, ${dist(pose.p, eyes).toFixed(3)} m from the eyes, ${dist(pose.p, shoulderOf(side)).toFixed(3)} m from its shoulder; elbow ${el.elbow.map((v: number) => v.toFixed(3)).join(" ")} (${(eyes[1] - el.elbow[1]).toFixed(3)} m below the eyes); bend ${ang(hand, d).toFixed(1)} deg`);
};
console.log("head forward", fwd.map((v: number) => v.toFixed(3)).join(" "), "pitch", deg(Math.asin(fwd[1])).toFixed(1));
show("now");
for (const cand of JSON.parse(process.env.CANDS ?? "[]")) {
  // cand: [distance, sight elevation below level deg, x of the card centre, tiltDeg]
  const [D, e, x, tilt] = cand; P.RANK_READ.tiltDeg = tilt;
  const er = (e * Math.PI) / 180; const hz = Math.sqrt(Math.max(0, (D * Math.cos(er)) ** 2 - x * x));
  const target = [x, eyes[1] - D * Math.sin(er), eyes[2] - hz];
  for (let k = 0; k < 12; k++) { const { C } = measure(); const sx = side === "left" ? -1 : 1;
    P.RANK_READ.out += (target[0] - C[0]) * sx; P.RANK_READ.above += target[1] - C[1]; P.RANK_READ.z += target[2] - C[2]; }
  for (const k of ["out", "above", "z"] as const) P.RANK_READ[k] = Math.round(P.RANK_READ[k] * 1000) / 1000;
  show(`D ${D} e ${e} x ${x} tilt ${tilt}`);
}
