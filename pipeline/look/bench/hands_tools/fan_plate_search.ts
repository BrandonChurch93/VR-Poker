// THE SEARCH FOR THE PLATE OF THE FAN HELD UP TO LOOK (the trial of B3523 (3) and B3545). Not a row: a tool.
// To run it, copy it to tests/zz_cs.test.ts with "../../../../src/" put back to "../src/" and "./hold_fit" to
// "../pipeline/look/bench/hands_tools/hold_fit", then:
//   N=2600 SEED=11 START=0,-45,0,0,0,0,0 XW=40 BW=15 ZW=20 CW=300 CB=0.104 IB=11 EW=2000 EB=0.085 OUT=file \
//     npx vitest run --project unit tests/zz_cs.test.ts
// START: degrees about the hand's x, y, z through the thumb's pad, mm along them, the thumb's curl more. Weights: XW
// the faces the thumb does not cross, BW bare foot corners, LW the lean, ZW the hand's size against a card, CW / CB the
// cover over its bar, PW the pad's depth, IW / IB the pad's patch inside the card, EW / EB the elbow out. SCAN=1 writes
// one line for each turn of -75 to +75 degrees about each axis instead of searching.
import { gameViews } from "../../../../src/capture/views";
import * as THREE from "three";
import fs from "node:fs";
import { it } from "vitest";
import { cardsAt, fitFingers, loadClay, measure, plateForCount, type Clay } from "./hold_fit";
import type { FiveFingers, Pose, Quat, Vec3 } from "../../../../src/core/world";
import { FAN_HOLD_WIDE, FAN_HOLD_WIDE_STEP, gripFor, turnedUp } from "../../../../src/hands/grips";
import { norm, qAxis, qMul, rot, sub } from "../../../../src/hands/math";
import { lookPose, showPose } from "../../../../src/hands/poses";
import { elbowFor } from "../../../../src/hands/sleeve";
import { config } from "../../../../src/core/config";
import type { ThingShape } from "../../../../src/hands/port";
import { kindOf } from "../../../../src/scenes/table/index";

const CARD = kindOf("card").size;
const STEP = FAN_HOLD_WIDE_STEP;
const v = new THREE.Vector3(), l = new THREE.Vector3(), m = new THREE.Matrix4(), q4 = new THREE.Quaternion();
const BONES: Record<string, RegExp> = { index: /^index-finger-(phalanx|tip)/, middle: /^middle-finger-(phalanx|tip)/, ring: /^ring-finger-(phalanx|tip)/, little: /^pinky-finger-(phalanx|tip)/ };
const own = (clay: Clay) => {
  const out: Record<string, number[]> = { index: [], middle: [], ring: [], little: [] };
  const si = clay.mesh.geometry.getAttribute("skinIndex"), sw = clay.mesh.geometry.getAttribute("skinWeight");
  for (const i of clay.index) {
    let best = 0, bw = -1;
    for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > bw) { bw = sw.getComponent(i, k); best = si.getComponent(i, k); }
    const name = clay.mesh.skeleton.bones[best]?.name ?? "";
    for (const f in BONES) if (BONES[f]!.test(name)) out[f]!.push(i);
  }
  return out;
};
const inv = (c: Pose) => new THREE.Matrix4().compose(new THREE.Vector3(...c.p), new THREE.Quaternion(...c.q), new THREE.Vector3(1, 1, 1)).invert();
const eyes: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const fan5: ThingShape = { id: "fan", kind: "fan", p: [0, 0, 0], q: [0, 0, 0, 1], radius: 0.06, halfHeight: 0.002, flat: true, where: "hand", count: 5, step: STEP } as ThingShape;
const deg = (r: number) => (r * 180) / Math.PI;
/** The arm's rows of tests/hands.fan-hold.test.ts for this plate: what each is short by, and the print. */
const armOf = (plate: Pose, curl: FiveFingers): { pen: number; say: string; pose: Pose } => {
  const g0 = gripFor("left", fan5);
  const grip = { ...g0, up: { ...g0.up!, thingInHand: plate, fiveInHand: plate, curl } };
  let pen = 0;
  const pose = lookPose("left", config, grip, eyes);
  if (turnedUp(pose.q) !== 1) pen += 30;
  const e = elbowFor("left", pose);
  const arm = rot([-pose.q[0], -pose.q[1], -pose.q[2], pose.q[3]], norm(sub(e.elbow, pose.p)));
  const side = Math.abs(deg(Math.asin(arm[0]))), bend = deg(Math.acos(arm[2]));
  const out = Math.abs(e.elbow[0]) - Math.abs(pose.p[0]), below = pose.p[1] - e.elbow[1], near = e.elbow[2] - pose.p[2];
  pen += 2 * Math.max(0, side - 27) + 2 * Math.max(0, bend - 42) + Number(process.env.EW ?? 400) * Math.max(0, Number(process.env.EB ?? 0.095) - out) + 400 * Math.max(0, 0.01 - below) + 400 * Math.max(0, 0.115 - near);
  const ps = showPose("left", config, grip);
  if (turnedUp(ps.q) !== 1) pen += 30;
  const es = elbowFor("left", ps);
  const arms = rot([-ps.q[0], -ps.q[1], -ps.q[2], ps.q[3]], norm(sub(es.elbow, ps.p)));
  const bends = deg(Math.acos(arms[2]));
  pen += 2 * Math.max(0, bends - 52);
  return { pen, pose, say: `look: wrist to the side ${side.toFixed(1)} (30), bent ${bend.toFixed(1)} (45), elbow out ${(out * 1000).toFixed(0)} mm (80), below ${(below * 1000).toFixed(0)}, nearer ${(near * 1000).toFixed(0)} (100); shown to the men: bent ${bends.toFixed(1)} (55)` };
};

