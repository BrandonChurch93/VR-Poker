// Each forearm runs from the wrist toward the player's own elbow, and the elbow is found from a shoulder fixed to
// the seat by a two-bone solve, never by carrying the hand's own line on (ruling B650, 2).
//
// Before this the elbow was one fixed place by the seat except with the watch raised, and a wrist asked to bend more
// than 75 degrees kept its sleeve on the hand's own line: in the draw the pinching arm came down from the top of the
// frame, and its elbow stood nearer the height of the eyes than 0.20 m.
//
// The rule, held at every tick of the made-up player's night `hand.whole` on seeds 1987, 2, 5 and 9, both arms:
//   - no point of a sleeve stands above the height of the seat's eyes,
//   - each elbow stands 0.20 m or more below them, on its own side of the middle: the elbow the solve gives, and the
//     place a forearm's length up the sleeve as it is drawn,
//   - the left sleeve as it is drawn runs to the elbow the solve gives; the right, drawn on the mean line of this tick
//     and the seven before it (ruling B866, 1), stands no farther off it than the farthest of those ticks' own lines,
//   - the drawn sleeve's line turns no more than 15 degrees in one tick (ruling B732, 5),
//   - with the wrist inside the arm's reach by more than the fade, the upper arm and the forearm are their own lengths.
// And for a player in a headset alike: the same for wrists anywhere a hand can be, turned any way.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Pose, Quat, Vec3 } from "../src/core/world";
import { dist, dot, norm, rot, sub } from "../src/hands/math";
import { SLEEVE, armEnd, elbowFor, farReach, shoulderFor, shoulderOf, sleeveAim, sleeveAimDrawn, sleeveBrought, sleeveEnd } from "../src/hands/sleeve";

const SEEDS = [1987, 2, 5, 9];
const TICKS = 9300;
const EYE_Y = config.seat.eyeHeightM;
const ELBOW_BELOW_EYES_M = 0.2;
const SIDES: HandSide[] = ["left", "right"];
const sx = (side: HandSide) => (side === "left" ? -1 : 1);
const deg = (r: number) => (r * 180) / Math.PI;
const REACH = SLEEVE.upperArmM + SLEEVE.forearmM;
/**
 * The most a sleeve's line as it is drawn may turn in one tick, degrees (ruling B732, 5: 15). Measured before the
 * solve: left 3.3, right 43.9; with the solve: left 8.0, right 31.0; with the right sleeve drawn on the mean line of
 * eight ticks (ruling B866, 1; sleeve.ts, SLEEVE.easeTicks): right 13.7.
 */
const TURN_A_TICK_DEG: Record<HandSide, number> = { left: 9, right: 15 };
/**
 * The two bars read together (ruling B1012, 4): the drawn sleeve turns at most RULED_TURN_DEG in a tick, or at most
 * the hand's own line's turn on that tick plus WITH_THE_HAND_DEG, whichever is the larger. It stands where this test
 * held the 15 (the right arm), on every tick, the ticks on which the line is brought to hold the wrist's bend among
 * them: 17.0 against the hand's 16.8 (seed 9, right, tick 7167) is inside it. The left arm keeps its own 9, flat.
 */
const RULED_TURN_DEG = 15;
const WITH_THE_HAND_DEG = 1;
const turnBar = (side: HandSide, handTurnedDeg: number): number =>
  TURN_A_TICK_DEG[side] >= RULED_TURN_DEG ? Math.max(RULED_TURN_DEG, handTurnedDeg + WITH_THE_HAND_DEG) : TURN_A_TICK_DEG[side];
/**
 * The most the wrist bends as it is drawn, degrees: the drawn sleeve's line off the hand's own (ruling B904, 1: 75).
 * Measured: as solved 70.7; with the right sleeve on its mean line alone 83.3 (seed 9). Where the mean would pass 75
 * the drawn line is brought toward the solved one (sleeve.ts, sleeveBrought): no more than BROUGHT_A_NIGHT such ticks
 * in a night. On such a tick the sleeve's turn may pass the flat 15 with the hand's own turn, and no farther than the
 * bar read with it (turnBar, ruling B1012, 4).
 */
