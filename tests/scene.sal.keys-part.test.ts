// THE KEYS' PART (the lead's B5479 (5) and B5500 (2), Dec 9, 2026; a SCRATCH row for a scratch build).
//
// On a night the player loses with his keys staked, the dealer takes them: the puppet's action "take the keys"
// (1.2 s, 72 ticks; the mark "grab" at 0.4 and "release" at 0.8). The table lays the staked keys 70 mm nearer
// the dealer than the pot's middle (the lead's B5503; src/scenes/table/keysend.ts, the first table's builder's)
// and begins their way to the dealer's money as HIS move (kind "keys") two ticks before the grab mark. Built Sal
// had no part for it (PLAYED.md: NONE): his scene's giver answered nothing, so the keys went alone.
//
// The lead's bar, in his words: "no tick shows the keys moving with no hand at them." Read here on the night
// itself (night.first, seed 3, the made-up player), film and rough, with the built man's own giver registered
// as the game registers it and the built man drawn on every tick from keys_lost to 24 ticks after the action:
//   (a) the table has steps of his hand for the move: not null, not a move that goes alone; the touch within 4
//       ticks of the grab mark and not before the move's first tick; the let go within 4 ticks of the release mark;
//   (b) as drawn by the table (drawnOnMove) the keys stand till the touch and ride on every tick from the touch
//       to the let go;
//   (c) on every tick the drawn keys moved, his drawn right hold is no further from them than STEPS.touchMostM
//       (30 mm); and at the touch it is no further than that from where they lie;
//   (d) his drawn right hold steps no more than STEPS.stepMostM (60 mm) in a tick, the way in and the way home too.
//   (e) THE WRIST (the lead's B5544 (3): "50.3 degrees is printed with no bar. Write the bar you would hold it to,
//       from your own guard's number, into the row"; written before the second night is read): on every tick of
//       the part (the action's first tick to 12 ticks after its last) the bone `hand_R` stands inside the limits
//       his scene's own wrist guard clamps to (src/scenes/sal/built/wrist.ts, WRIST_LIMITS, read as the guard
//       reads them: the bone's own turn in the order YXZ): bent or stretched no more than flexMaxDeg (45), toward
//       the thumb no more than radialMaxDeg (15), toward the little finger no more than ulnarMaxDeg (32.5), each
//       with 0.01 deg of room for the sum.
// THE NIGHTS (B5544 (2): "ONE more night ... the same row on a second night where Sal takes the keys, found by
// the happenings alone, the seed named before the read"): NIGHTS below. The hold's height (keys.ts,
// KEYS_HOLD_OVER_M) was set after seed 3's read and is not changed for the second night.
// THE ONE WRIST MEND (the lead's B5551 (1): "the guard holds after keysHandOver has levelled the hand"; this line is
// pushed BEFORE the mend's commit). WHAT THE MEND MAY NOT MOVE, on nights 3 and 7, film and rough: (a), (b), (c), (d)
// stay MET by the expects below as they stand (no limit of this file is changed by the mend or with it); the hold's
// largest step stays at or under STEPS.stepMostM, 60 mm (on 6d94b5d7: 31.6 mm on seed 3, 19.9 mm on seed 7); the hold
// at the touch stays at or under STEPS.touchMostM, 30 mm from where the keys lie (on 6d94b5d7: 28.4 mm on seed 3,
// 8.0 mm on seed 7). (e) stands as the red test (5813c33d) and is not loosened. A rise of either number is said
// as a rise beside the result, also where it stays under its bar.
// THE MONEY (the lead's B5664 (1), Dec 9, 2026, 10:25 PM MT: "The little finger inside his money ...: a fault, yours to
// mend, as a trial on the keys trial's branch ... bars in a words-only commit, your numbers: no bone of the hand under
// the top of his pile at any age of the part, and by the drawn skin no point of the hand inside the pile's faces on
// film and rough; the rows green before stay green; the test seen red on the base before the build"). THESE WORDS ARE
// PUSHED BEFORE THE ROW AND BEFORE THE BUILD. The bars, on nights 3 and 7, film and rough, on every tick of the part
// (the action's first tick to 12 ticks after its last, ages 0 to 84):
//   (f) THE BONES: his money is every thing of kind "stack" or "roll" the world holds as Sal's on the table. For each
//       of the 16 bones of his right hand (hand_R and the three of each finger and of the thumb): of the pieces whose
//       box, seen from above, holds the bone's place, the highest top; the bone stands at or over it. The count of
//       bone-ticks under such a top is 0.
//   (g) THE DRAWN SKIN: the hand's points are the points of his skinned meshes that hang by more than half their
//       weight on those 16 bones, placed as drawn (morphs and bones). A point is inside a piece when it stands more
//       than 0.1 mm (room for the sum) inside all six faces of that piece's box. The count of point-ticks inside is 0.
// THE BASE, MEASURED on 5eede4bd before these words (scratch read, the same sums): (f) 31 bone-ticks on seed 7 (ages 51
// to 65, the least 49.1 mm under, little_3_R at age 58) and 35 on seed 3 (ages 50 to 65, the least 55.1 mm under),
// film and rough the same; (g) with no room: film 1,756 point-ticks on seed 7 and 1,890 on seed 3, rough 600 and 640
// (ages 46 to 66; and one point 0.4 mm inside at age 5 on seed 7, film and rough, which (g) counts too).
// WHAT THE MEND MAY NOT MOVE: (a) to (e) stay MET by the expects below as they stand; no limit of this file is changed
// by the mend or with it; the hold's height (KEYS_HOLD_OVER_M) is not changed (B5544). A rise of the hold's largest
// step or of the hold's distance at the touch is said as a rise beside the result, also where it stays under its bar.
// THE ELBOW (the lead's B5688 (1), Dec 9, 2026, 11:05 PM MT: "no standing row reads the elbow joint's move a tick or the
// elbow against the felt. Write both as bars in words, pushed first, then one red row each on the tree at 8970c069 ...
// No mend, no new pose."). THESE WORDS ARE PUSHED BEFORE THE ROWS. On nights 3 and 7, film and rough, the joint his
// right forearm turns about (the bone `forearm_R`), placed in the room as drawn:
//   (h) THE ELBOW'S STEP: on every tick of the part after its first (ages 1 to 84) the joint stands no further from
//       where it stood the tick before than 60 mm (the wrist rows' own most in a drawn step: WRIST_MOST_MM 60 in
//       tests/scene.sal.idle-start, plainchange, walkhome, walkhome-cutters and befores-knocks; the hold's own
//       STEPS.stepMostM is the same 60 mm; no other number is shown for the elbow).
//   (i) THE ELBOW AND THE FELT: on every tick of the part (ages 0 to 84) the joint is not under the felt's top
//       (TABLE.feltY) while it stands inside the table's outer edge seen from above (nearer the table's middle than
//       TABLE.radius). The count of such ticks is 0. The joint is the bone's place, not the sleeve: cloth or flesh
//       about the joint is not read by this bar.
// THE BASE, MEASURED before these words (scratch reads, seed 7): (h) 210.3 mm at age 3 on 6d94b5d7 and 210.0 mm at
// age 3 on 5eede4bd, film and rough the same; on 5eede4bd also 76.8 mm at age 9, 96.9 mm at age 47 and 115.7 mm at
// age 82. (i) 4 ticks on 5eede4bd, rough, the lowest 61.8 mm under. Seed 3, and (i) on film, were NOT read before
// these words. No mend and no new pose come with these rows; no limit of this file is changed.
// THE MONEY ROWS' TWO MENDS AS ROWS (the lead's B6042 (6), Dec 10, 2026, 10:23 PM MT: "Two rows of yours do not read
// what they should; both are yours to mend as rows, words first, each seen red before anything else moves. The money
// rows' window ends at age 40: widen it to the action's end. And your row reads no other man's money: write one that
// reads every pile on the table, whoever's"). THESE WORDS ARE PUSHED BEFORE THE ROWS. No build answers them; no bar of
// this file is moved; rows (a) to (e), (h) and (i) and the line NIGHTS are not changed.
//   THE WINDOW OF (f) AND (g): the rows read to 12 ticks after the tick the WORLD names as the action's last
//       (actionUntil). On night 11 the world names the action 28 ticks long (39824 to 39852, cause UNKNOWN) and his
//       hand goes on under "idle", so the rows read 41 ticks (ages 0 to 40) and never saw the carry. Mended: the part
//       is the action's own WRITTEN length, read from the puppet's list (actionOf("take the keys").seconds, 1.2 s, 72
//       ticks at the clock's tickHz), from the first tick the world names the action, and 12 ticks after: ages 0 to 84
//       on every night, whatever the world names as its last tick. On nights where the world names all 72 ticks the
//       rows read the same ticks as before.
//   (j) EVERY PILE ON THE TABLE: every thing of kind "stack" or "roll" the world holds on the table (where "table"),
//       whoever owns it. By the drawn skin as (g) reads it (the same points of the hand, the same room of 0.1 mm for
//       the sum): on every tick of that window, ages 0 to 84, the count of point-ticks inside a piece is 0. Printed
//       beside it, no bar: the count by owner and by piece, and the ages.
//   THE NIGHTS OF (f), (g) AND (j): MONEY_NIGHTS, [3, 7, 11, 12], the four seeds of 1 to 12 that show keys_lost (the
//       default I take and name to the lead: the two faults were found on 11 and 12, and a row that does not read
//       those nights cannot be seen red on them). NIGHTS stays [3, 7] for every other row.
// WHAT WAS MEASURED BEFORE THESE WORDS (scratch reads on the join, a484f8f5 with the first table's keysend.ts of
// 7ed25e2f laid over in the working tree; prints at 299f41aa, kit/notes/sal2/prints/b6041/): night 11, rough: 16
// point-ticks inside roll.Sal.0 at ages 64 to 67, the deepest 7.6 mm, where (g) as it stood read "no age"; night 12,
// rough: 8 point-ticks inside roll.Sal.0 (age 64 to 67), 62 inside stack.Vince.7 and 12 inside stack.You.19 (both
// Vince's, ages 24 to 35, the deepest 2.9 mm). Film on those nights, and (j) on nights 3 and 7, were NOT read before
// these words. Both rows stay RED BY NAME; no test's limit is lengthened; none is marked expected to fail.
// Printed, no bar: the lowest right-hand bone over the felt; how far the hold is from where it rested, at the end.
import * as THREE from "three";
import { afterEach, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config, clockNumbers } from "../src/core/config";
import type { Thing, Vec3, World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { WRIST_LIMITS } from "../src/scenes/sal/built/wrist";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { actionOf } from "../src/scenes/sal/puppet/actions";
import { marksOf } from "../src/scenes/sal/puppet/api";
import { STEPS, forgetNoSteps } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const ACTION = "take the keys";
/** The nights read (night.first by seed): 3, the first table's own; 7, the second by B5544 (2): the lowest seed other than 3 that shows keys_lost (seeds 1 to 12 read by the happenings alone; 11 and 12 show it too), named to the lead at 6:29 PM MT before any read of this row on it. */
const NIGHTS: readonly number[] = [3, 7];
/** B6042 (6): the nights the money rows (f), (g) and (j) read: every seed of 1 to 12 that shows keys_lost. */
const MONEY_NIGHTS: readonly number[] = [3, 7, 11, 12];
/** B6042 (6): the action's own written length in ticks (the puppet's list), whatever the world names as its last tick on a night. */
const partTicks = (): number => Math.round(actionOf(ACTION).seconds([]) * clockNumbers(config).tickHz);
const WRIST_ROOM_DEG = 0.01;
const EPS_M = 0.000001;
/** (g): how far inside all six faces of a piece a drawn point must stand to be counted inside it (room for the sum). */
const SKIN_ROOM_M = 0.0001;
/** (h): the most the joint of his right elbow may step in a tick of the part, metres (the wrist rows' 60 mm; B5688 (1)). */
const ELBOW_STEP_MOST_M = 0.06;
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((x) => (x * 1000).toFixed(1)).join(", ")})`;
const shown = (world: World, kind: string) => (world.game.happenings as unknown as { kind: string }[]).some((h) => h.kind === kind);

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

describe("B5479 (5), B5500 (2): the keys' part, the dealer's right hand at the keys he takes", () => {
  for (const seed of NIGHTS) for (const tier of ["film", "rough"] as const) {
    it.skipIf(!builtOnDisk(tier))(`${tier}: night.first, seed ${seed}: no tick shows the keys moving with no hand at them`, async () => {
      await readTheList();
      const tickHz = clockNumbers(config).tickHz;
      const man = await joinFromDisk(tier);
      seatSal(man, config);
      takeAway.push(registerSalHandSteps(man, config));
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const keysOf = (): Thing => (world.things.list as Thing[]).find((t) => t && t.kind === "keys")!;
      let lost = -1;
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        night.engine.step(1);
        if (shown(world, "keys_lost")) { lost = world.tick; break; }
      }
      expect(lost, "keys_lost was shown").toBeGreaterThan(0);
      const lay: Vec3 = [keysOf().p[0], keysOf().p[1], keysOf().p[2]];
      const cup = man.root.getObjectByName("middle_1_R")!;
      const foreR = man.root.getObjectByName("forearm_R")!;
      const handR = man.root.getObjectByName("hand_R")!;
      const e3 = new THREE.Vector3(), w3 = new THREE.Vector3(), c3 = new THREE.Vector3();
      let wristMost = 0, wristAt = -1;
      const wristE = new THREE.Euler(0, 0, 0, "YXZ");
      let flexMost = 0, flexAt = -1, radialMost = 0, radialAt = -1, ulnarMost = 0, ulnarAt = -1, wristOver = 0;
      let wristRest = "";
      let flatGap = 0, flatGapAt = -1, cupGap = 0, cupGapAt = -1, overAtTouch = NaN;
      const handBones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
      const hold = new THREE.Vector3();
      const v = new THREE.Vector3();
      let since = -1, until = -1, grab = -1, release = -1, first = -1, touch = -1, letGo = -1, alone = false, asked = false;
      let wasDrawn: Vec3 = lay, wasHold: Vec3 | null = null, restHold: Vec3 | null = null;
      let moved = 0, movedFar = 0, moveGap = 0, moveGapAt = -1, touchGap = NaN, letGoGap = NaN, stepMost = 0, stepAt = -1, rides = 0, low = Infinity, lowAt = -1, lowName = "", endGap = NaN, landed = -1;
      const early: string[] = [];
      const notRiding: string[] = [];
      const noHand: string[] = [];
      let to: Vec3 = [NaN, NaN, NaN];
      for (let i = 0; i < 2000 && !world.game.over; i++) {
        const tick = world.tick;
        const k = keysOf();
        const sal = world.men.Sal!;
        if (since < 0 && sal.action === ACTION) {
          since = sal.actionSince;
          until = sal.actionUntil;
          const marks = marksOf(sal, "Sal");
          grab = marks.find((m) => m.mark === "grab")?.tick ?? -1;
          release = marks.find((m) => m.mark === "release")?.tick ?? -1;
        }
        if (first < 0 && k.data.mvSeat === "Sal" && k.data.mvKind === "keys") first = Number(k.data.mvFirst);
        if (first >= 0 && !asked && typeof k.data.mvSince === "number") {
          asked = true;
          const on = stepsOnMove(world.things.list as Thing[], k);
          if (on) {
            alone = on.alone === true;
            touch = on.steps.touch;
            letGo = on.steps.letGo;
            to = on.move.to;
          }
        }
        const d = drawnOnMove(world, k, tick);
        const drawn: Vec3 = d ? [d.p[0], d.p[1], d.p[2]] : [k.p[0], k.p[1], k.p[2]];
        man.drawAt(world, tick);
        man.root.updateMatrixWorld(true);
        man.body.holds.R.getWorldPosition(hold);
        const h: Vec3 = [hold.x, hold.y, hold.z];
        if (!restHold) restHold = h;
        if (wasHold) {
          const s = far(h, wasHold);
          if (s > stepMost) { stepMost = s; stepAt = tick; }
        }
        const gap = far(h, drawn);
        if (far(drawn, wasDrawn) > EPS_M) {
          moved++;
          if (gap > moveGap) { moveGap = gap; moveGapAt = tick; }
          const flat = Math.hypot(h[0] - drawn[0], h[2] - drawn[2]);
          if (flat > flatGap) { flatGap = flat; flatGapAt = tick; }
          cup.getWorldPosition(v);
          const cg = far([v.x, v.y, v.z], drawn);
          if (cg > cupGap) { cupGap = cg; cupGapAt = tick; }
          if (gap > STEPS.touchMostM + EPS_M) {
            movedFar++;
            if (noHand.length < 6) noHand.push(`tick ${tick}: the keys at ${mm(drawn)}, his hold ${(gap * 1000).toFixed(1)} mm from them`);
          }
        }
        if (touch >= 0 && touch < Number.MAX_SAFE_INTEGER) {
          if (tick < touch && far(drawn, lay) > EPS_M) early.push(`tick ${tick}: ${(far(drawn, lay) * 1000).toFixed(2)} mm off their place, ${touch - tick} ticks before the touch`);
          if (tick === touch) { touchGap = far(h, lay); overAtTouch = h[1] - lay[1]; }
          if (tick === letGo) letGoGap = far(h, to);
          if (tick >= touch && tick <= letGo) {
            if (d?.part === "rides") rides++;
            else notRiding.push(`tick ${tick}: ${d ? d.part : "drawn as the world has it"}`);
          }
          if (landed < 0 && tick > letGo && far(drawn, to) <= EPS_M) landed = tick;
        }
        if (since < 0) {
          wristE.setFromQuaternion(handR.quaternion, "YXZ");
          wristRest = `bent or stretched ${((Math.abs(wristE.x) * 180) / Math.PI).toFixed(1)} deg, toward the thumb ${((Math.max(0, -wristE.z) * 180) / Math.PI).toFixed(1)}, toward the little finger ${((Math.max(0, wristE.z) * 180) / Math.PI).toFixed(1)}`;
        }
        if (since >= 0 && tick <= until + 12) {
          foreR.getWorldPosition(e3); handR.getWorldPosition(w3); cup.getWorldPosition(c3);
          const bend = (w3.clone().sub(e3).angleTo(c3.clone().sub(w3)) * 180) / Math.PI;
          if (bend > wristMost) { wristMost = bend; wristAt = tick; }
          wristE.setFromQuaternion(handR.quaternion, "YXZ");
          const flex = (Math.abs(wristE.x) * 180) / Math.PI, radial = (Math.max(0, -wristE.z) * 180) / Math.PI, ulnar = (Math.max(0, wristE.z) * 180) / Math.PI;
          if (flex > flexMost) { flexMost = flex; flexAt = tick; }
          if (radial > radialMost) { radialMost = radial; radialAt = tick; }
          if (ulnar > ulnarMost) { ulnarMost = ulnar; ulnarAt = tick; }
          if (flex > WRIST_LIMITS.flexMaxDeg + WRIST_ROOM_DEG || radial > WRIST_LIMITS.radialMaxDeg + WRIST_ROOM_DEG || ulnar > WRIST_LIMITS.ulnarMaxDeg + WRIST_ROOM_DEG) wristOver++;
        }
        for (const o of handBones) {
          const y = o.getWorldPosition(v).y;
          if (y < low) { low = y; lowAt = tick; lowName = o.name; }
        }
        wasDrawn = drawn;
        wasHold = h;
        if (since >= 0 && tick >= until + 24) { endGap = far(h, restHold); break; }
        night.engine.step(1);
      }
      const end = keysOf();
      console.log(
        `KEYS' PART ${tier}, seed ${seed}: keys_lost shown ${lost}, the keys lying at ${mm(lay)}; "take the keys" ${since} to ${until}, the grab mark ${grab}, the release mark ${release}; the move's first tick ${first}; ` +
          `the giver's touch ${touch < 0 ? "none" : touch}, let go ${letGo < 0 ? "none" : letGo}${alone ? " (a move that goes ALONE)" : ""}, to ${mm(to)}; ` +
          `ticks the drawn keys moved ${moved}, of them with his hold over ${(STEPS.touchMostM * 1000).toFixed(0)} mm from them ${movedFar}, the furthest ${(moveGap * 1000).toFixed(1)} mm at tick ${moveGapAt}; ` +
          `at the touch his hold ${(touchGap * 1000).toFixed(1)} mm from where they lie, at the let go ${(letGoGap * 1000).toFixed(1)} mm from their place; riding ${rides} of ${touch >= 0 ? letGo - touch + 1 : 0} ticks; drawn landed at tick ${landed}; ` +
          `PRINTED, no bar: seen from above his hold is at the most ${(flatGap * 1000).toFixed(1)} mm from the moving keys (tick ${flatGapAt}), ${(overAtTouch * 1000).toFixed(1)} mm over them at the touch; the serve rig's finger-cup (middle_1_R) at the most ${(cupGap * 1000).toFixed(1)} mm from them (tick ${cupGapAt}); ` +
          `the hand's length stands at the most ${wristMost.toFixed(1)} deg off the forearm's (tick ${wristAt}); ` +
          `(e) the wrist as his guard reads it: bent or stretched at the most ${flexMost.toFixed(1)} deg (tick ${flexAt}; the guard's ${WRIST_LIMITS.flexMaxDeg}), toward the thumb ${radialMost.toFixed(1)} deg (tick ${radialAt}; ${WRIST_LIMITS.radialMaxDeg}), toward the little finger ${ulnarMost.toFixed(1)} deg (tick ${ulnarAt}; ${WRIST_LIMITS.ulnarMaxDeg}), ticks outside any of the three ${wristOver}; PRINTED, no bar: on the last tick before the action, by the same read, ${wristRest}; ` +
          `his hold's largest step ${(stepMost * 1000).toFixed(1)} mm at tick ${stepAt}; the lowest right-hand bone ${lowName} ${((low - TABLE.feltY) * 1000).toFixed(1)} mm over the felt at tick ${lowAt}; ` +
          `at tick ${world.tick} his hold ${(endGap * 1000).toFixed(1)} mm from where it was at keys_lost; the keys then at ${mm(end.p)}, owner ${String(end.owner)}`,
      );
      expect(since, 'the dealer did "take the keys"').toBeGreaterThan(0);
      expect(first, "the table began the keys' way as his move").toBeGreaterThan(0);
      expect(touch, "(a) the table has steps of his hand for the move").toBeGreaterThanOrEqual(first);
      expect(alone, "(a) and not a move that goes alone").toBe(false);
      expect(Math.abs(touch - grab), "(a) the touch within 4 ticks of the grab mark").toBeLessThanOrEqual(4);
      expect(Math.abs(letGo - release), "(a) the let go within 4 ticks of the release mark").toBeLessThanOrEqual(4);
      expect(early, "(b) as drawn the keys stand till the touch").toEqual([]);
      expect(notRiding, "(b) and ride on every tick from the touch to the let go").toEqual([]);
      expect(rides, "(b) riding ticks").toBe(letGo - touch + 1);
      expect(moved, "the drawn keys moved").toBeGreaterThan(0);
      expect(noHand, "(c) no tick shows the keys moving with no hand at them").toEqual([]);
      expect(movedFar, "(c) the count of such ticks").toBe(0);
      expect(touchGap, "(c) at the touch his hold is at the keys").toBeLessThanOrEqual(STEPS.touchMostM + EPS_M);
      expect(stepMost, "(d) his hold's largest step in a tick").toBeLessThanOrEqual(STEPS.stepMostM + EPS_M);
      expect(flexMost, "(e) the wrist bent or stretched no more than the guard's most").toBeLessThanOrEqual(WRIST_LIMITS.flexMaxDeg + WRIST_ROOM_DEG);
      expect(radialMost, "(e) the wrist toward the thumb no more than the guard's most").toBeLessThanOrEqual(WRIST_LIMITS.radialMaxDeg + WRIST_ROOM_DEG);
      expect(ulnarMost, "(e) the wrist toward the little finger no more than the guard's most").toBeLessThanOrEqual(WRIST_LIMITS.ulnarMaxDeg + WRIST_ROOM_DEG);
    }, 300_000);
  }
});

