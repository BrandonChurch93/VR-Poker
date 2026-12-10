// The rest moved 40 mm outward and 7 mm toward the player: the wrist, the forearm, the sleeve, by the pose and sums. Nothing written.
const R = process.env.R ?? process.cwd() + "/";
const { restPose, CURLS } = await import(R + "src/hands/poses.ts");
const { elbowFor, shoulderOf, shoulderFor, sleeveAim, elbowOf, SLEEVE } = await import(R + "src/hands/sleeve.ts");
const { handPoints, HAND } = await import(R + "src/hands/skeleton.ts");
const { rot, dot, dist, sub, norm } = await import(R + "src/hands/math.ts");
const { config } = await import(R + "src/core/config.ts");
const { REACH } = await import(R + "src/hands/reach.ts");
const deg = (r: number) => (r * 180) / Math.PI; const ang = (a: number[], b: number[]) => deg(Math.acos(Math.max(-1, Math.min(1, dot(norm(a), norm(b))))));
const f = (v: number[], n = 3) => v.map((x) => x.toFixed(n)).join(" ");
const DX = +(process.env.DX ?? 0.040), DZ = +(process.env.DZ ?? 0.007);
console.log(`table height ${config.seat.tableHeightM}, diameter ${config.seat.tableDiameterM}, eyes ${config.seat.eyeHeightM}; arm ${SLEEVE.upperArmM} + ${SLEEVE.forearmM}; comfort ${REACH.comfortM}, stretch ${REACH.stretchM}, reach flag ${REACH.on}`);
for (const side of ["left", "right"] as const) {
  const sx = side === "left" ? -1 : 1; const r0 = restPose(side, config);
  for (const [name, p] of [["stands", r0.p], ["moved", [r0.p[0] + sx * DX, r0.p[1], r0.p[2] + DZ]]] as const) {
    const wrist = { p: [...p], q: [...r0.q] }; const S = shoulderFor(side, wrist, config); const el = elbowFor(side, wrist, config); const aim = sleeveAim(side, wrist, config);
    const hand = rot(wrist.q, [0, 0, -1]); const fore = sub(wrist.p, el.elbow); const sl = rot(wrist.q, rot(aim.q, [0, 0, -1]));
    const pts = handPoints(side, wrist, r0.pinch, r0.curl); const rim = config.seat.tableDiameterM / 2;
    const yaw = deg(Math.atan2(fore[0], -fore[2]) - Math.atan2(hand[0], -hand[2])); const pitch = deg(Math.asin(norm(fore)[1]) - Math.asin(hand[1]));
    console.log(`${side} ${name}: wrist ${f(p as number[])}; shoulder to wrist ${dist(S, p).toFixed(3)} m; elbow ${f(el.elbow)} (lifted ${el.lifted.toFixed(3)}, side ${deg(el.side).toFixed(1)} deg, swivel ${el.swivel === null ? "none" : deg(el.swivel).toFixed(1)}); elbow to wrist ${dist(el.elbow, p).toFixed(3)}; shoulder to elbow ${dist(S, el.elbow).toFixed(3)}`);
    console.log(`   forearm against the hand's own line ${ang(fore, hand).toFixed(1)} deg (to the side ${yaw.toFixed(1)}, up ${pitch.toFixed(1)}); the sleeve's line against the hand's ${ang(sl, hand).toFixed(1)} deg; forearm from level ${deg(Math.asin(norm(fore)[1])).toFixed(1)} deg; the wrist past the table's rim by ${((rim - Math.hypot(p[0], p[2])) * 1000).toFixed(0)} mm inside; the elbow ${((Math.hypot(el.elbow[0], el.elbow[2]) - rim) * 1000).toFixed(0)} mm outside the rim, ${((el.elbow[1] - config.seat.tableHeightM) * 1000).toFixed(0)} mm over the felt`);
    console.log(`   tips x,z: ${pts.tips.map((t: number[]) => `${t[0].toFixed(3)},${t[2].toFixed(3)}`).join(" ")}; least tip height over the felt ${((Math.min(...pts.tips.map((t: number[]) => t[1])) - config.seat.tableHeightM) * 1000).toFixed(1)} mm; between the two wrists ${(2 * Math.abs(p[0]) * 1000).toFixed(0)} mm`);
  }
}
