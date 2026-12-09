// THE HANDS UNDER THE BREATH ACT (the lead's B4749 (2)(a), (3) and B4779, Dec 9, 2026).
//
// Both readers of sheet m369 found, in both strips: "the hands, the cuff and the sleeve go down with the chest px
// for px (1.01 to 1.10 of the chest's drop) while the things behind stay still: the man shifts as one piece".
// MEASURED before any mend (10e7613e with the men's two files, rough, seed 1987 from ticks 19,695 and 33,685, seed 2
// from tick 33,279): the chest 4.00 mm, hand_L 4.00 mm, hand_R 4.00 mm on the act's greatest tick: 1.00 of the
// chest's on both hands; neither hand rests on the felt (the lowest bone of the left 98.2 mm over it, of the right
// 29.3 mm); nothing in his drawer holds a wrist under the act.
//
// THE BAR, the men's builder's, taken by the lead in B4779 as written, said here before any mend and not tuned
// toward: "under a HOLD pose the act's own share of each wrist's travel (with the act less without, the same tick)
// is at most 0.25 of the chest's on every tick of the act, whatever the hand holds; a clip's own hand moves are not
// barred."
//
// THE ROWS, on every saying of D2.r04 on the three page nights, each tier:
//   1. the bar above: on every tick of the saying he is drawn in a HOLD pose, each wrist's travel is at most 0.25
//      of the chest's travel on that tick. Ticks a clip PLAYS under are printed beside, not barred. A night with no
//      barred tick on which the chest has travelled stays red.
//   2. the lead, B4779: "the elbows' travel under the act (owed no more than the chest's)": on every tick of the
//      saying each elbow's travel is at most the chest's on that tick (FLOAT_MM over it at the most: the two
//      drawings' rounding, said below).
//   3. the lead, B4779: "the fan's cards against the left hand (0 mm apart, as before)": the place of his fan's
//      frame (`fanHoldOf` of his left hold, src/scenes/men/holds.ts) in the left hand's own frame is the same with
//      the act as without, to FLOAT_MM. Both drawings are read with every bone from hand_L up to the root at length
//      1 (THE FAN'S MEASURE, below).
//   4. the lead, B4779: "the head's and the shoulders' travel unmoved to 0.01 mm": each shoulder's travel is the
//      chest's on every tick, to 0.01 mm (the shoulders hang on the chest: MEASURED so before the mend, on the red
//      run of this file). The head's travel is printed at the act's greatest tick to 0.001 mm and read against the
//      standing tree's print by script; this file holds no number of it (the head's own bars are
//      tests/men.breathact.test.ts's).
//
// "TRAVEL" is tests/men.breathact.test.ts's: the way a bone stands, on one tick, from where the same tick draws
// it with the breath act left out (`breathAct: false`). The wrists are the bones hand_L and hand_R, the elbows
// forearm_L and forearm_R, the shoulders upper_arm_L and upper_arm_R (each bone's own origin), in the room.
//
// THE FAN'S MEASURE, WRITTEN ANEW (the lead's B4801 (2) and B4808 (A), Dec 9, 2026). The bar is 1e-6 mm and is not
// moved. As first written the row took the fan's frame on the bones as each drawing left them, and with both wrists
// held (the trial's 1f2fbecf) it read the fan 5.54e-6 to 5.59e-6 mm from its place in the left hand: red on this
// bar alone. MEASURED on that tree, 18 sayings (seeds 1987, 2, 3; both tiers), every barred tick, mm:
//   5.54e-6 to 5.59e-6  as first written;
//   1.79e-6 to 1.80e-6  with the reference's hand_L alone at length 1 (the drawing without the act);
//   1.72e-6 to 1.77e-6  with both drawings' hand_L at length 1;
//   2.75e-9 to 2.79e-8  with every bone from hand_L up to the root at length 1 on both drawings.
// WHY: the first measure read the clip's own quaternions, which are off length 1 by up to 5.81e-8 (hand_L without
// the act, on all 18), while the solve writes its bones anew (hand_L 0 to 3.2e-9 off after it). The two drawings'
// frames are then not of one size to the last digits; the fan has not moved in the hand. The measure now brings
// every bone from hand_L up to the root to length 1 on both drawings before the fan's frame is taken, and puts the
// bones back after. Nothing else of the row is changed: the wrists, the elbows, the shoulders and the head are read
// on the bones as drawn.
//
// NOT HELD HERE, by name: whether a forearm touches the rail (UNKNOWN, not read); what Sal's hands hold (UNKNOWN:
// the holds' flags cover Vince and Donnie); the hands under Donnie's and Sal's laugh clips (a clip's own moves).
//
// The read is the breath act's: night.first, seeds 1987, 2 and 3, the sound's list read, stepped whole to the
// night's end; both tiers seated at once (rough with his reach, as the page; film without).
import * as THREE from "three";
import { afterAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import { fanHoldOf } from "../src/scenes/men/holds";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const ROW = "D2.r04";
/** The bar: a wrist's travel over the chest's, at the most, under a HOLD pose. */
const WRIST_OVER_CHEST_MOST = 0.25;
/** Row 4: a shoulder's travel from the chest's, mm, at the most. */
const SHOULDER_FROM_CHEST_MM = 0.01;
/** Two drawings of one pose differ by their rounding: a millionth of a mm is let, here and nowhere near a bar's size. */
const FLOAT_MM = 1e-6;
/** Ticks read from a saying's first tick, as tests/men.breathact.test.ts. */
const SPAN = 48;
const SEEDS = [1987, 2, 3] as const;
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];
const ALONE = { breathAct: false } as object;
const SIDES = ["L", "R"] as const;
type Side = (typeof SIDES)[number];