describe("B5664 (1): the keys' part, the dealer's right hand against his money", () => {
  for (const seed of MONEY_NIGHTS) for (const tier of ["film", "rough"] as const) {
    it.skipIf(!builtOnDisk(tier))(`${tier}: night.first, seed ${seed}: (f) no bone of his right hand under the top of his money, (g) no point of the drawn hand inside a piece of it`, async () => {
      await readTheList();
      const man = await joinFromDisk(tier);
      seatSal(man, config);
      takeAway.push(registerSalHandSteps(man, config));
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      let lost = -1;
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        night.engine.step(1);
        if (shown(world, "keys_lost")) { lost = world.tick; break; }
      }
      expect(lost, "keys_lost was shown").toBeGreaterThan(0);
      const bones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
      expect(bones.length, "the 16 bones of his right hand").toBe(16);
      const names = new Set(bones.map((b) => b.name));
      const skins: { mesh: THREE.SkinnedMesh; points: number[] }[] = [];
      man.root.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isSkinnedMesh) return;
        const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
        if (!si || !sw) return;
        const points: number[] = [];
        for (let i = 0; i < si.count; i++) {
          let w = 0;
          for (let k = 0; k < 4; k++) { const b = m.skeleton.bones[si.getComponent(i, k)]; if (b && names.has(b.name)) w += sw.getComponent(i, k); }
          if (w > 0.5) points.push(i);
        }
        if (points.length) skins.push({ mesh: m, points });
      });
      const pointsAll = skins.reduce((n, s) => n + s.points.length, 0);
      expect(pointsAll, "the hand has drawn points").toBeGreaterThan(100);
      const v = new THREE.Vector3(), loc = new THREE.Vector3();
      const part = partTicks();
      let since = -1, until = -1, ticks = 0, pieces = 0;
      let boneUnder = 0, boneLeast = Infinity, boneLeastAt = "", skinIn = 0, skinDeep = 0, skinDeepAt = "";
      const boneAges: number[] = [], skinAges: number[] = [];
      for (let i = 0; i < 2000 && !world.game.over; i++) {
        const sal = world.men.Sal!;
        if (since < 0 && sal.action === ACTION) { since = sal.actionSince; until = sal.actionUntil; }
        man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        if (since >= 0 && world.tick <= since + part + 12) {
          const age = world.tick - since;
          ticks++;
          const boxes = (world.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.owner === "Sal" && t.where === "table").map((t) => ({ id: t.id, size: kindOf(t.kind).size, p: new THREE.Vector3(t.p[0], t.p[1], t.p[2]), qi: new THREE.Quaternion(t.q[0], t.q[1], t.q[2], t.q[3]).invert() }));
          pieces = Math.max(pieces, boxes.length);
          let under = 0;
          for (const b of bones) {
            b.getWorldPosition(v);
            let top = -Infinity;
            for (const box of boxes) { loc.copy(v).sub(box.p).applyQuaternion(box.qi); if (Math.abs(loc.x) <= box.size[0] / 2 && Math.abs(loc.z) <= box.size[2] / 2) top = Math.max(top, box.p.y + box.size[1] / 2); }
            if (top === -Infinity) continue;
            const h = v.y - top;
            if (h < boneLeast) { boneLeast = h; boneLeastAt = `${b.name} at age ${age}`; }
            if (h < 0) under++;
          }
          if (under) { boneUnder += under; boneAges.push(age); }
          let inside = 0;
          for (const s of skins) for (const ix of s.points) {
            s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld);
            for (const box of boxes) {
              loc.copy(v).sub(box.p).applyQuaternion(box.qi);
              const d = Math.min(box.size[0] / 2 - Math.abs(loc.x), box.size[1] / 2 - Math.abs(loc.y), box.size[2] / 2 - Math.abs(loc.z));
              if (d > SKIN_ROOM_M) { inside++; if (d > skinDeep) { skinDeep = d; skinDeepAt = `${box.id} at age ${age}`; } break; }
            }
          }
          if (inside) { skinIn += inside; skinAges.push(age); }
        }
        if (since >= 0 && world.tick >= since + part + 12) break;
        night.engine.step(1);
      }
      const span = (a: number[]) => (a.length ? `ages ${a[0]} to ${a[a.length - 1]} (${a.length} ticks)` : "no age");
      console.log(
        `KEYS' PART AGAINST HIS MONEY ${tier}, seed ${seed}: keys_lost ${lost}, "take the keys" ${since} to ${until} as the world names it, its written length ${part} ticks, ${ticks} ticks read (ages 0 to ${part + 12}); his money on the table at the most ${pieces} pieces; ` +
          `(f) bone-ticks under the top of his money ${boneUnder}, ${span(boneAges)}; the least height of a bone over the top of the money at its place ${boneLeast === Infinity ? "none over his money" : `${(boneLeast * 1000).toFixed(1)} mm (${boneLeastAt})`}; ` +
          `(g) the hand's drawn points ${pointsAll} (${skins.map((s) => `${s.mesh.name} ${s.points.length}`).join(", ")}); point-ticks inside a piece ${skinIn}, ${span(skinAges)}, the deepest ${(skinDeep * 1000).toFixed(1)} mm (${skinDeepAt || "none"})`,
      );
      expect(since, 'the dealer did "take the keys"').toBeGreaterThan(0);
      expect(ticks, "every tick of the part was read, to 12 ticks after the action's written end").toBe(part + 12 + 1);
      expect(pieces, "his money is on the table").toBeGreaterThan(0);
      expect(boneUnder, "(f) no bone of his right hand under the top of his money").toBe(0);
      expect(skinIn, "(g) no point of the drawn hand inside a piece of his money").toBe(0);
    }, 300_000);
  }
});

