// SAL'S BODY DOES NOT MOVE BETWEEN ITS WHOLE STEPS, HIS FACE DRAWN SMOOTH (the lead's B2864, Dec 7, 2026:
// "B1298 (4) eased the mouth, lids, brows and laugh between the 15 Hz steps; it was not to move the body between
// its steps. ... the body's reads of the face (the shoulders' turn and the breath on the chest, and any other
// term of the face the body takes) are taken at the body's whole step whether the face is stepped or smooth; the
// face's own shapes stay eased. Row first, from your probe, on the page's own draw (stepped = false): Sal's left
// hold and right hold move 0 mm on every off-step tick of night.first seed 2 (bar 0.01 mm)").
//
// What it reads: the night as the engine alone plays it (autoplay) with the list read (its ticks are the page's),
// Sal joined from the rough files and drawn alone by his scene's own `drawAt` on EVERY TICK with his face drawn
// smooth (`stepped: false`, what src/scenes/sal/built/index.ts hands him on the page since e8f72fa8e). On each
// tick: his left hold and his right hold (body.holds.L, body.holds.R) in the room, against the tick before.
// An off-step tick: one that is not a whole number of puppet steps from the start of his action
// (src/scenes/men/lookhold.ts, `sinceBodyStep`).
// THE BAR, the lead's, said here and not tuned toward: on every off-step tick each hold goes no further than
// 0.01 mm from the tick before.
// THE TICKS THE TABLE'S MONEY MOVES HIS RIGHT HAND ON (the lead's B2877 (2), Dec 7, 2026), told apart BY MEASURE
// ONLY, never by a list of ticks: (i) the top of the money in his stacks' place (src/scenes/sal/built/man.ts,
// `moneyTopInSalsPlace`, the number his right hand is lifted clear of) differs from the tick before, and (ii) his
// right hold's move on that tick is no larger than that change plus 0.01 mm. Each such tick is printed with its
// line, the move, the top's change and the move's share along up, and counted; it is not barred. "Not (a) [the
// lift read at his body's whole step]: his hand would stand in the money for up to 3 ticks after a stack grows; a
// hand that rises on the tick the money lands is the lesser thing." Every other off-step tick stays at 0.01 mm,
// and his left hold on every one.
// THE LIFT IS NOT ONE TO ONE WITH THE TOP (a clearance curve, `liftBlendClearance`): MEASURED seed 2, the move
// against the top's change: 3.81 against 4.0 mm, 5.41, 4.76 and 5.50 against 6.0 mm. Both are printed.
// THE LEAD'S B2905 (Dec 7, 2026), three things cut by measure, never by a list of ticks:
// (B) (ii) is read along up: "the move's part along up is no larger than the top's change plus 0.1 mm; the sideways
//     part printed, no bar" (seed 1987, ticks 81,797 and 81,805: 6.05 and 6.07 mm up against a top 6.00 mm higher).
// (A) THE MONEY ROWS (NOT MET until their mend lands). A tick is the money's when a value his right hand reads from
//     the table changed on it: that top, or the set of his standing things the clear reads
//     (src/scenes/sal/built/sip.ts, `clearRightStandingProps`: `roll.Sal.0` and every `stack.Sal.*` whose `where` is
//     "table", by its place and turn). A tick the set changed on with the top unchanged is not barred in the
//     whole-step rows; it is printed there with what changed and it is the money rows': "the right hold's move in
//     one tick that is from the money (the clear and the lift) is no larger than 5 mm". MEASURED before the mend:
//     the clear meets a stack whole on the tick its `where` turns from air to table (17.61 mm at seed 2 tick
//     28,701; 8.50 and 68.55 mm at seed 1987 ticks 104,195 and 104,207), and the hold falls 42.29 mm (seed 3, tick
//     57,555) and 33.69 mm (seed 1987, tick 80,255) in one tick when money leaves his place. The money rows read
//     the off-step ticks alone: on a whole step the move is his body's step too. NOT in them yet, the second half
//     of the lead's rule ("no point of his hand, cuff or forearm inside a standing stack's box"): it comes with the
//     mend's own commit.
// (C) THE TALK ROWS. His left hold over 0.01 mm on an off-step tick that stands (0.01 mm) when the tick is drawn
//     again with the world's talk as it stood the tick before is the talk's: the step's face of B2350 (4) is read
//     from this tick's world, not from his last step's. Seed 1987, tick 110,119, 0.023 mm, in a sip: NOT MET.
// NOT what it reads: his head's turn, his eyes and his face's shapes (they are eased); Vince and Donnie; the table.
//
// MEASURED before the mend (the probe of 2:31 to 2:43 PM MT, Dec 7, on the scratch merge a684281f2, seed 2, the
// left hold alone): 429 off-step ticks over 5 mm, 5,384 from 1 to 5 mm, 47,067 under 1 mm, 660 still; the largest
// 17.53 mm at tick 8,642 ("gather the cards"); with his face drawn in its steps 0 of 53,540.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { moneyTopInSalsPlace, seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