type Shown = { now: { name: string; step: number; as: string }; drawn: { name: string; step: number; as: string } };
type Drawer = { root: THREE.Object3D; body: { holds: { L: THREE.Object3D } }; drawAt: (w: unknown, t: number, o?: object) => Shown };
type Tick = { off: number; hold: boolean; chest: number; head: number; wrist: Record<Side, number>; elbow: Record<Side, number>; shoulder: Record<Side, number>; fanInHand: number; fan: number; drawn: string };
type Saying = { since: number; has: string; ticks: Tick[] };
type Read = { tick: number; over: boolean; said: Record<Tier, Saying[]> };

const seats = new Map<Tier, Promise<SeatedMen>>();
const seatOf = (tier: Tier): Promise<SeatedMen> => {
  let p = seats.get(tier);
  if (!p) seats.set(tier, (p = seatThree(tier, tier === "rough")));
  return p;
};
afterAll(async () => {
  for (const p of seats.values()) (await p).leave();
});

const nights = new Map<number, Promise<Read>>();
const nightOf = (seed: number): Promise<Read> => {
  let p = nights.get(seed);
  if (!p) nights.set(seed, (p = walk(seed)));
  return p;
};
const at = (o: THREE.Object3D): THREE.Vector3 => o.getWorldPosition(new THREE.Vector3());
const mm = (a: THREE.Vector3, b: THREE.Vector3): number => a.distanceTo(b) * 1000;