describe("B6042 (6): the keys' part, the dealer's right hand against every pile on the table", () => {
  for (const seed of MONEY_NIGHTS) for (const tier of ["film", "rough"] as const) {
    it.skipIf(!builtOnDisk(tier))(`${tier}: night.first, seed ${seed}: (j) no point of the drawn hand inside a piece of any pile on the table, whoever's`, async () => {
      await readTheList();
      const man = await joinFromDisk(tier);
      seatSal(man, config);
      takeAway.push(registerSalHandSteps(man, config));
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      let lost = -1;
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        night.engine.step(1);
        if (shown(world, "keys_lost")) { lost = world.tick; break; }
      }
      expect(lost, "keys_lost was shown").toBeGreaterThan(0);
      const bones = man.bones.filter((o) => /_R$/.test(o.name) && /hand|thumb|index|middle|ring|little/.test(o.name));
      expect(bones.length, "the 16 bones of his right hand").toBe(16);
      const names = new Set(bones.map((b) => b.name));
      const skins: { mesh: THREE.SkinnedMesh; points: number[] }[] = [];
      man.root.traverse((o) => {
        const m = o as THREE.SkinnedMesh;
        if (!m.isSkinnedMesh) return;
        const si = m.geometry.getAttribute("skinIndex"), sw = m.geometry.getAttribute("skinWeight");
        if (!si || !sw) return;
        const points: number[] = [];
        for (let i = 0; i < si.count; i++) {
          let w = 0;
          for (let k = 0; k < 4; k++) { const b = m.skeleton.bones[si.getComponent(i, k)]; if (b && names.has(b.name)) w += sw.getComponent(i, k); }
          if (w > 0.5) points.push(i);
        }
        if (points.length) skins.push({ mesh: m, points });
      });
      const pointsAll = skins.reduce((n, s) => n + s.points.length, 0);
      expect(pointsAll, "the hand has drawn points").toBeGreaterThan(100);
      const part = partTicks();
      const v = new THREE.Vector3(), loc = new THREE.Vector3();
      let since = -1, until = -1, ticks = 0, pieces = 0, skinIn = 0, skinDeep = 0, skinDeepAt = "";
      const skinAges: number[] = [];
      const byPiece = new Map<string, { owner: string; n: number; first: number; last: number }>();
      const byOwner = new Map<string, number>();
      for (let i = 0; i < 2000 && !world.game.over; i++) {
        const sal = world.men.Sal!;
        if (since < 0 && sal.action === ACTION) { since = sal.actionSince; until = sal.actionUntil; }
        man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        if (since >= 0 && world.tick <= since + part + 12) {
          const age = world.tick - since;
          ticks++;
          const boxes = (world.things.list as Thing[]).filter((t) => t && (t.kind === "stack" || t.kind === "roll") && t.where === "table").map((t) => ({ id: t.id, owner: String(t.owner), size: kindOf(t.kind).size, p: new THREE.Vector3(t.p[0], t.p[1], t.p[2]), qi: new THREE.Quaternion(t.q[0], t.q[1], t.q[2], t.q[3]).invert() }));
          pieces = Math.max(pieces, boxes.length);
          let inside = 0;
          for (const s of skins) for (const ix of s.points) {
            s.mesh.getVertexPosition(ix, v).applyMatrix4(s.mesh.matrixWorld);
            for (const box of boxes) {
              loc.copy(v).sub(box.p).applyQuaternion(box.qi);
              const d = Math.min(box.size[0] / 2 - Math.abs(loc.x), box.size[1] / 2 - Math.abs(loc.y), box.size[2] / 2 - Math.abs(loc.z));
              if (d > SKIN_ROOM_M) {
                inside++;
                if (d > skinDeep) { skinDeep = d; skinDeepAt = `${box.id} at age ${age}`; }
                const got = byPiece.get(box.id) ?? { owner: box.owner, n: 0, first: age, last: age };
                got.n++; got.last = age;
                byPiece.set(box.id, got);
                byOwner.set(box.owner, (byOwner.get(box.owner) ?? 0) + 1);
                break;
              }
            }
          }
          if (inside) { skinIn += inside; skinAges.push(age); }
        }
        if (since >= 0 && world.tick >= since + part + 12) break;
        night.engine.step(1);
      }
      const span = (a: number[]) => (a.length ? `ages ${a[0]} to ${a[a.length - 1]} (${a.length} ticks)` : "no age");
      console.log(
        `KEYS' PART AGAINST EVERY PILE ${tier}, seed ${seed}: keys_lost ${lost}, "take the keys" ${since} to ${until} as the world names it, its written length ${part} ticks, ${ticks} ticks read (ages 0 to ${part + 12}); piles' pieces on the table at the most ${pieces}; ` +
          `(j) the hand's drawn points ${pointsAll}; point-ticks inside a piece ${skinIn}, ${span(skinAges)}, the deepest ${(skinDeep * 1000).toFixed(1)} mm (${skinDeepAt || "none"}); ` +
          `PRINTED, no bar: by owner ${[...byOwner].map(([o, n]) => `${o} ${n}`).join(", ") || "none"}; by piece ${[...byPiece].map(([id, g]) => `${id} (${g.owner}) ${g.n}, ages ${g.first} to ${g.last}`).join(" | ") || "none"}`,
      );
      expect(since, 'the dealer did "take the keys"').toBeGreaterThan(0);
      expect(ticks, "every tick of the part was read, to 12 ticks after the action's written end").toBe(part + 12 + 1);
      expect(pieces, "there is money on the table").toBeGreaterThan(0);
      expect(skinIn, "(j) no point of the drawn hand inside a piece of any pile on the table").toBe(0);
    }, 300_000);
  }
});