const NN = 320, HALF = 0.5;
const V1 = gameViews["room.v1"]!;
const TANV = Math.tan(((config.formats.seatFovDegrees / 2) * Math.PI) / 180), TANH = TANV * (16 / 9);
type Seen = { cover: number; share: number[]; crossed: number; bare: number; lean: number[]; size: number };
/** What the eyes see through the page's lens; the clay stands posed in the hand's own frame, `wrist` is the hand's pose in the room. */
const coverOf = (clay: Clay, wrist: Pose, cards: Pose[]): Seen => {
  const wq = new THREE.Quaternion(...wrist.q), wp = new THREE.Vector3(...wrist.p), wi = wq.clone().invert();
  const eye = new THREE.Vector3(...eyes).sub(wp).applyQuaternion(wi), up = new THREE.Vector3(0, 1, 0).applyQuaternion(wi);
  const quads = cards.map((c) => { const q = new THREE.Quaternion(...c.q), pp = new THREE.Vector3(...c.p); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new THREE.Vector3((a! * CARD[0]) / 2, CARD[1] / 2, (b! * CARD[2]) / 2).applyQuaternion(q).add(pp)); });
  const mid = quads.flat().reduce((t, x) => t.add(x), new THREE.Vector3()).multiplyScalar(1 / (quads.length * 4));
  const ahead = new THREE.Vector3(V1.aim[0] - V1.from[0], V1.aim[1] - V1.from[1], V1.aim[2] - V1.from[2]).applyQuaternion(wi).add(eye);
  const view = new THREE.Matrix4().lookAt(eye, ahead, up).setPosition(eye).invert();
  const mc = mid.clone().applyMatrix4(view), cx = mc.x / -mc.z, cy = -mc.y / -mc.z;
  const cardId = new Uint8Array(NN * NN), handId = new Uint8Array(NN * NN);
  const cardDepth = new Float32Array(NN * NN).fill(Infinity), handDepth = new Float32Array(NN * NN).fill(Infinity);
  const pr = (x: THREE.Vector3) => { const c = x.clone().applyMatrix4(view); const z = -c.z; return [((c.x / z - cx + HALF) / (2 * HALF)) * NN, ((-c.y / z - cy + HALF) / (2 * HALF)) * NN, z] as const; };
  const tri = (a: readonly number[], b: readonly number[], c: readonly number[], which: number, id: Uint8Array, depth: Float32Array) => {
    const x0 = Math.max(0, Math.floor(Math.min(a[0]!, b[0]!, c[0]!))), x1 = Math.min(NN - 1, Math.ceil(Math.max(a[0]!, b[0]!, c[0]!)));
    const y0 = Math.max(0, Math.floor(Math.min(a[1]!, b[1]!, c[1]!))), y1 = Math.min(NN - 1, Math.ceil(Math.max(a[1]!, b[1]!, c[1]!)));
    const den = (b[1]! - c[1]!) * (a[0]! - c[0]!) + (c[0]! - b[0]!) * (a[1]! - c[1]!);
    if (Math.abs(den) < 1e-12) return;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5;
      const l0 = ((b[1]! - c[1]!) * (px - c[0]!) + (c[0]! - b[0]!) * (py - c[1]!)) / den, l1 = ((c[1]! - a[1]!) * (px - c[0]!) + (a[0]! - c[0]!) * (py - c[1]!)) / den, l2 = 1 - l0 - l1;
      if (l0 < 0 || l1 < 0 || l2 < 0) continue;
      const z = 1 / (l0 / a[2]! + l1 / b[2]! + l2 / c[2]!);
      if (z < depth[y * NN + x]!) { depth[y * NN + x] = z; id[y * NN + x] = which; }
    }
  };
  quads.forEach((q, i) => { const pp = q.map(pr); tri(pp[0]!, pp[1]!, pp[2]!, i + 1, cardId, cardDepth); tri(pp[0]!, pp[2]!, pp[3]!, i + 1, cardId, cardDepth); });
  const geo = clay.mesh.geometry, pos = geo.getAttribute("position"), ix = geo.getIndex()!;
  const of = new Uint8Array(pos.count); // 0 not the clay, 1 the thumb, 2 the rest of the clay
  clay.index.forEach((i, k) => { of[i] = clay.group[k] === "thumb pad" || clay.group[k] === "thumb root" ? 1 : 2; });
  const pts: (readonly number[])[] = []; const vv = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) pts.push(pr(clay.mesh.getVertexPosition(i, vv).applyMatrix4(clay.mesh.matrixWorld)));
  for (let t = 0; t < ix.count; t += 3) { const a = ix.getX(t), b = ix.getX(t + 1), c = ix.getX(t + 2); tri(pts[a]!, pts[b]!, pts[c]!, of[a] && of[b] && of[c] ? of[a]! : 3, handId, handDepth); }
  const n = quads.length;
  const shows = new Array<number>(n).fill(0), thumb = new Array<number>(n).fill(0);
  const edge: [number, number][] = [];
  let size = 0;
  for (let y = 0; y < NN; y++) {
    let lo = -1, hi = -1;
    const ty = ((y + 0.5) / NN) * 2 * HALF - HALF + cy;
    for (let x = 0; x < NN; x++) {
      const k = y * NN + x, c = cardId[k]!, h = handId[k]!, before = h !== 0 && handDepth[k]! < cardDepth[k]!;
      const tx = ((x + 0.5) / NN) * 2 * HALF - HALF + cx;
      if (h && h !== 3 && (before || !c) && Math.abs(tx) <= TANH && Math.abs(ty) <= TANV) size++;
      if (!c) continue;
      shows[c - 1]!++;
      if (before && h === 1) thumb[c - 1]!++;
      if (!before) { if (lo < 0) lo = x; hi = x; }
    }
    if (lo >= 0) edge.push([lo, y], [hi, y]);
  }
  const share = thumb.map((t, i) => (shows[i] ? t / shows[i]! : 0));
  // the foot corners of cards 1 to 4 that show
  const midOf = (q: THREE.Vector3[], end: 0 | 1) => (end ? q[2]!.clone().add(q[3]!) : q[0]!.clone().add(q[1]!)).multiplyScalar(0.5);
  const spread = (end: 0 | 1) => midOf(quads[0]!, end).distanceTo(midOf(quads[n - 1]!, end));
  const foot: 0 | 1 = spread(0) < spread(1) ? 0 : 1, topEnd: 0 | 1 = foot ? 0 : 1;
  let bare = 0;
  for (let i = 0; i < n - 1; i++) for (const [c, along, across] of foot ? [[2, 1, 3], [3, 0, 2]] : [[0, 3, 1], [1, 2, 0]]) {
    const q = quads[i]!, p = q[c!]!.clone();
    p.add(q[along!]!.clone().sub(q[c!]!).setLength(0.002)).add(q[across!]!.clone().sub(q[c!]!).setLength(0.002));
    const [x, y] = pr(p);
    if (x < 0 || y < 0 || x >= NN || y >= NN) continue;
    const k = Math.floor(y) * NN + Math.floor(x);
    if (cardId[k] === i + 1 && !(handId[k] !== 0 && handDepth[k]! < cardDepth[k]!)) bare++;
  }
  const lean = quads.map((q) => { const a = pr(midOf(q, foot)), b = pr(midOf(q, topEnd)); return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI; });
  const lc = quads[n - 1]!.map(pr);
  let area = 0;
  for (let i = 0; i < 4; i++) { const a = lc[i]!, b = lc[(i + 1) % 4]!; area += a[0] * b[1] - b[0] * a[1]; }
  size /= Math.abs(area) / 2;
  let cover = 1;
  if (edge.length >= 6) {
    edge.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o: [number, number], a: [number, number], b: [number, number]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lower: [number, number][] = [], upper: [number, number][] = [];
    for (const pp of edge) { while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, pp) <= 0) lower.pop(); lower.push(pp); }
    for (const pp of [...edge].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, pp) <= 0) upper.pop(); upper.push(pp); }
    const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
    let inHull = 0, hand = 0;
    for (let y = 0; y < NN; y++) for (let x = 0; x < NN; x++) {
      let inside = true;
      for (let k = 0; k < hull.length && inside; k++) if (cross(hull[k]!, hull[(k + 1) % hull.length]!, [x, y]) < 0) inside = false;
      if (!inside) continue;
      inHull++; if (handId[y * NN + x] !== 0 && handDepth[y * NN + x]! < cardDepth[y * NN + x]!) hand++;
    }
    cover = hand / inHull;
  }
  return { cover, share, crossed: share.filter((x) => x >= 0.05).length, bare, lean, size };
};
type Read = { seen: Seen; cover: number;  arm: string; pen: number; top: number; inside: number; gap: number[]; back: number[]; palm: number; root: number; shown: number; curl: FiveFingers; padAny: number };
const read = (clay: Clay, fingers: Record<string, number[]>, plate: Pose, thumb: number, x: number[]): Read => {
  const cards = cardsAt(plate, 5, STEP);
  const curl = fitFingers([clay], thumb, 0, cards, [0.6, 0.7, 0.75, 0.8]);
  const r = measure(clay, curl, 0, 0, cards); // leaves the clay posed with these curls
  const invs = cards.map(inv);
  // the pad's patch on the top card
  let n = 0, px = 0, pz = 0;
  clay.index.forEach((i, k) => {
    if (clay.group[k] !== "thumb pad") return;
    l.copy(clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld)).applyMatrix4(invs[4]!);
    const deep = CARD[1] / 2 - l.y;
    if (deep < -0.002 || deep > 0.002) return;
    n++; px += l.x; pz += l.z;
  });
  const inside = n ? Math.min(CARD[0] / 2 - Math.abs(px / n), CARD[2] / 2 - Math.abs(pz / n)) : -0.05;
  // the fingers: the gap to the back card's foot, and how much of each shows past every card
  const gap: number[] = []; let shownN = 0, allN = 0;
  for (const f of ["index", "middle", "ring", "little"]) {
    let g = Infinity;
    for (const i of fingers[f]!) {
      clay.mesh.getVertexPosition(i, v).applyMatrix4(clay.mesh.matrixWorld);
      l.copy(v).applyMatrix4(invs[0]!);
      const dx = Math.max(Math.abs(l.x) - CARD[0] / 2, 0), up = CARD[2] / 2 - l.z, dz = up < 0 ? -up : up > 0.02 ? up - 0.02 : 0, dy = -CARD[1] / 2 - l.y;
      g = Math.min(g, Math.hypot(dx, dz, dy));
      let over = false;
      for (const im of invs) { l.copy(v).applyMatrix4(im); if (Math.abs(l.x) <= CARD[0] / 2 && Math.abs(l.z) <= CARD[2] / 2) { over = true; break; } }
      allN++; if (!over) shownN++;
    }
    gap.push(g);
  }
  const back = (["index", "middle", "ring", "little"] as const).map((f) => r.back[f]);
  const mm = 1000;
  let pen = 0;
  pen += Number.isFinite(r.top["thumb pad"]) ? Number(process.env.PW ?? 5) * Math.abs(r.top["thumb pad"] * mm - 0.25) : 50;
  pen += Number(process.env.IW ?? 3) * Math.max(0, Number(process.env.IB ?? 13) - inside * mm);
  pen += 2 * Math.max(0, gap[2]! * mm - 1.2) + 2 * Math.max(0, gap[3]! * mm - 1.2);
  for (const b of back) pen += Number.isFinite(b) ? 5 * Math.max(0, b * mm - 0.5) : 10;
  pen += 10 * Math.max(0, r.cut.palm * mm + 1) + 10 * Math.max(0, r.cut["thumb root"] * mm + 1) + 10 * Math.max(0, r.front["thumb pad"] * mm - 0.5);
  const shown = shownN / allN;
  pen += 20 * shown;
  pen += 0.05 * (Math.abs(x[0]!) + Math.abs(x[1]!) + Math.abs(x[2]!)) + 0.05 * Math.hypot(x[3]!, x[4]!, x[5]!);
  const a = armOf(plate, curl);
  pen += a.pen;
  measure(clay, curl, 0, 0, cards);
  const seen = coverOf(clay, a.pose, cards), cover = seen.cover;
  pen += Number(process.env.CW ?? 300) * Math.max(0, cover - Number(process.env.CB ?? 0.075));
  pen += Number(process.env.XW ?? 0) * seen.share.reduce((t, x) => t + Math.max(0, 0.06 - x) / 0.06, 0) + Number(process.env.BW ?? 0) * seen.bare;
  pen += Number(process.env.LW ?? 0) * (Math.max(0, Math.abs(seen.lean[2]! - 20.8) - 4) + Math.max(0, seen.lean[0]! + 1));
  pen += Number(process.env.ZW ?? 0) * Math.max(0, seen.size - 1.07);
  return { seen, cover, arm: a.say, pen, top: r.top["thumb pad"], inside, gap, back, palm: r.cut.palm, root: r.cut["thumb root"], shown, curl, padAny: r.front["thumb pad"] };
};