const walk = async (seed: number): Promise<Read> => {
  await readTheList();
  const tiers = await Promise.all(TIERS.map(async (tier) => {
    const man = (await seatOf(tier)).men.Vince as unknown as Drawer;
    const bone = (name: string): THREE.Object3D => {
      const o = man.root.getObjectByName(name);
      if (!o) throw new Error(`Vince, ${tier}: no bone named ${name}`);
      return o;
    };
    const side = (stem: string): Record<Side, THREE.Object3D> => ({ L: bone(`${stem}_L`), R: bone(`${stem}_R`) });
    return { tier, man, chest: bone("chest"), head: bone("head"), wrist: side("hand"), elbow: side("forearm"), shoulder: side("upper_arm"), open: [] as Saying[], done: [] as Saying[] };
  }));
  type T = (typeof tiers)[number];
  const q = new THREE.Quaternion();
  /**
   * His fan's frame in the room, and in the left hand's own frame, read with every bone from hand_L up to the root
   * at length 1 (the head: THE FAN'S MEASURE). The bones are put back as they were drawn after the read.
   */
  const fanOf = (t: T): { room: THREE.Vector3; inHand: THREE.Vector3 } => {
    const kept: { o: THREE.Object3D; q: THREE.Quaternion }[] = [];
    for (let o: THREE.Object3D | null = t.wrist.L; o; o = o.parent) {
      kept.push({ o, q: o.quaternion.clone() });
      o.quaternion.normalize();
    }
    t.man.root.updateMatrixWorld(true);
    const hold = t.man.body.holds.L;
    const p = at(hold);
    hold.getWorldQuaternion(q);
    const fan = fanHoldOf("Vince", { p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w] } as never) as unknown as { p: [number, number, number] };
    const room = new THREE.Vector3(fan.p[0], fan.p[1], fan.p[2]);
    const inHand = t.wrist.L.worldToLocal(room.clone());
    for (const k of kept) k.o.quaternion.copy(k.q);
    t.man.root.updateMatrixWorld(true);
    return { room, inHand };
  };
  const read = (t: T) => ({
    chest: at(t.chest), head: at(t.head),
    wrist: { L: at(t.wrist.L), R: at(t.wrist.R) }, elbow: { L: at(t.elbow.L), R: at(t.elbow.R) }, shoulder: { L: at(t.shoulder.L), R: at(t.shoulder.R) },
    fan: fanOf(t),
  });
  const night = startNight({ preset: "night.first" as never, seed, mode: "capture", autoplay: true });
  let was: number | null = null;
  for (let n = 0; n < 400000 && !(night.engine.world as World).game.over; n++) {
    night.engine.step(1);
    const w = night.engine.world as World;
    const s = w.men.Vince, tick = w.tick;
    const begins = s.lineId === ROW && s.lineSince !== was;
    if (s.lineId === ROW) was = s.lineSince;
    for (const t of tiers) {
      if (begins) t.open.push({ since: s.lineSince, has: `${s.action} from ${s.actionSince} to ${s.actionUntil}`, ticks: [] });
      for (let i = t.open.length - 1; i >= 0; i--) {
        const e = t.open[i]!;
        if (tick - e.since >= SPAN) {
          t.done.push(e);
          t.open.splice(i, 1);
          continue;
        }
        t.man.drawAt(w, tick, ALONE);
        t.man.root.updateMatrixWorld(true);
        const a = read(t);
        const shown = t.man.drawAt(w, tick);
        t.man.root.updateMatrixWorld(true);
        const b = read(t);
        // the hand's own frame is the hand's as it is drawn with the act: the fan's place in it against the place without, carried into the same frame's size (the frames are rigid: a distance in one is a distance in the room times the bone's scale)
        const scale = t.wrist.L.getWorldScale(new THREE.Vector3()).x;
        e.ticks.push({
          off: tick - e.since,
          hold: shown.drawn.as === "HOLD",
          chest: mm(b.chest, a.chest), head: mm(b.head, a.head),
          wrist: { L: mm(b.wrist.L, a.wrist.L), R: mm(b.wrist.R, a.wrist.R) },
          elbow: { L: mm(b.elbow.L, a.elbow.L), R: mm(b.elbow.R, a.elbow.R) },
          shoulder: { L: mm(b.shoulder.L, a.shoulder.L), R: mm(b.shoulder.R, a.shoulder.R) },
          fanInHand: mm(b.fan.inHand, a.fan.inHand) * scale,
          fan: mm(b.fan.room, a.fan.room),
          drawn: `${shown.drawn.name} step ${shown.drawn.step} ${shown.drawn.as}`,
        });
      }
    }
  }
  const w = night.engine.world as World;
  const said = {} as Record<Tier, Saying[]>;
  for (const t of tiers) said[t.tier] = [...t.done, ...t.open].sort((x, y) => x.since - y.since);
  return { tick: w.tick, over: w.game.over, said };
};

const f3 = (x: number): string => x.toFixed(3);