/** The furthest a hold may go in one tick between two steps of his body, mm (the lead's B2864). */
const HOLD_MOST_MM = 0.01;
/** On a tick the money's top changes: the most his right hold's move along up may pass that change by, mm (the lead's B2905 (B)). */
const UP_OVER_TOP_MM = 0.1;
/** The furthest his right hold may go in one tick for the money, mm (the lead's B2905 (A)). */
const MONEY_MOST_MM = 5;
/** The deepest a point of his right forearm, cuff or hand may stand inside a standing stack's box, mm (B1344 (3)'s own bar, tests/scene.sal.sip-glass: "0 steps > 2 mm"). */
const BOX_MOST_MM = 2;
const K = config.clock.tickHz / config.clock.puppetStepHz;
/** Seed, the least off-step ticks the night must give, the rows' limit in ms (seed 2's was set with the row; never lengthened), the talk row is NOT MET. */
const NIGHTS = [
  [2, 40_000, 300_000, false],
  [1987, 70_000, 480_000, true],
  [3, 60_000, 480_000, false],
] as const;

interface HoldRead { over: number; over5: number; mid: number; most: number; where: string; first: string[] }
interface NightRead {
  ticks: number;
  off: number;
  left: HoldRead;
  right: HoldRead;
  /** Right hold, the top changed, the move along up within the change: printed, counted. */
  byTop: string[];
  /** Right hold, the clear's set changed with the top unchanged: printed, counted; the money rows'. */
  bySet: string[];
  /** Every off-step tick of the money's on which his right hold moved over 0.01 mm: the move, mm, and where. */
  money: { mm: number; where: string }[];
  /** Left hold, over 0.01 mm, standing with the talk of the tick before. */
  byTalk: string[];
  /** The points of his right forearm, cuff and hand inside a standing stack's box of his, on every tick drawn. */
  inBox: { points: number; ticks: number; over0: number; overBar: number; deepest: number; where: string; byAction: Map<string, { ticks: number; deepest: number; where: string }>; first: string[]; /** The least room between a point and a box, mm, over the night (the measure is not blind: it reads his arm at the money). */ closest: number; closestWhere: string };
}
interface Standing { id: string; where: string; p: readonly number[]; q: readonly number[] }

/** One night read once for all its rows (the rows of a seed share it; each row run alone reads it within its own limit). */
const nights = new Map<number, Promise<NightRead>>();
const nightOf = (seed: number): Promise<NightRead> => {
  let read = nights.get(seed);
  if (!read) {
    read = readNight(seed);
    nights.set(seed, read);
  }
  return read;
};

