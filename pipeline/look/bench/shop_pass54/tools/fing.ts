// Where the holding hand lies over the house card's face, seen from the player's eyes, in the card's own u and v.
import { gamePresets } from "/home/user/workspace/wt-shop/src/capture/presets";
import { startNight } from "/home/user/workspace/wt-shop/src/capture/worldtake";
import { config } from "/home/user/workspace/wt-shop/src/core/config";
import type { Vec3 } from "/home/user/workspace/wt-shop/src/core/world";
import { qConj, rot } from "/home/user/workspace/wt-shop/src/hands/math";
import { HAND, JOINT_NAMES, jointsOf, jointPlace } from "/home/user/workspace/wt-shop/src/hands/skeleton";
import { presetOfCardPlay } from "/home/user/workspace/wt-shop/src/shop/cardhands";
import { getHouseCardLayout } from "/home/user/workspace/wt-shop/src/shop/card";
import { cardPoseOfWorld, cardStateOfWorld, CARD_WIDTH_M, CARD_HEIGHT_M, CARD_THICKNESS_M } from "/home/user/workspace/wt-shop/src/shop/touch";

const HZ = config.clock.tickHz;
const EYES: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const preset = presetOfCardPlay("in-hand");
const night = startNight({ preset });
const w = night.engine.world;
const out: any = { eyes: EYES, tipRadius: HAND.tipRadius, ticks: [] };
const want = new Set((process.argv[2] ?? "230").split(",").map(Number));
const fingers = ["thumb", "index-finger", "middle-finger", "ring-finger", "pinky-finger"];
for (let i = 0; i < gamePresets[preset].seconds * HZ; i++) {
  night.engine.step(1);
  if (!want.has(w.tick)) continue;
  const pose = cardPoseOfWorld(w)!;
  const side = pose.heldBy!;
  const h = w.hands[side];
  const joints = jointsOf(side, h.wrist, h.pinch, h.curl);
  const local = (P: Vec3): Vec3 => rot(qConj(pose.q), [P[0] - pose.p[0], P[1] - pose.p[1], P[2] - pose.p[2]]);
  const eL = local(EYES);
  const top = CARD_THICKNESS_M / 2;
  // a ball at C (room), radius r: where its middle falls on the face's plane seen from the eyes, and how far off the face it is
  const onFace = (C: Vec3) => {
    const c = local(C);
    const t = (eL[1] - top) / (eL[1] - c[1]);
    const x = eL[0] + (c[0] - eL[0]) * t, z = eL[2] + (c[2] - eL[2]) * t;
    return { u: x / CARD_WIDTH_M + 0.5, v: 0.5 - z / CARD_HEIGHT_M, off: c[1] - top, grow: t };
  };
  const rows: any[] = [];
  for (const f of fingers) {
    const names = JOINT_NAMES.map((n, k) => [n, k] as const).filter(([n]) => n.startsWith(f));
    for (let k = 0; k < names.length; k++) {
      const P = jointPlace(joints, names[k][1]);
      rows.push({ joint: names[k][0], ...onFace(P) });
    }
  }
  const state = cardStateOfWorld(w);
  const lay = getHouseCardLayout(state);
  out.ticks.push({ tick: w.tick, head: w.hands.head, side, pose: { p: pose.p, q: pose.q }, how: pose.how, grip: h.grip, category: state.category, view: lay.view, cols: lay.cols,
    tiles: lay.tiles.map((t) => ({ id: t.id, col: t.col, row: t.row, uv: t.uv })), joints: rows });
}
console.log(JSON.stringify(out));