/** B5688 (1): one read of his right elbow's joint through the part, kept by night and tier so (h) and (i) read the same ticks. */
interface ElbowRead { lost: number; since: number; until: number; ticks: number; stepMost: number; stepAt: number; over: number[]; under: number[]; lowest: number; lowestAt: number }
const elbowReads = new Map<string, Promise<ElbowRead>>();
const readElbow = (tier: "film" | "rough", seed: number): Promise<ElbowRead> => {
  const key = `${tier} ${seed}`;
  let got = elbowReads.get(key);
  if (!got) {
    got = (async (): Promise<ElbowRead> => {
      await readTheList();
      const man = await joinFromDisk(tier);
      seatSal(man, config);
      takeAway.push(registerSalHandSteps(man, config));
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      let lost = -1;
      for (let i = 0; i < 400_000 && !world.game.over; i++) {
        night.engine.step(1);
        if (shown(world, "keys_lost")) { lost = world.tick; break; }
      }
      const joint = man.root.getObjectByName("forearm_R");
      if (!joint) throw new Error("no bone forearm_R");
      const at = new THREE.Vector3(), was = new THREE.Vector3();
      const out: ElbowRead = { lost, since: -1, until: -1, ticks: 0, stepMost: 0, stepAt: -1, over: [], under: [], lowest: Infinity, lowestAt: -1 };
      for (let i = 0; lost > 0 && i < 2000 && !world.game.over; i++) {
        const sal = world.men.Sal!;
        if (out.since < 0 && sal.action === ACTION) { out.since = sal.actionSince; out.until = sal.actionUntil; }
        man.drawAt(world, world.tick);
        man.root.updateMatrixWorld(true);
        joint.getWorldPosition(at);
        if (out.since >= 0 && world.tick <= out.until + 12) {
          const age = world.tick - out.since;
          out.ticks++;
          if (age >= 1) {
            const step = at.distanceTo(was);
            if (step > out.stepMost) { out.stepMost = step; out.stepAt = age; }
            if (step > ELBOW_STEP_MOST_M + EPS_M) out.over.push(age);
          }
          const up = at.y - TABLE.feltY;
          if (Math.hypot(at.x, at.z) < TABLE.radius && up < -EPS_M) {
            out.under.push(age);
            if (up < out.lowest) { out.lowest = up; out.lowestAt = age; }
          }
        }
        was.copy(at);
        if (out.since >= 0 && world.tick >= out.until + 12) break;
        night.engine.step(1);
      }
      return out;
    })();
    elbowReads.set(key, got);
  }
  return got;
};
const agesOf = (a: number[]): string => (a.length ? `${a.length} ticks (ages ${a.join(", ")})` : "no tick");