const readNight = async (seed: number): Promise<NightRead> => {
  await readTheList();
  const man = await joinFromDisk("rough", { stepped: false });
  seatSal(man, config);
  expect(man.stepped, "his face is drawn smooth, as on the page").toBe(false);
  const left = man.body.holds.L as THREE.Object3D;
  const right = man.body.holds.R as THREE.Object3D;
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world;
  const wasL = new THREE.Vector3(), wasR = new THREE.Vector3(), at = new THREE.Vector3();
  const blank = (): HoldRead => ({ over: 0, over5: 0, mid: 0, most: 0, where: "", first: [] });
  const out: NightRead = { ticks: 0, off: 0, left: blank(), right: blank(), byTop: [], bySet: [], money: [], byTalk: [], inBox: { points: 0, ticks: 0, over0: 0, overBar: 0, deepest: 0, where: "", byAction: new Map(), first: [], closest: Infinity, closestWhere: "" } };
  // THE SECOND HALF OF THE MONEY ROWS (the lead's B2905 (A), B2926 (2)): every point of the drawn skin that his right
  // forearm, cuff or hand carries (a weight over 0.01 on one of the 17 bones of B1344 (3), as tests/scene.sal.sip-glass
  // picks them), against the box of every stack of his standing on the table (`where` "table"; the stack kind's own
  // size, turned as the stack is, no margin). A point's depth: how far it stands inside the nearest face of the box.
  // The least room between a point and a box is read with it (points within 30 mm of a box), so the row says what
  // it saw when it reads 0.
  const groups = armPoints(man.root);
  out.inBox.points = groups.reduce((n, g) => n + g.count, 0);
  const PAD = 0.03;
  const half = kindOf("stack").size.map((v) => v / 2) as [number, number, number];
  const boundR = Math.hypot(half[0], half[2]);
  const qInv = new THREE.Quaternion(), loc = new THREE.Vector3();
  const deepestInAStack = (): { mm: number; id: string; room: number; roomId: string } => {
    const stacks = world.things.list.filter((t) => t && t.where === "table" && t.id.startsWith("stack.Sal."));
    if (stacks.length === 0) return { mm: 0, id: "", room: Infinity, roomId: "" };
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const t of stacks) {
      x0 = Math.min(x0, t.p[0] - boundR); x1 = Math.max(x1, t.p[0] + boundR);
      y0 = Math.min(y0, t.p[1] - half[1]); y1 = Math.max(y1, t.p[1] + half[1]);
      z0 = Math.min(z0, t.p[2] - boundR); z1 = Math.max(z1, t.p[2] + boundR);
    }
    const near: [number, number, number][] = [];
    for (const g of groups) {
      g.mesh.skeleton.update();
      worldPoints(g, (wx, wy, wz) => {
        if (wx < x0 - PAD || wx > x1 + PAD || wy < y0 - PAD || wy > y1 + PAD || wz < z0 - PAD || wz > z1 + PAD) return;
        near.push([wx, wy, wz]);
      });
    }
    let deep = 0, id = "", room = Infinity, roomId = "";
    if (near.length === 0) return { mm: 0, id, room, roomId };
    for (const t of stacks) {
      qInv.set(t.q[0], t.q[1], t.q[2], t.q[3]).invert();
      for (const [wx, wy, wz] of near) {
        if (Math.abs(wy - t.p[1]) >= half[1] + PAD || Math.abs(wx - t.p[0]) >= boundR + PAD || Math.abs(wz - t.p[2]) >= boundR + PAD) continue;
        loc.set(wx - t.p[0], wy - t.p[1], wz - t.p[2]).applyQuaternion(qInv);
        const ex = Math.abs(loc.x) - half[0], ey = Math.abs(loc.y) - half[1], ez = Math.abs(loc.z) - half[2];
        // Outside: the way to the box. Inside: minus the way to its nearest face.
        const away = ex <= 0 && ey <= 0 && ez <= 0 ? Math.max(ex, ey, ez) : Math.hypot(Math.max(ex, 0), Math.max(ey, 0), Math.max(ez, 0));
        if (away < room) {
          room = away;
          roomId = t.id;
        }
        if (-away > deep) {
          deep = -away;
          id = t.id;
        }
      }
    }
    return { mm: deep * 1000, id, room: room * 1000, roomId };
  };
  let boxWas = { mm: 0, id: "", room: Infinity, roomId: "" };
  const note = (r: HoldRead, mm: number, said: string): void => {
    r.over++;
    if (mm > 5) r.over5++;
    else if (mm >= 1) r.mid++;
    if (r.first.length < 8) r.first.push(said);
  };
  // What the clear reads of the table (sip.ts, clearRightStandingProps): his roll and his stacks standing on it.
  const standing = (): Map<string, Standing> => {
    const m = new Map<string, Standing>();
    for (const t of world.things.list) {
      if (!t || t.where !== "table" || (t.id !== "roll.Sal.0" && !t.id.startsWith("stack.Sal."))) continue;
      m.set(t.id, { id: t.id, where: t.where, p: [t.p[0], t.p[1], t.p[2]], q: [t.q[0], t.q[1], t.q[2], t.q[3]] });
    }
    return m;
  };
  const changed = (was: Map<string, Standing>, now: Map<string, Standing>): string[] => {
    const said: string[] = [];
    for (const [id, n] of now) {
      const w = was.get(id);
      if (!w) {
        const t = wasAll.get(id);
        said.push(`${id} now standing (where ${t ? `"${t.where}"` : "nowhere"} the tick before${t ? `, moved ${(Math.hypot(n.p[0]! - t.p[0]!, n.p[1]! - t.p[1]!, n.p[2]! - t.p[2]!) * 1000).toFixed(2)} mm, ${((n.p[1]! - t.p[1]!) * 1000).toFixed(2)} of it up` : ""})`);
      } else if (w.p.some((x, i) => x !== n.p[i]) || w.q.some((x, i) => x !== n.q[i])) {
        said.push(`${id} moved ${(Math.hypot(n.p[0]! - w.p[0]!, n.p[1]! - w.p[1]!, n.p[2]! - w.p[2]!) * 1000).toFixed(2)} mm`);
      }
    }
    for (const id of was.keys()) if (!now.has(id)) said.push(`${id} no longer standing`);
    return said;
  };
  // Where each of his roll and stacks was the tick before, standing or not (for the print alone).
  let wasAll = new Map<string, Standing>();
  const all = (): Map<string, Standing> => {
    const m = new Map<string, Standing>();
    for (const t of world.things.list) {
      if (!t || (t.id !== "roll.Sal.0" && !t.id.startsWith("stack.Sal."))) continue;
      m.set(t.id, { id: t.id, where: t.where, p: [t.p[0], t.p[1], t.p[2]], q: [] });
    }
    return m;
  };
  const talkNow = (): typeof world.talk => ({ ...world.talk, started: structuredClone(world.talk.started), speaking: structuredClone(world.talk.speaking), coming: structuredClone(world.talk.coming) });
  let talkWas = talkNow();
  let setWas = standing();
  let topWas = 0;
  let has = false;
  while (!world.game.over) {
    night.engine.step(1);
    out.ticks++;
    const s = world.men.Sal;
    const offStep = sinceBodyStep(world.tick, s.actionSince, K) > 0;
    if (offStep) out.off++;
    const top = moneyTopInSalsPlace(world);
    const topMm = (top - topWas) * 1000;
    const set = standing();
    const allNow = all();
    man.drawAt(world, world.tick);
    const where = `tick ${world.tick}, "${s.action}" since ${s.actionSince}, line ${s.lineId ?? "none"}`;
    right.getWorldPosition(at);
    if (has && offStep) {
      const mm = at.distanceTo(wasR) * 1000;
      const r = out.right;
      if (mm > HOLD_MOST_MM) {
        const up = (at.y - wasR.y) * 1000;
        const side = Math.hypot(at.x - wasR.x, at.z - wasR.z) * 1000;
        const sets = changed(setWas, set);
        if (topMm !== 0 || sets.length > 0) out.money.push({ mm, where });
        if (topMm !== 0 && Math.abs(up) <= Math.abs(topMm) + UP_OVER_TOP_MM) {
          out.byTop.push(`${where}: the move ${mm.toFixed(2)} mm, the top's change ${topMm.toFixed(2)} mm, along up ${up.toFixed(2)} mm (share ${(up / mm).toFixed(3)}), sideways ${side.toFixed(2)} mm`);
        } else if (topMm === 0 && sets.length > 0) {
          out.bySet.push(`${where}: the move ${mm.toFixed(2)} mm, along up ${up.toFixed(2)} mm, sideways ${side.toFixed(2)} mm, the top unchanged; what the clear reads changed: ${sets.join(", ")}`);
        } else {
          note(r, mm, `${mm.toFixed(2)} mm at ${where} (the top's change ${topMm.toFixed(2)} mm, along up ${up.toFixed(2)} mm)`);
        }
      }
      if (mm > r.most) {
        r.most = mm;
        r.where = where;
      }
    }
    // Read again only when his right hold moved or the set of his standing stacks changed (and on every whole step):
    // on the other ticks his arm and the stacks stand as they did, and the depth is the tick before's.
    if (!has || !offStep || at.distanceTo(wasR) * 1000 > HOLD_MOST_MM || changed(setWas, set).length > 0) boxWas = deepestInAStack();
    out.inBox.ticks++;
    if (boxWas.room < out.inBox.closest) {
      out.inBox.closest = boxWas.room;
      out.inBox.closestWhere = `${boxWas.room.toFixed(2)} mm from ${boxWas.roomId} at ${where}`;
    }
    if (boxWas.mm > 0) {
      const b = out.inBox;
      b.over0++;
      const said = `${boxWas.mm.toFixed(2)} mm in ${boxWas.id} at ${where}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step`;
      if (boxWas.mm > BOX_MOST_MM) {
        b.overBar++;
        if (b.first.length < 6) b.first.push(said);
        const a = b.byAction.get(s.action) ?? { ticks: 0, deepest: 0, where: "" };
        a.ticks++;
        if (boxWas.mm > a.deepest) {
          a.deepest = boxWas.mm;
          a.where = said;
        }
        b.byAction.set(s.action, a);
      }
      if (boxWas.mm > b.deepest) {
        b.deepest = boxWas.mm;
        b.where = said;
      }
    }
    wasR.copy(at);
    left.getWorldPosition(at);
    const leftNow = at.clone();
    if (has && offStep) {
      const mm = leftNow.distanceTo(wasL) * 1000;
      const r = out.left;
      if (mm > HOLD_MOST_MM) {
        // The tick drawn again with the talk as it stood the tick before (the drawer keeps nothing between two draws).
        man.drawAt({ ...world, talk: talkWas }, world.tick);
        left.getWorldPosition(at);
        const then = at.distanceTo(wasL) * 1000;
        if (then <= HOLD_MOST_MM) {
          const parts = (["started", "speaking", "coming", "said"] as const).filter((key) => JSON.stringify(world.talk[key]) !== JSON.stringify(talkWas[key]));
          out.byTalk.push(`${mm.toFixed(4)} mm at ${where}, ${sinceBodyStep(world.tick, s.actionSince, K)} after his step; with the talk of the tick before ${then.toFixed(4)} mm; of the talk changed on this tick: ${parts.join(", ") || "none of started, speaking, coming, said"}`);
        } else {
          note(r, mm, `${mm.toFixed(2)} mm at ${where} (with the talk of the tick before ${then.toFixed(2)} mm)`);
        }
      }
      if (mm > r.most) {
        r.most = mm;
        r.where = where;
      }
    }
    wasL.copy(leftNow);
    topWas = top;
    setWas = set;
    wasAll = allNow;
    talkWas = talkNow();
    has = true;
  }
  man.dispose();
  for (const [side, r] of [["left", out.left], ["right", out.right]] as const) {
    console.log(
      `BODY WHOLESTEP seed ${seed}, his ${side} hold: ${out.ticks} ticks read, ${out.off} off-step; over ${HOLD_MOST_MM} mm and not told apart on ${r.over} of them (over 5 mm ${r.over5}, 1 to 5 mm ${r.mid}); the largest move of all ${r.most.toFixed(2)} mm at ${r.where}${r.first.length ? `; the first: ${r.first.join("; ")}` : ""}`,
    );
  }
  console.log(`BODY WHOLESTEP seed ${seed}, his right hold on the ticks the money's top in his stacks' place changes, the move along up within the change and ${UP_OVER_TOP_MM} mm (the lift is a clearance curve, not one to one with the top; the sideways part has no bar): ${out.byTop.length}${out.byTop.length ? `: ${out.byTop.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, his right hold on the ticks the clear's set of his standing things changes with the top unchanged (the money rows'): ${out.bySet.length}${out.bySet.length ? `: ${out.bySet.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, his left hold on the ticks it stands with the talk of the tick before (the talk rows'): ${out.byTalk.length}${out.byTalk.length ? `: ${out.byTalk.join(" | ")}` : ""}`);
  console.log(`BODY WHOLESTEP seed ${seed}, the points of his right forearm, cuff and hand inside a standing stack's box of his: ${out.inBox.points} points, ${out.inBox.ticks} ticks read; the least room between a point and a box ${out.inBox.closestWhere || "none within 30 mm"}; a point inside on ${out.inBox.over0}; deeper than ${BOX_MOST_MM} mm on ${out.inBox.overBar}; the deepest ${out.inBox.deepest.toFixed(2)} mm${out.inBox.where ? ` (${out.inBox.where})` : ""}${out.inBox.overBar ? `; by his action: ${[...out.inBox.byAction].map(([a, v]) => `"${a}" ${v.ticks} ticks, the deepest ${v.where}`).join(" | ")}; the first: ${out.inBox.first.join(" | ")}` : ""}`);
  return out;
};

