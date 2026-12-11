// A throwaway read outside the repo: the tracked toss of tests/hands.gestures.test.ts lines 225 to 303, the tick the fan leaves the hand.
import { config } from "/home/user/workspace/VR-Poker/src/core/config";
import { stillInputs, type FiveFingers, type HandSide, type Pose } from "/home/user/workspace/VR-Poker/src/core/world";
import { handsBench } from "/home/user/workspace/VR-Poker/src/hands/bench";
import { gripFor } from "/home/user/workspace/VR-Poker/src/hands/grips";
import { qAxis, qMul } from "/home/user/workspace/VR-Poker/src/hands/math";
import { CURLS, closedFor, graspPose, lookPose, restPose } from "/home/user/workspace/VR-Poker/src/hands/poses";
import { jointsOf } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { trackedHands } from "/home/user/workspace/VR-Poker/src/hands/sources/tracked";
const hz = config.clock.tickHz;
const commitTicks = Math.round(config.game.commitSeconds * hz);
const feltY = config.seat.tableHeightM;
const headAt: [number, number, number] = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headPose: Pose = { p: headAt, q: [0, 0, 0, 1] };
const restJoints = (side: HandSide): number[] => { const r = restPose(side, config); return jointsOf(side, { p: r.p, q: r.q }, r.pinch, r.curl); };
const bench = handsBench({ seed: 1610 });
bench.table.dealRow(bench.world);
const fanShape = bench.table.port.shape(bench.world, "fan.You")!;
const grip = gripFor("right", fanShape);
const closed = closedFor(grip);
const grab = graspPose("right", config, fanShape);
const peek = lookPose("right", config, grip, headAt);
const leftJ = restJoints("left");
const tossStart: Pose = { p: [0.02, feltY + 0.14, 0.42], q: grab.q };
const tossEnd: Pose = { p: [0.0, feltY + 0.13, 0.24], q: grab.q };
const source = trackedHands((tick) => {
  let p = grab.p; let q = grab.q; let pinch = 0; let curl: FiveFingers = CURLS.open;
  if (tick < 10) { /* open */ } else if (tick < 40) { pinch = closed.pinch; curl = closed.curl; }
  else if (tick < 140) { const sway = Math.sin((tick - 40) * 0.12); p = [peek.p[0] + 0.025 * sway, peek.p[1] + 0.015 * Math.cos((tick - 40) * 0.1), peek.p[2] - 0.02 * Math.abs(sway)]; q = qMul(peek.q, qAxis([0, 1, 0], 0.08 * sway)); pinch = closed.pinch; curl = closed.curl; }
  else if (tick < 170) { p = tossStart.p; q = tossStart.q; pinch = closed.pinch; curl = closed.curl; }
  else if (tick < 180) { const u = (tick - 170) / 10; p = [tossStart.p[0] + (tossEnd.p[0] - tossStart.p[0]) * u, tossStart.p[1] + (tossEnd.p[1] - tossStart.p[1]) * u, tossStart.p[2] + (tossEnd.p[2] - tossStart.p[2]) * u]; q = tossEnd.q; pinch = closed.pinch; curl = closed.curl; }
  else { const f = Math.min(1, (tick - 180) / 10); p = [tossEnd.p[0], tossEnd.p[1] + 0.02 * f, tossEnd.p[2] - 0.03 * f]; q = tossEnd.q; pinch = 0; curl = CURLS.open; }
  return { head: headPose, left: leftJ, right: jointsOf("right", { p, q }, pinch, curl) };
}, stillInputs(0, config));
bench.engine.setSource(source);
let took = -1, left = -1, drops = 0; const moves: string[] = [];
for (let t = 0; t < 180 + commitTicks + 90; t++) {
  const w = bench.tick();
  const held = w.hands.right.holds === "fan.You";
  if (held && took < 0) took = t;
  if (took >= 0 && !held && left < 0) left = t;
  if (took >= 0 && t < 180 && !held) drops++;
  for (const m of w.hands.moves) moves.push(t + ": " + JSON.stringify(m));
}
console.log("toss: fan first held on tick " + took + ", first not held on tick " + left + ", ticks not held before 180: " + drops + "; moves " + moves.join(" | ") + "; commitTicks " + commitTicks);