describe("B4779: the hands under the breath act, every saying of D2.r04 (night.first, the list read, the whole night; both tiers)", () => {
  for (const seed of SEEDS) {
    for (const tier of TIERS) {
      it(`seed ${seed}, ${tier}: under a HOLD pose each wrist's travel at most ${WRIST_OVER_CHEST_MOST} of the chest's on every tick; each elbow's at most the chest's; the fan's frame stays in the left hand; each shoulder's travel the chest's to ${SHOULDER_FROM_CHEST_MM} mm`, async () => {
        const n = await nightOf(seed);
        const said = n.said[tier];
        const soft: string[] = [];
        let barred = 0;
        const lines = said.map((e) => {
          const name = `the saying from tick ${e.since}`;
          let top: Tick | null = null;
          const worst = { wrist: { L: 0, R: 0 }, elbow: { L: 0, R: 0 }, shoulder: 0, fanInHand: 0, plays: 0, held: 0 };
          for (const k of e.ticks) {
            if (!top || k.chest > top.chest + 1e-9) top = k;
            worst.fanInHand = Math.max(worst.fanInHand, k.fanInHand);
            if (k.hold) worst.held++; else worst.plays++;
            if (k.hold && k.chest > 0) barred++;
            for (const side of SIDES) {
              if (k.chest > 0) {
                if (k.hold) worst.wrist[side] = Math.max(worst.wrist[side], k.wrist[side] / k.chest);
                worst.elbow[side] = Math.max(worst.elbow[side], k.elbow[side] / k.chest);
              }
              worst.shoulder = Math.max(worst.shoulder, Math.abs(k.shoulder[side] - k.chest));
              if (k.hold && k.wrist[side] > WRIST_OVER_CHEST_MOST * k.chest + FLOAT_MM) soft.push(`${name}, +${k.off}: wrist ${side} ${f3(k.wrist[side])} mm, the chest ${f3(k.chest)} mm: ${k.chest > 0 ? (k.wrist[side] / k.chest).toFixed(2) : "-"} of it, over ${WRIST_OVER_CHEST_MOST}`);
              if (k.elbow[side] > k.chest + FLOAT_MM) soft.push(`${name}, +${k.off}: elbow ${side} ${f3(k.elbow[side])} mm, over the chest's ${f3(k.chest)} mm`);
              if (Math.abs(k.shoulder[side] - k.chest) > SHOULDER_FROM_CHEST_MM) soft.push(`${name}, +${k.off}: shoulder ${side} ${f3(k.shoulder[side])} mm, the chest ${f3(k.chest)} mm: ${f3(Math.abs(k.shoulder[side] - k.chest))} mm apart, over ${SHOULDER_FROM_CHEST_MM}`);
            }
            if (k.fanInHand > FLOAT_MM) soft.push(`${name}, +${k.off}: the fan's frame ${k.fanInHand.toExponential(2)} mm from its place in the left hand`);
          }
          const t = top!;
          return (
            `\n  from tick ${e.since} (his action: ${e.has}): ${e.ticks.length} ticks read, ${worst.held} in a HOLD pose, ${worst.plays} under a playing clip` +
            `\n    at the chest's greatest tick +${t.off} (${t.drawn}): chest ${f3(t.chest)} mm; wrist L ${f3(t.wrist.L)} R ${f3(t.wrist.R)}; elbow L ${f3(t.elbow.L)} R ${f3(t.elbow.R)}; shoulder L ${f3(t.shoulder.L)} R ${f3(t.shoulder.R)}; head ${f3(t.head)}; the fan's frame in the room ${f3(t.fan)}, in the left hand ${t.fanInHand.toExponential(2)}` +
            `\n    the greatest over the saying's ticks: wrist over chest (HOLD ticks) L ${worst.wrist.L.toFixed(2)} R ${worst.wrist.R.toFixed(2)}; elbow over chest L ${worst.elbow.L.toFixed(2)} R ${worst.elbow.R.toFixed(2)}; a shoulder from the chest ${f3(worst.shoulder)} mm; the fan's frame from its place in the left hand ${worst.fanInHand.toExponential(2)} mm`
          );
        });
        console.log(`BREATHHANDS seed ${seed} (the night's end at tick ${n.tick}), ${tier}: sayings of ${ROW} by Vince ${said.length}; ticks barred (a HOLD pose, the chest travelled) ${barred}${lines.join("")}\nBREATHHANDS seed ${seed}, ${tier}: bars not met ${soft.length}${soft.slice(0, 12).map((x) => `\n  ${x}`).join("")}`);
        expect(n.over, "the night ends").toBe(true);
        // an empty read stays red
        expect(said.length, "sayings read").toBeGreaterThan(0);
        expect(barred, "ticks barred: a HOLD pose with the chest travelled").toBeGreaterThan(0);
        expect(soft.length, `bars not met; the first: ${soft[0] ?? "-"}`).toBe(0);
      }, 240_000);
    }
  }
});