const WRIST_BEND_DEG = 75;
const BROUGHT_A_NIGHT = 20;

interface Arm { elbow: Vec3; drawnElbow: Vec3; line: Vec3; sleeveTopY: number; offDeg: number; fromShoulderM: number; lifted: number }
/** One arm as the game draws it for a wrist, told the same wrist on the ticks `before` (the nearest first), as a frame is (FrameInfo.wristsBefore). */
const armOf = (side: HandSide, wrist: Pose, before: readonly Pose[] = []): Arm => {
  const e = elbowFor(side, wrist);
  const aim = sleeveAimDrawn(side, wrist, before);
  const end = sleeveEnd(wrist, aim);
  const line = norm(sub(end.middle, wrist.p));
  // the sleeve's points: the rim of its end, and the same rim at the wrist (the cuff is narrower)
  let sleeveTopY = -Infinity;
  for (const p of end.rim) sleeveTopY = Math.max(sleeveTopY, p[1], p[1] - line[1] * SLEEVE.endM);
  // and the upper-arm piece as it is drawn, turned at the elbow toward the shoulder (ruling B732, 3): the rim of its end
  for (const p of armEnd(side, wrist, config, 24, SLEEVE.endM, before).rim) sleeveTopY = Math.max(sleeveTopY, p[1]);
  const drawnElbow: Vec3 = [wrist.p[0] + line[0] * SLEEVE.forearmM, wrist.p[1] + line[1] * SLEEVE.forearmM, wrist.p[2] + line[2] * SLEEVE.forearmM];
  const offDeg = deg(Math.acos(Math.max(-1, Math.min(1, dot(line, norm(sub(e.elbow, wrist.p)))))));
  return { elbow: e.elbow, drawnElbow, line, sleeveTopY, offDeg, fromShoulderM: dist(wrist.p, shoulderOf(side)), lifted: e.lifted };
};