interface ArmPoints { mesh: THREE.SkinnedMesh; count: number; pos: Float32Array; idx: Uint16Array; wt: Float32Array }
/** The 17 bones of B1344 (3) (src/scenes/sal/built/sip.ts, RIGHT_ARM_PROP_BONES): his right forearm (the cuff rides it) and his right hand. */
const RIGHT_ARM_BONES: ReadonlySet<string> = new Set(["forearm_R", "hand_R", ...["index", "little", "middle", "ring", "thumb"].flatMap((f) => [1, 2, 3].map((n) => `${f}_${n}_R`))]);
/** Every point of a skinned mesh under `root` that one of those bones carries with a weight over 0.01 (as tests/scene.sal.sip-glass picks them). */
const armPoints = (root: THREE.Object3D): ArmPoints[] => {
  const groups: ArmPoints[] = [];
  const p = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.SkinnedMesh;
    if (!m.isSkinnedMesh || !m.skeleton) return;
    const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight"), gp = m.geometry.getAttribute("position");
    if (!si || !sw || !gp) return;
    const picked: number[] = [];
    for (let i = 0; i < si.count; i++) {
      let sum = 0;
      for (let j = 0; j < 4; j++) if (RIGHT_ARM_BONES.has(m.skeleton.bones[si.getComponent(i, j)]?.name ?? "")) sum += sw.getComponent(i, j);
      if (sum > 0.01) picked.push(i);
    }
    if (picked.length === 0) return;
    const n = picked.length;
    const pos = new Float32Array(n * 3), idx = new Uint16Array(n * 4), wt = new Float32Array(n * 4);
    for (let v = 0; v < n; v++) {
      const vi = picked[v]!;
      p.fromBufferAttribute(gp, vi).applyMatrix4(m.bindMatrix);
      pos[v * 3] = p.x;
      pos[v * 3 + 1] = p.y;
      pos[v * 3 + 2] = p.z;
      for (let j = 0; j < 4; j++) {
        idx[v * 4 + j] = si.getComponent(vi, j);
        wt[v * 4 + j] = sw.getComponent(vi, j);
      }
    }
    groups.push({ mesh: m, count: n, pos, idx, wt });
  });
  return groups;
};
const _skin = new THREE.Matrix4(), _pt = new THREE.Vector3();
/** Each of those points in the room, as the skin is drawn: matrixWorld * bindMatrixInverse * (the bones' weighted sum on the bound point). The skeleton is updated by the caller. */
const worldPoints = (g: ArmPoints, each: (x: number, y: number, z: number) => void): void => {
  const bm = g.mesh.skeleton.boneMatrices!;
  _skin.multiplyMatrices(g.mesh.matrixWorld, g.mesh.bindMatrixInverse);
  for (let v = 0; v < g.count; v++) {
    const bx = g.pos[v * 3]!, by = g.pos[v * 3 + 1]!, bz = g.pos[v * 3 + 2]!;
    let sx = 0, sy = 0, sz = 0;
    for (let j = 0; j < 4; j++) {
      const w = g.wt[v * 4 + j]!;
      if (w === 0) continue;
      const o = g.idx[v * 4 + j]! * 16;
      sx += w * (bm[o]! * bx + bm[o + 4]! * by + bm[o + 8]! * bz + bm[o + 12]!);
      sy += w * (bm[o + 1]! * bx + bm[o + 5]! * by + bm[o + 9]! * bz + bm[o + 13]!);
      sz += w * (bm[o + 2]! * bx + bm[o + 6]! * by + bm[o + 10]! * bz + bm[o + 14]!);
    }
    _pt.set(sx, sy, sz).applyMatrix4(_skin);
    each(_pt.x, _pt.y, _pt.z);
  }
};