it("search", async () => {
  const rough = await loadClay("left", "rough"), film = await loadClay("left", "film");
  const fr = own(rough), ff = own(film);
  const base = FAN_HOLD_WIDE.left[4]! as { p: Vec3; q: Quat; curl: FiveFingers };
  // the middle of the pad's patch at the base, in the hand's frame: the candidate plates turn about it
  measure(rough, base.curl, 0, 0, cardsAt(base, 5, STEP));
  const top = cardsAt(base, 5, STEP)[4]!; const it4 = inv(top);
  const c0 = new THREE.Vector3(); let n0 = 0;
  rough.index.forEach((i, k) => {
    if (rough.group[k] !== "thumb pad") return;
    rough.mesh.getVertexPosition(i, v).applyMatrix4(rough.mesh.matrixWorld); l.copy(v).applyMatrix4(it4);
    const deep = CARD[1] / 2 - l.y; if (deep < -0.002 || deep > 0.002) return; c0.add(v); n0++;
  });
  c0.multiplyScalar(1 / n0);
  const plateOfX = (x: number[]): Pose => {
    const rad = Math.PI / 180;
    const R = qMul(qAxis([1, 0, 0], x[0]! * rad), qMul(qAxis([0, 1, 0], x[1]! * rad), qAxis([0, 0, 1], x[2]! * rad)));
    const d = rot(R, [base.p[0] - c0.x, base.p[1] - c0.y, base.p[2] - c0.z]);
    return { p: [c0.x + d[0] + x[3]! / 1000, c0.y + d[1] + x[4]! / 1000, c0.z + d[2] + x[5]! / 1000], q: qMul(R, base.q) };
  };
  const show = (tag: string, r: Read) => `${tag}: pen ${r.pen.toFixed(2)}; COVER ${r.cover.toFixed(3)}; CROSSED ${r.seen.crossed} (${r.seen.share.map((x) => x.toFixed(3)).join(" ")}), BARE ${r.seen.bare}; LEAN ${r.seen.lean.map((x) => x.toFixed(1)).join(" ")}; SIZE ${r.seen.size.toFixed(2)}; pad ${(r.top * 1000).toFixed(2)} in, patch ${(r.inside * 1000).toFixed(1)} inside; gaps i/m/r/l ${r.gap.map((g) => (g * 1000).toFixed(1)).join(" / ")}; backs ${r.back.map((b) => (Number.isFinite(b) ? (b * 1000).toFixed(2) : "-")).join(" / ")}; palm ${(r.palm * 1000).toFixed(2)}, root ${(r.root * 1000).toFixed(2)}; shown ${(r.shown * 100).toFixed(1)}%; curl ${r.curl.map((c) => c.toFixed(3)).join(", ")}; ${r.arm}`;
  if (process.env.SCAN) {
    const lines: string[] = [];
    const st = process.env.START ? process.env.START.split(',').map(Number) : [0, 0, 0, 0, 0, 0, 0];
    for (const ax of [0, 1, 2]) for (const d of [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75]) {
      const x = st.slice(); x[ax] = x[ax]! + d;
      const r = read(rough, fr, plateOfX(x), base.curl[0] + x[6]!, x);
      lines.push(`axis ${"xyz"[ax]} ${d}: cover ${r.cover.toFixed(3)}; crossed ${r.seen.crossed} (${r.seen.share.map((x) => x.toFixed(2)).join(" ")}) bare ${r.seen.bare}; lean ${r.seen.lean[0]!.toFixed(0)} ${r.seen.lean[2]!.toFixed(0)}; size ${r.seen.size.toFixed(2)}; pad ${(r.top * 1000).toFixed(1)} in, patch ${(r.inside * 1000).toFixed(1)}; palm ${(r.palm * 1000).toFixed(1)}, root ${(r.root * 1000).toFixed(1)}; shown ${(r.shown * 100).toFixed(0)}%; ${r.arm}`);
    }
    fs.writeFileSync(process.env.OUT ?? "/tmp/wp/m63/scan.txt", lines.join("\n") + "\n");
    return;
  }
  const zero = [0, 0, 0, 0, 0, 0, 0];
  const out: string[] = [];
  out.push(show("base rough", read(rough, fr, plateOfX(zero), base.curl[0], zero)));
  out.push(show("base film", read(film, ff, plateOfX(zero), base.curl[0], zero)));
  let seed = Number(process.env.SEED ?? 1);
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return (s - 3) / 0.7071; };
  let best = process.env.START ? process.env.START.split(',').map(Number) : zero.slice(), bestR = read(rough, fr, plateOfX(best), base.curl[0] + best[6]!, best);
  const sig0 = (process.env.SIG ?? '12,12,12,8,8,8,0.08').split(',').map(Number);
  const N = Number(process.env.N ?? 2500);
  for (let i = 0; i < N; i++) {
    const k = 1 - 0.85 * (i / N);
    const x = best.map((b, j) => b + gauss() * sig0[j]! * k * (rnd() < 0.5 ? 1 : 0.25));
    x[6] = Math.max(-0.24, Math.min(0.6, x[6]!));
    const r = read(rough, fr, plateOfX(x), base.curl[0] + x[6]!, x);
    if (r.pen < bestR.pen) { best = x; bestR = r; }
  }
  out.push(`x (deg about the hand's x, y, z through the pad; mm along them; thumb's curl more): ${best.map((b) => b.toFixed(3)).join(", ")}`);
  out.push(show("best rough", bestR));
  out.push(show("best film", read(film, ff, plateOfX(best), base.curl[0] + best[6]!, best)));
  // the rows for five to one card, solved on both tiers as hold_fit.ts's solve does
  const plate5 = plateOfX(best); let rest = [0.6, 0.7, 0.75, 0.8];
  const rows: string[] = [];
  for (let n = 5; n >= 1; n--) {
    const plate = plateForCount(plate5, n, STEP);
    const curl = fitFingers([rough, film], base.curl[0] + best[6]!, 0, cardsAt(plate, n, STEP), rest);
    rest = curl.slice(1);
    rows.unshift(`    { p: [${plate.p.map((a) => a.toFixed(5)).join(", ")}], q: [${plate.q.map((a) => a.toFixed(6)).join(", ")}], curl: [${curl.map((a) => a.toFixed(3)).join(", ")}] },`);
  }
  out.push(...rows);
  fs.writeFileSync(process.env.OUT ?? "/tmp/wp/m63/search.txt", out.join("\n") + "\n");
}, 900_000);