describe("the player's arms: the forearm runs to an elbow solved from a shoulder fixed to the seat (B650, 2)", () => {
  it("the shoulder is beside and below the eyes", () => {
    for (const side of SIDES) {
      const S = shoulderOf(side);
      console.log(`[arm] ${side} shoulder (${S.map((x) => x.toFixed(2)).join(", ")}): ${(S[0] * sx(side)).toFixed(2)} m beside the middle, ${(EYE_Y - S[1]).toFixed(2)} m below the eyes; upper arm ${SLEEVE.upperArmM} m, forearm ${SLEEVE.forearmM} m`);
      expect(S[0] * sx(side)).toBeGreaterThanOrEqual(0.15);
      expect(EYE_Y - S[1]).toBeGreaterThanOrEqual(0.1);
    }
  });

  it("at every tick of hand.whole on seeds 1987, 2, 5 and 9, both arms: no point of a sleeve above the eyes, each elbow 0.20 m or more below them on its own side, the sleeve run to the solved elbow", { timeout: 120_000 }, () => {
    const worst = { top: -Infinity, topAt: "", elbow: -Infinity, elbowAt: "", drawn: -Infinity, drawnAt: "", near: Infinity, nearAt: "", off: 0, offAt: "", bone: 0, boneAt: "" };
    const bad: string[] = [];
    const note0 = (what: string) => { if (bad.length < 12) bad.push(what); };
    const count = { top: 0, elbow: 0, drawn: 0, side: 0, off: 0, bone: 0, turn: 0, bend: 0 };
    // the wrist's bend as drawn, and the ticks on which the eased line was brought toward the solved one to hold it
    const bend = { left: { most: 0, at: "" }, right: { most: 0, at: "" } };
    const brought = { nights: [] as number[], turnOver: 0, turnMost: 0, turnAt: "", turnHand: 0 };
    // each night's ticks, both arms, on which the drawn sleeve turned more than the ruled 15, and more than the bar read with the hand's own turn
    const over = { ruled: [] as number[], bar: [] as number[] };
    // the most the sleeve's line turns in one tick (a sixtieth of a second), each arm: the right hand turns the fan
    // over at 18 degrees a tick, the left pinches at 8
    const turn = { left: { most: 0, at: "", hand: 0 }, right: { most: 0, at: "", hand: 0 } };
    for (const seed of SEEDS) {
      const night = startNight({ preset: "hand.whole", seed });
      const w = night.engine.world;
      const before: Partial<Record<HandSide, { line: Vec3; hand: Vec3 }>> = {};
      let broughtTonight = 0, overRuledTonight = 0, overBarTonight = 0;
      for (let t = 1; t <= TICKS; t++) {
        night.engine.step(1);
        for (const side of SIDES) {
          const wr = w.hands[side].wrist;
          const wrist: Pose = { p: [...wr.p] as Vec3, q: [...wr.q] as Quat };
          // the arm as the page draws it: with the wrists of the seven ticks before, kept by the night as it steps
          const earlier = night.wristsBefore().map((row) => row[side]);
          const a = armOf(side, wrist, earlier);
          const at = `seed ${seed} ${side} tick ${t}`;
          // an eased sleeve stands among the solved lines of its eight ticks: no farther off this tick's than the farthest of them
          let offBar = 0.01;
          if (SLEEVE.easedSides.includes(side)) for (const was of earlier) offBar = Math.max(offBar, 0.01 + deg(Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(elbowFor(side, was).elbow, was.p)), norm(sub(a.elbow, wrist.p))))))));
          if (earlier.length < Math.min(t, SLEEVE.easeTicks - 1)) note0(`${at}: the night kept ${earlier.length} ticks' wrists`);
          if (a.sleeveTopY > worst.top) { worst.top = a.sleeveTopY; worst.topAt = at; }
          if (a.elbow[1] > worst.elbow) { worst.elbow = a.elbow[1]; worst.elbowAt = at; }
          if (a.drawnElbow[1] > worst.drawn) { worst.drawn = a.drawnElbow[1]; worst.drawnAt = at; }
          const near = Math.min(a.elbow[0] * sx(side), a.drawnElbow[0] * sx(side));
          if (near < worst.near) { worst.near = near; worst.nearAt = at; }
          if (a.offDeg > worst.off) { worst.off = a.offDeg; worst.offAt = at; }
          const note = (key: keyof typeof count, what: string) => { if (count[key]++ === 0) bad.push(`${at}: ${what}`); };
          const hand = rot(wrist.q, [0, 0, 1]);
          const bent = deg(Math.acos(Math.max(-1, Math.min(1, dot(hand, a.line)))));
          if (bent > bend[side].most) bend[side] = { most: bent, at };
          if (bent > WRIST_BEND_DEG) note("bend", `the wrist bent ${bent.toFixed(4)} degrees as drawn (bar ${WRIST_BEND_DEG})`);
          const held = sleeveBrought(side, wrist, earlier) > 0;
          if (held) broughtTonight++;
          const was = before[side];
          if (was) {
            const turned = deg(Math.acos(Math.max(-1, Math.min(1, dot(a.line, was.line)))));
            const handTurned = deg(Math.acos(Math.max(-1, Math.min(1, dot(hand, was.hand)))));
            const bar = turnBar(side, handTurned);
            if (turned > RULED_TURN_DEG) overRuledTonight++;
            if (turned > bar) overBarTonight++;
            if (held) {
              // a tick on which the line is brought to hold the wrist's bend: counted, and held to the same bar
              if (turned > RULED_TURN_DEG) brought.turnOver++;
              if (turned > brought.turnMost) { brought.turnMost = turned; brought.turnAt = at; brought.turnHand = handTurned; }
            } else if (turned > turn[side].most) turn[side] = { most: turned, at, hand: handTurned };
            if (turned > bar) note("turn", `the sleeve's line turned ${turned.toFixed(1)} degrees in one tick, the hand itself ${handTurned.toFixed(1)} (bar ${bar.toFixed(1)})`);
          }
          before[side] = { line: a.line, hand };
          if (a.sleeveTopY > EYE_Y) note("top", `a sleeve's point at ${a.sleeveTopY.toFixed(3)} m, above the eyes (${EYE_Y})`);
          if (a.elbow[1] > EYE_Y - ELBOW_BELOW_EYES_M) note("elbow", `the solved elbow at ${a.elbow[1].toFixed(3)} m, ${(EYE_Y - a.elbow[1]).toFixed(3)} below the eyes (bar ${ELBOW_BELOW_EYES_M})`);
          if (a.drawnElbow[1] > EYE_Y - ELBOW_BELOW_EYES_M) note("drawn", `a forearm's length up the drawn sleeve at ${a.drawnElbow[1].toFixed(3)} m, ${(EYE_Y - a.drawnElbow[1]).toFixed(3)} below the eyes (bar ${ELBOW_BELOW_EYES_M})`);
          if (!(near > 0)) note("side", `the elbow ${near.toFixed(3)} m from the middle on its own side`);
          if (a.offDeg > offBar) note("off", `the drawn sleeve ${a.offDeg.toFixed(1)} degrees off the line to the solved elbow (bar ${offBar.toFixed(2)})`);
          if (a.fromShoulderM <= REACH - SLEEVE.reachFadeM) {
            const bone = Math.max(Math.abs(dist(a.elbow, shoulderOf(side)) - SLEEVE.upperArmM), Math.abs(dist(a.elbow, wrist.p) - SLEEVE.forearmM));
            if (bone > worst.bone) { worst.bone = bone; worst.boneAt = at; }
            if (bone > 0.001) note("bone", `a bone ${(bone * 1000).toFixed(1)} mm off its length`);
          }
        }
      }
      brought.nights.push(broughtTonight);
      over.ruled.push(overRuledTonight);
      over.bar.push(overBarTonight);
      if (broughtTonight > BROUGHT_A_NIGHT) bad.push(`seed ${seed}: the drawn line was brought toward the solved one on ${broughtTonight} ticks (bar ${BROUGHT_A_NIGHT} a night)`);
    }
    console.log(`[arm] the wrist's bend as drawn, the most: left ${bend.left.most.toFixed(1)} degrees (${bend.left.at}), right ${bend.right.most.toFixed(3)} (${bend.right.at}); bar ${WRIST_BEND_DEG}; ticks over ${count.bend}. Ticks on which the drawn line was brought toward the solved one to hold it, seeds ${SEEDS.join(" / ")}: ${brought.nights.join(" / ")} (bar ${BROUGHT_A_NIGHT} a night); of them the turn passed the flat ${RULED_TURN_DEG} on ${brought.turnOver}, the largest turn among them ${brought.turnMost.toFixed(1)} degrees (${brought.turnAt || "none"}; the hand itself ${brought.turnHand.toFixed(1)})`);
    console.log(`[arm] over ${SEEDS.length} nights of ${TICKS} ticks, both arms: a sleeve's highest point ${worst.top.toFixed(3)} m (${worst.topAt}; eyes ${EYE_Y}); the solved elbow's highest ${worst.elbow.toFixed(3)} m (${worst.elbowAt}); a forearm's length up the drawn sleeve, highest ${worst.drawn.toFixed(3)} m (${worst.drawnAt}; bar ${(EYE_Y - ELBOW_BELOW_EYES_M).toFixed(2)}); an elbow's nearest to the middle ${worst.near.toFixed(3)} m (${worst.nearAt}); the drawn sleeve off the solved elbow at most ${worst.off.toFixed(3)} degrees (${worst.offAt || "nowhere"}); a bone off its length at most ${(worst.bone * 1000).toFixed(2)} mm`);
    console.log(`[arm] ticks over a bar (two arms, ${SEEDS.length * TICKS * 2} arm-ticks): sleeve above the eyes ${count.top}; solved elbow too high ${count.elbow}; drawn elbow too high ${count.drawn}; over the middle ${count.side}; sleeve off the elbow ${count.off}; a bone off its length ${count.bone}`);
    console.log(`[arm] the sleeve's line, the most turn in one tick: left ${turn.left.most.toFixed(1)} degrees (${turn.left.at}; the hand itself ${turn.left.hand.toFixed(1)}; bar ${TURN_A_TICK_DEG.left}), right ${turn.right.most.toFixed(1)} (${turn.right.at}; the hand itself ${turn.right.hand.toFixed(1)}; bar ${RULED_TURN_DEG}, or the hand's own turn and ${WITH_THE_HAND_DEG}); ticks over the bar ${count.turn}`);
    console.log(`[arm] ticks on which a drawn sleeve turned over ${RULED_TURN_DEG} degrees, seeds ${SEEDS.join(" / ")}: ${over.ruled.join(" / ")}; over the bar read with the hand's own turn (B1012, 4): ${over.bar.join(" / ")}`);
    expect(bad, "the first tick over each bar").toEqual([]);
  });

  // TRIAL BRANCH ALONE (the lead's B3318, 3). The bars of this row are moved for the straight far reach, from what to
  // what: the elbow's height was "0.20 m or more below the eyes" for every wrist, and is now that for a wrist whose
  // reach is not a far one (farReach's share s is 0); for s over 0 the bar rises by s times the gap from it up to the
  // height, at the elbow, of the line from the wrist to the player's own shoulder (the point a forearm from the wrist
  // on that line), and on a wholly far reach (s is 1) the elbow stands no more than 5 mm over that line. The own-side
  // bar was "the elbow on its own side of the middle" and gives way by the same share toward the line's own offset
  // from the middle where the line itself crosses it. Why: on a far reach the whole sleeve is laid straight from the
  // hand to the shoulder (elbowFor), and an elbow held 0.20 m under the eyes below a hand at a man's brow stood the
  // forearm upright before his face. No reach of the player's script is a far one.
  it("for a hand anywhere a headset can put it, turned any way: the elbow 0.20 m or more below the eyes on its own side, both bars giving way by the far reach's share toward the line from the wrist to the shoulder and the elbow no more than 5 mm over that line on a wholly far reach; the sleeve run to it, nothing not a number", () => {
    // a plain seeded stream: the same wrists every run
    let state = 20261205;
    const rnd = () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
    const OVER_LINE_M = 0.005;
    let worstY = -Infinity, worstNear = Infinity, worstOff = 0;
    const count = { near: 0, part: 0, whole: 0, heightBar: 0, heightNoPlace: 0, sideBar: 0, sideNoPlace: 0, overHeight: 0, overLine: 0, overSide: 0 };
    const most = { overLineWhole: -Infinity, overLinePart: -Infinity, overBar: -Infinity, overSide: -Infinity };
    const bad: string[] = [];
    for (let i = 0; i < 20000; i++) {
      const side = SIDES[i % 2];
      const p: Vec3 = [-0.8 + rnd() * 1.6, 0.6 + rnd() * 1.0, -0.2 + rnd() * 1.3];
      const u1 = rnd(), u2 = rnd() * 2 * Math.PI, u3 = rnd() * 2 * Math.PI;
      const q: Quat = [Math.sqrt(1 - u1) * Math.sin(u2), Math.sqrt(1 - u1) * Math.cos(u2), Math.sqrt(u1) * Math.sin(u3), Math.sqrt(u1) * Math.cos(u3)];
      const wrist: Pose = { p, q };
      const e = elbowFor(side, wrist);
      expect(e.elbow.every(Number.isFinite), `wrist ${i}: the elbow is a number`).toBe(true);
      const aim = sleeveAim(side, wrist);
      expect(aim.q.every(Number.isFinite), `wrist ${i}: the forearm is a number`).toBe(true);
      const line = rot(q, rot(aim.q, [0, 0, 1]));
      const off = deg(Math.acos(Math.max(-1, Math.min(1, dot(line, norm(sub(e.elbow, p)))))));
      worstY = Math.max(worstY, e.elbow[1]);
      worstNear = Math.min(worstNear, e.elbow[0] * sx(side));
      worstOff = Math.max(worstOff, off);
      // the far reach's share, and the line from the wrist to the player's own shoulder at the elbow (a forearm from the wrist)
      const s = farReach(side, wrist);
      const toShoulder = norm(sub(shoulderFor(side, wrist), p));
      const onLine: Vec3 = [p[0] + toShoulder[0] * SLEEVE.forearmM, p[1] + toShoulder[1] * SLEEVE.forearmM, p[2] + toShoulder[2] * SLEEVE.forearmM];
      if (s <= 0) count.near++;
      else if (s < 1) count.part++;
      else count.whole++;
      const where = `wrist ${i} (${side}, ${p.map((x) => x.toFixed(2)).join(", ")}; far ${s.toFixed(3)})`;
      // THE HEIGHT. The bar: 0.20 m under the eyes, risen by s times the gap up to the line's own height at the elbow.
      const base = EYE_Y - ELBOW_BELOW_EYES_M;
      const bar = base + s * Math.max(0, onLine[1] - base);
      // a hand held more than a forearm above the bar has no place for an elbow under it: straight down is the most
      if (p[1] - bar <= SLEEVE.forearmM) {
        count.heightBar++;
        most.overBar = Math.max(most.overBar, e.elbow[1] - bar);
        if (e.elbow[1] > bar + 1e-9) { count.overHeight++; if (bad.length < 12) bad.push(`${where}: the elbow ${(e.elbow[1] - bar).toFixed(4)} m over its bar ${bar.toFixed(4)}`); }
      } else count.heightNoPlace++;
      if (s > 0) {
        const over = e.elbow[1] - onLine[1];
        if (s >= 1) {
          most.overLineWhole = Math.max(most.overLineWhole, over);
          if (over > OVER_LINE_M + 1e-9) { count.overLine++; if (bad.length < 12) bad.push(`${where}: on a wholly far reach the elbow ${over.toFixed(4)} m over the line`); }
        } else most.overLinePart = Math.max(most.overLinePart, over);
      }
      // THE SIDE. Where a forearm reaches inside both of the solve's own bars at once (it keeps 5 mm more under the
      // eyes than the ruling's 0.20 m), the elbow is on its own side too; where not, the height is kept. By the far
      // reach's share the bar gives way toward the line's own offset from the middle, where the line crosses it.
      const out = Math.max(0, SLEEVE.elbowOwnSideM - p[0] * sx(side));
      if (Math.hypot(Math.max(0, p[1] - (EYE_Y - SLEEVE.elbowBelowEyesM)), out) <= SLEEVE.forearmM - 1e-9) {
        count.sideBar++;
        const sideBar = s * Math.min(0, onLine[0] * sx(side));
        most.overSide = Math.max(most.overSide, sideBar - e.elbow[0] * sx(side));
        if (s <= 0 ? !(e.elbow[0] * sx(side) > 0) : e.elbow[0] * sx(side) < sideBar - 1e-9) { count.overSide++; if (bad.length < 12) bad.push(`${where}: the elbow ${(e.elbow[0] * sx(side)).toFixed(4)} m to its own side, bar ${sideBar.toFixed(4)}`); }
      } else count.sideNoPlace++;
      expect(Math.abs(dist(e.elbow, p) - SLEEVE.forearmM), `${where}: the forearm's length`).toBeLessThanOrEqual(1e-6);
      expect(off, `wrist ${i}: the sleeve from the line to the elbow, degrees`).toBeLessThanOrEqual(0.01);
    }
    console.log(`[arm] 20,000 wrists in a box 1.6 by 1.0 by 1.3 m, turned any way: the elbow's highest ${worstY.toFixed(3)} m, its nearest to the middle ${worstNear.toFixed(3)} m, the sleeve off it at most ${worstOff.toFixed(4)} degrees`);
    console.log(`[arm] the far reach's share: 0 on ${count.near} wrists, between on ${count.part}, 1 on ${count.whole}. The height's bar read on ${count.heightBar} (no place for an elbow under it on ${count.heightNoPlace}): over it ${count.overHeight}, the most ${(most.overBar * 1000).toFixed(1)} mm (under it when negative). The line: on a wholly far reach the elbow at most ${(most.overLineWhole * 1000).toFixed(2)} mm over it (bar ${OVER_LINE_M * 1000}; over ${count.overLine}); on a part-far reach at most ${(most.overLinePart * 1000).toFixed(1)} mm over it (printed). The side's bar read on ${count.sideBar} (no place on ${count.sideNoPlace}): past it ${count.overSide}, the most ${(most.overSide * 1000).toFixed(1)} mm (inside it when negative)`);
    expect({ overHeight: count.overHeight, overLine: count.overLine, overSide: count.overSide, first: bad }, "wrists over a bar").toEqual({ overHeight: 0, overLine: 0, overSide: 0, first: [] });
  });
});