describe("Sal's body between its whole steps, his face drawn smooth (B2864)", () => {
  for (const [seed, least, limit, talkNotMet] of NIGHTS) {
    it(
      `night.first seed ${seed}: on every off-step tick his left hold and his right hold go no further than ${HOLD_MOST_MM} mm, but for the ticks told apart by measure: the money's (his right hold) and the talk's (his left)`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        expect(n.left.over, `his left hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the talk's; the first: ${n.left.first.join("; ")}`).toBe(0);
        expect(n.right.over, `his right hold: off-step ticks over ${HOLD_MOST_MM} mm that are not the money's; the first: ${n.right.first.join("; ")}`).toBe(0);
      },
      limit,
    );

    it.fails(
      `night.first seed ${seed}: his right hold's move in one off-step tick that is from the money (the clear and the lift) is no larger than ${MONEY_MOST_MM} mm: NOT MET (B2905 (A)): the clear meets a stack of his whole on the tick it lands, and the lift lets go whole on the tick money leaves his place (src/scenes/sal/built/sip.ts clearRightStandingProps; man.ts liftBlendClearance)`,
      async () => {
        const n = await nightOf(seed);
        const over = n.money.filter((m) => m.mm > MONEY_MOST_MM).sort((a, b) => b.mm - a.mm);
        console.log(`BODY WHOLESTEP seed ${seed}, the money's off-step ticks his right hold moved on: ${n.money.length}; over ${MONEY_MOST_MM} mm: ${over.length}${over.length ? `: ${over.map((m) => `${m.mm.toFixed(2)} mm at ${m.where}`).join(" | ")}` : ""}`);
        expect(n.money.length, "the money's ticks read").toBeGreaterThan(0);
        expect(over.length, `the money's off-step ticks his right hold went over ${MONEY_MOST_MM} mm on; the largest: ${over[0] ? `${over[0].mm.toFixed(2)} mm at ${over[0].where}` : "none"}`).toBe(0);
      },
      limit,
    );

    it(
      `night.first seed ${seed}: on every tick drawn no point of his right forearm, cuff or hand stands deeper than ${BOX_MOST_MM} mm inside the box of a stack of his standing on the table (B1344 (3), the second half of the money rows; the deepest printed)`,
      async () => {
        const n = await nightOf(seed);
        expect(n.inBox.ticks, "ticks read").toBe(n.ticks);
        expect(n.inBox.points, "points of his right forearm, cuff and hand read").toBeGreaterThan(500);
        expect(n.inBox.closest, "the least room between a point and a standing stack's box, mm: the measure read his arm at his money").toBeLessThan(30);
        expect(n.inBox.overBar, `ticks with a point deeper than ${BOX_MOST_MM} mm inside a standing stack's box; the deepest: ${n.inBox.where}`).toBe(0);
      },
      limit,
    );

    (talkNotMet ? it.fails : it)(
      `night.first seed ${seed}: his left hold stands on every off-step tick whatever the talk does on it${talkNotMet ? ": NOT MET (B2905 (C)): tick 110,119, 0.023 mm in a sip: the step's face (B2350 (4)) is read from the talk of the tick drawn, not of his last step" : ""}`,
      async () => {
        const n = await nightOf(seed);
        expect(n.off, "off-step ticks read").toBeGreaterThan(least);
        expect(n.byTalk.length, `off-step ticks his left hold went over ${HOLD_MOST_MM} mm on that stand with the talk of the tick before: ${n.byTalk.join("; ")}`).toBe(0);
      },
      limit,
    );
  }
});