describe("B5688 (1): the keys' part, the joint of the dealer's right elbow", () => {
  for (const seed of NIGHTS) for (const tier of ["film", "rough"] as const) {
    it.skipIf(!builtOnDisk(tier))(`${tier}: night.first, seed ${seed}: (h) the joint of his right elbow steps no more than ${ELBOW_STEP_MOST_M * 1000} mm in a tick of the part`, async () => {
      const r = await readElbow(tier, seed);
      console.log(`KEYS' PART, HIS RIGHT ELBOW (h) ${tier}, seed ${seed}: keys_lost ${r.lost}, "take the keys" ${r.since} to ${r.until}, ${r.ticks} ticks read; the joint's largest step in a tick ${(r.stepMost * 1000).toFixed(1)} mm (age ${r.stepAt}); over ${ELBOW_STEP_MOST_M * 1000} mm on ${agesOf(r.over)}`);
      expect(r.lost, "keys_lost was shown").toBeGreaterThan(0);
      expect(r.since, 'the dealer did "take the keys"').toBeGreaterThan(0);
      expect(r.ticks, "every tick of the part was read").toBe(r.until + 12 - r.since + 1);
      expect(r.stepMost, "(h) the joint's largest step in a tick").toBeLessThanOrEqual(ELBOW_STEP_MOST_M + EPS_M);
    }, 300_000);
    it.skipIf(!builtOnDisk(tier))(`${tier}: night.first, seed ${seed}: (i) on no tick of the part is the joint of his right elbow under the felt inside the table's edge`, async () => {
      const r = await readElbow(tier, seed);
      console.log(`KEYS' PART, HIS RIGHT ELBOW (i) ${tier}, seed ${seed}: keys_lost ${r.lost}, "take the keys" ${r.since} to ${r.until}, ${r.ticks} ticks read; under the felt inside the table's edge (${(TABLE.radius * 1000).toFixed(0)} mm) on ${agesOf(r.under)}${r.under.length ? `, the lowest ${(-r.lowest * 1000).toFixed(1)} mm under at age ${r.lowestAt}` : ""}`);
      expect(r.lost, "keys_lost was shown").toBeGreaterThan(0);
      expect(r.since, 'the dealer did "take the keys"').toBeGreaterThan(0);
      expect(r.ticks, "every tick of the part was read").toBe(r.until + 12 - r.since + 1);
      expect(r.under.length, "(i) ticks the joint is under the felt inside the table's edge").toBe(0);
    }, 300_000);
  }
});
