const R = process.env.R ?? process.cwd() + "/";
const { config } = await import(R + "src/core/config.ts");
const P = await import(R + "src/hands/poses.ts");
const { sleeveAim, elbowFor, shoulderOf } = await import(R + "src/hands/sleeve.ts");
const { watchSeat, cuffRide } = await import(R + "src/hands/watch-seat.ts");
const { rot, dot, dist, sub, norm, add, scale, qSlerp, lerp3 } = await import(R + "src/hands/math.ts");
const deg = (r: number) => (r * 180) / Math.PI;
const ang = (a: number[], b: number[]) => deg(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))));
const eyes = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const rest = P.restPose("left", config);
const aimOf = (w: any) => rot(w.q, rot(sleeveAim("left", w).q, [0, 0, 1]));
for (const off of JSON.parse(process.env.OFFS ?? "[[-0.08,-0.165,-0.34]]")) {
  P.WATCH_READ.off = off; if (process.env.TILT) P.WATCH_READ.tiltDeg = +process.env.TILT;
  const pose = P.watchPose(config, eyes); const wrist = { p: pose.p, q: pose.q };
  const seat = watchSeat(wrist, config); const el = elbowFor("left", wrist, config);
  const out = rot(seat.q, [0, 1, 0]); const toEye = norm(sub(eyes, seat.p));
  const press = P.pressPose(config, wrist, "watch", 0); const pressLeave = P.pressPose(config, wrist, "leave", 0);
  // rest to the pose in 48 even steps (the script's own easing is not this): the bend and the sleeve's turn a step
  let bendMost = 0, turnMost = 0, was: any = null;
  for (let s = 0; s <= 48; s++) { const k = s / 48; const w = { p: lerp3(rest.p, pose.p, k), q: qSlerp(rest.q, pose.q, k) }; const a = aimOf(w); bendMost = Math.max(bendMost, ang(rot(w.q, [0, 0, 1]), a)); if (was) turnMost = Math.max(turnMost, ang(a, was)); was = a; }
  console.log(`off ${off.join(" ")}: wrist ${dist(pose.p, eyes).toFixed(3)} m from the eyes, dial ${dist(seat.p, eyes).toFixed(3)} m, its face ${ang(out, toEye).toFixed(1)} deg off square; back of hand facing ${dot(rot(pose.q, [0, 1, 0]), norm(sub(eyes, pose.p))).toFixed(3)}; wrist to shoulder ${dist(pose.p, shoulderOf("left")).toFixed(3)} m; elbow ${el.elbow.map((v: number) => v.toFixed(3)).join(" ")} (${(eyes[1] - el.elbow[1]).toFixed(3)} m below the eyes); bend ${ang(rot(pose.q, [0, 0, 1]), aimOf(wrist)).toFixed(1)} deg, on the way up ${bendMost.toFixed(1)} at most, turn ${turnMost.toFixed(1)} deg a 48th; cuffRide ${(cuffRide(wrist, config) * 1000).toFixed(1)} mm; the pressing right wrist ${dist(press.p, shoulderOf("right")).toFixed(3)} m from its shoulder (leave ${dist(pressLeave.p, shoulderOf("right")).toFixed(3)}), ${dist(press.p, eyes).toFixed(3)} m from the eyes`);
}
