// THE LAG'S ALLOWANCE AS A READ (the lead's B6238 (4)). A throwaway, outside the repo; no line of src changed.
import { writeFileSync } from "node:fs";
import { startNight } from "/home/user/workspace/VR-Poker/src/capture/worldtake";
import type { FiveFingers, HandSide, Pose, Vec3 } from "/home/user/workspace/VR-Poker/src/core/world";
import { add, rot } from "/home/user/workspace/VR-Poker/src/hands/math";
import { HAND, handPoints } from "/home/user/workspace/VR-Poker/src/hands/skeleton";
import { tablePort } from "/home/user/workspace/VR-Poker/src/hands/table-port";
import { readTheList } from "/home/user/workspace/VR-Poker/src/sound/testing/listread";

const SEEDS = (process.env.SEEDS ?? "1987,2,5,9").split(",").map(Number);
const TICKS = Number(process.env.TICKS ?? 9300);
const OUT = process.env.OUT ?? "/tmp/wp/lag/out";
const SIDES: HandSide[] = ["left", "right"];
const REACH_TICKS = 90, NEAR_M = 0.04, GAP_TICKS = 5;
interface Thing { id: string; p: Vec3; radius: number; halfHeight: number }
/** scripted.ts lines 592 to 611, the same sum, for one thing. */
const clearOf = (side: HandSide, pose: Pose, pinch: number, curl: FiveFingers, o: Thing): { d: number; which: string } => {
  const points = handPoints(side, pose, pinch, curl);
  const balls: { c: Vec3; r: number; name: string }[] = [
    { c: pose.p, r: HAND.wristRadius, name: "wrist" },
    { c: add(pose.p, rot(pose.q, HAND.palmCollider)), r: HAND.palmRadius, name: "palm" },
    ...points.tips.map((c, i) => ({ c, r: HAND.tipRadius, name: `tip${i}` })),
    ...points.knuckles.map((c, i) => ({ c, r: HAND.knuckleRadius, name: `knuckle${i}` })),
    ...(side === "left" ? HAND.watchColliders.map((w) => ({ c: add(pose.p, rot(pose.q, w.at)), r: w.r, name: "watch" })) : []),
  ];
  const top = o.p[1] + o.halfHeight;
  let d = Infinity, which = "";
  for (const b of balls) {
    const across = Math.max(0, Math.hypot(b.c[0] - o.p[0], b.c[2] - o.p[2]) - o.radius);
    const v = Math.hypot(across, Math.max(0, b.c[1] - top)) - b.r;
    if (v < d) { d = v; which = b.name; }
  }
  return { d, which };
};
interface Row { t: number; side: HandSide; id: string; A: number; W: number; Ww: number; Wf: number; whichA: string; whichW: string }
const main = async () => {
  const read = await readTheList();
  console.log(`list read: ${read.said}`);
  const passLines: string[] = [];
  const sum: string[] = [];
  for (const seed of SEEDS) {
    const t0 = Date.now();
    const night = startNight({ preset: "hand.whole", seed });
    const w = night.engine.world;
    const held: Record<HandSide, (string | null)[]> = { left: [null], right: [null] };
    const rows: Row[] = [];
    let emptyTicks = 0, sameWrist = 0, wristMax = 0, wristOver1 = 0, noInput = 0;
    for (let t = 1; t <= TICKS; t++) {
      night.engine.step(1);
      const inp = night.engine.lastInputs;
      const standing = tablePort.all(w).filter((o) => !o.flat && o.where === "table");
      for (const side of SIDES) {
        const hand = w.hands[side];
        held[side].push(hand.holds);
        if (hand.holds !== null) continue;
        const ask = inp?.hands[side];
        if (!ask || !ask.tracked) { noInput++; continue; }
        const wp: Pose = { p: hand.wrist.p, q: hand.wrist.q };
        const ap: Pose = { p: ask.wrist.p, q: ask.wrist.q };
        const dw = Math.hypot(wp.p[0] - ap.p[0], wp.p[1] - ap.p[1], wp.p[2] - ap.p[2]);
        emptyTicks++;
        if (dw < 1e-5) sameWrist++;
        if (dw > 1e-3) wristOver1++;
        wristMax = Math.max(wristMax, dw);
        for (const o of standing) {
          const A = clearOf(side, ap, ask.pinch, ask.curl, o);
          const W = clearOf(side, wp, hand.pinch, hand.curl, o);
          if (A.d >= NEAR_M && W.d >= NEAR_M) continue;
          const Ww = clearOf(side, wp, ask.pinch, ask.curl, o);
          const Wf = clearOf(side, ap, hand.pinch, hand.curl, o);
          rows.push({ t, side, id: o.id, A: A.d, W: W.d, Ww: Ww.d, Wf: Wf.d, whichA: A.which, whichW: W.which });
        }
      }
    }
    const own = (side: HandSide, t: number, id: string): boolean => {
      for (let k = Math.max(0, t - REACH_TICKS); k <= Math.min(TICKS, t + REACH_TICKS); k++) if (held[side][k] === id) return true;
      return false;
    };
    const not = rows.filter((r) => !own(r.side, r.t, r.id));
    const under10 = not.filter((r) => r.W < 0.01).length;
    const askedUnder10 = not.filter((r) => r.A < 0.01).length;
    // passes
    const by = new Map<string, Row[]>();
    for (const r of not) { const k = `${r.side}|${r.id}`; if (!by.has(k)) by.set(k, []); by.get(k)!.push(r); }
    let passes = 0;
    for (const [k, list] of by) {
      let run: Row[] = [];
      const end = () => {
        if (!run.length) return;
        passes++;
        const least = (f: (r: Row) => number) => run.reduce((a, r) => (f(r) < f(a) ? r : a));
        const a = least((r) => r.A), ww = least((r) => r.W), w1 = least((r) => r.Ww), w2 = least((r) => r.Wf);
        const mm = (v: number) => (v * 1000).toFixed(2);
        passLines.push(`seed ${seed} | ${k} | ticks ${run[0]!.t} to ${run[run.length - 1]!.t} (${run.length}) | least A ${mm(a.A)} at ${a.t} by ${a.whichA} | least W ${mm(ww.W)} at ${ww.t} by ${ww.whichW} | due ${mm(a.A - ww.W)} | wrist's half ${mm(a.A - w1.Ww)} | fingers' half ${mm(a.A - w2.Wf)}`);
        run = [];
      };
      for (const r of list) { if (run.length && r.t - run[run.length - 1]!.t > GAP_TICKS) end(); run.push(r); }
      end();
    }
    sum.push(`seed ${seed}: ${TICKS} ticks; empty hand-ticks ${emptyTicks} (no asked hand on ${noInput}); wrists the same (under 0.01 mm) on ${sameWrist}; over 1 mm apart on ${wristOver1}; farthest apart ${(wristMax * 1000).toFixed(2)} mm; near rows not own ${not.length} (own ${rows.length - not.length}); W under 10 mm not own ${under10}; A under 10 mm not own ${askedUnder10}; passes ${passes}; ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    console.log(sum[sum.length - 1]);
    writeFileSync(`${OUT}.passes.txt`, passLines.join("\n") + "\n");
    writeFileSync(`${OUT}.sum.txt`, sum.join("\n") + "\n");
  }
};
main().then(() => { console.log("DONE"); process.exit(0); }, (e) => { console.error(e); process.exit(1); });
