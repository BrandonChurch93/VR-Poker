// THE LIFT INSIDE THE GIVER, READ OFF THE TABLE'S STAMP (the lead's B10125, Dec 17, 2026: "the lift inside the
// giver ... the minimal stamp extension and your own giver reader. Compare bare and drawn paths against identical
// stamped inputs ... add a physical regression for the 5712 call showing both old penetration and new actual
// clearance with unchanged owner, landing place/date, tick order and 60 mm bound").
//
// The table writes on every stack of a push where all of them lay and where the mover's other stacks lay on that
// tick (src/scenes/table/handsteps.ts, `stampOver`: `mvPush`, `mvLying`; `moveOf` gives `push`, `lying`). The
// giver (src/scenes/men/reach.ts, `liftsOfMove`) reads the heights its hold must clear from the two lists alone.
//
// 1. THE GIVER ON MADE STAMPS, no game: both tiers, both men, every push he has a clip for (the match of the
//    keys, a call, a raise, a bet, an ante; each variant), 1 to 5 stacks, the piles 8 and 7, 7 and 8, 7 and 7, and
//    his one stack on the felt. The stacks are stamped by the table's own `stampMove`, `stampTop`, `stampOver`
//    and read by its `moveOf`. THE BARE MOVE is the same stamp read with the two lists taken off: every other
//    field is the same (asserted). Asserted, the stamped giver against the bare: the same touch and let go; the
//    hold the same in x and z on every tick, never lower, the same on the touch's tick; (a) two stacks of one
//    pile under one grab have one hold; (b) no stack of a wad under the felt's top; (c) two of one pile keep
//    their height apart; (d) THE CONTROL: where no pile gives a grab two stacks and the bare hold goes through
//    nothing, the hold is the bare one to the last digit; (e) no stack in his hand is in a stack that lies on his
//    piles or waits there for a later grab. The measure is shown to read: the bare hold IS in a lying stack on
//    some pushes (counted, asserted more than none).
// 2. THE GAME, both tiers: hand.whole, seed 5, played twice on one tree: as it is (NEW), and with the two lists
//    taken off every stack after each tick (OLD: the giver's answer for a move with neither list is the bare one,
//    as on a545ef52b4). Donnie's call that begins on tick 5712 (stack.Donnie.13, the pin of
//    tests/men.reach.test.ts that stays red): OLD is in the stacks that lie on his pile and is let go inside
//    one; NEW is in none, and its least height over the top of what lies under it is printed and is not under
//    nought (MEASURED 0.0 mm: it goes ON the top of what lies under it, not in it; the lift is the need, no more). The same in both: the stack's owner on every tick, its touch, its let go, the tick it lands and the
//    place; every happening of the game and its tick; every thing's owner and place at the end; the drawn step
//    of every stack of a plain push in a hand is no longer than 60 mm (the bar is not moved).
// MEASURED in Node; a real headset: UNKNOWN. Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { REACH } from "../src/scenes/men/reach";
import { moveOf, stampMove, stampOver, stampTop, type HandMove } from "../src/scenes/table/handsteps";
import { kindOf, qLying } from "../src/scenes/table/kinds";
import { moneySpots, TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

type Man = "Donnie" | "Vince";
type Tier = "rough" | "film";
const MEN: readonly Man[] = ["Donnie", "Vince"];
const TIERS: readonly Tier[] = ["rough", "film"];
const mm = (v: number): string => (v * 1000).toFixed(1);

/** The pushes: the puppet's action and the kind the table stamps on its stacks. */
const PUSHES: readonly { action: string; kind: HandMove["kind"]; keys: boolean }[] = [
  { action: "match the keys", kind: "call", keys: true },
  { action: "call", kind: "call", keys: false },
  { action: "raise", kind: "raise", keys: false },
  { action: "push a bet", kind: "bet", keys: false },
  { action: "ante", kind: "ante", keys: false },
];
/** The two piles' counts: pile 0 one higher (fresh), pile 1 one higher, and level. */
const PILES: readonly (readonly [number, number])[] = [[8, 7], [7, 8], [7, 7]];
/** The control with nothing under the money: his one stack, on the felt. */
const BARE: readonly [number, number] = [1, 0];
const TO: [number, number, number] = [0, TABLE.feltY + 0.003, 0];
const FIRST = 1000;

/**
 * One push as the table stamps it: his two piles lie, the table takes `of` from the higher pile (a tie from pile
 * 0), `stampMove` each, `stampTop`, `stampOver`. The man's action is written as `stampMen` writes it when he is at
 * it. Returns the stamped stacks in the order they go, each with its pile, and the stacks left lying.
 */
const stampedPush = (man: Man, action: string, kind: HandMove["kind"], variant: number, piles: readonly [number, number], of: number): { take: (Thing & { pile: number })[]; lying: Thing[] } => {
  const spots = moneySpots(man).stacks;
  const stood: (Thing & { pile: number })[][] = [[], []];
  for (const pile of [0, 1]) for (let n = 0; n < piles[pile]!; n++) {
    stood[pile]!.push({
      id: `stack.${man}.made.${pile}.${n}`, kind: "stack", owner: man, heldBy: null, where: "table", pile,
      p: [spots[pile]!.at[0], TABLE.feltY + REACH.stackM * (n + 0.5), spots[pile]!.at[1]], q: [...qLying(spots[pile]!.yaw)], data: { spot: "pile", pile },
    } as unknown as Thing & { pile: number });
  }
  const list: Thing[] = [...stood[0]!, ...stood[1]!];
  const take: (Thing & { pile: number })[] = [];
  for (let nth = 0; nth < of; nth++) take.push(stood[stood[0]!.length >= stood[1]!.length ? 0 : 1]!.pop()!);
  take.forEach((t, nth) => {
    stampMove(t, { seat: man, kind, nth, of }, FIRST);
    Object.assign(t.data, { mvAction: action, mvVariant: variant, mvSince: FIRST, mvUntil: FIRST + 400, mvArgs: "[]", mvKnown: FIRST, mvCut: null });
  });
  stampTop(take);
  stampOver(take, list);
  return { take, lying: [...stood[0]!, ...stood[1]!] };
};
/** The stamp read with the two lists taken off: the bare move. */
const bareOf = (t: Thing): HandMove | null => {
  const data = { ...t.data };
  delete data.mvPush;
  delete data.mvLying;
  return moveOf({ ...t, data } as Thing, TO);
};

const [width, height, depth] = kindOf("stack").size;
/** How deep the box of one stack as drawn is in another's: the deepest of its 27 points, metres. */
const boxes = (a: THREE.Vector3, qa: THREE.Quaternion, b: THREE.Vector3, qb: THREE.Quaternion): number => {
  let deep = 0;
  const back = qa.clone().invert();
  for (const sx of [-1, 0, 1]) for (const sy of [-1, 0, 1]) for (const sz of [-1, 0, 1]) {
    const v = new THREE.Vector3(sx * width / 2, sy * height / 2, sz * depth / 2).applyQuaternion(qb).add(b).sub(a).applyQuaternion(back);
    deep = Math.max(deep, Math.min(width / 2 - Math.abs(v.x), height / 2 - Math.abs(v.y), depth / 2 - Math.abs(v.z)));
  }
  return deep;
};
const v3 = (p: readonly number[]): THREE.Vector3 => new THREE.Vector3(p[0], p[1], p[2]);
const q4 = (q: readonly number[]): THREE.Quaternion => new THREE.Quaternion(q[0], q[1], q[2], q[3]);
const inOne = (ap: readonly number[], aq: readonly number[], bp: readonly number[], bq: readonly number[]): number => Math.max(boxes(v3(ap), q4(aq), v3(bp), q4(bq)), boxes(v3(bp), q4(bq), v3(ap), q4(aq)));
/** Does one stack's flat box reach over another's, seen from above (any of its 9 points of the top in it, or the other's in it)? */
const flatOver = (ap: readonly number[], aq: readonly number[], bp: readonly number[], bq: readonly number[]): boolean => {
  const level = (p: readonly number[]): number[] => [p[0]!, 0, p[2]!];
  return inOne(level(ap), aq, level(bp), bq) > 1e-6;
};

describe("the lift inside the giver, read off the table's stamp", () => {
  for (const tier of TIERS) {
    it(`${tier}: the giver on made stamps against the bare move, 8 and 7, 7 and 8, 7 and 7, 1 to 5 stacks, both men, the keys' match and the other pushes`, async () => {
      const seated = await seatMen(tier);
      try {
        let read = 0, lifted = 0, liftMost = 0, bareIn = 0, clear = 0, bare = 0, stepMost = 0, bareStepMost = 0;
        const notSame: string[] = [], grabs: string[] = [], aside: string[] = [], lower: string[] = [], atTouch: string[] = [];
        const far: string[] = [], under: string[] = [], lone: string[] = [], loneBare: string[] = [], closer: string[] = [], control: string[] = [], inLying: string[] = [];
        for (const man of MEN) {
          let keys = 0, others = 0;
          const { giver } = seated.reach[man];
          for (const push of PUSHES) for (let variant = 0; variant < 4; variant++) {
            if (!giver(bareOf(stampedPush(man, push.action, push.kind, variant, [7, 7], 1).take[0]!)!)) continue;
            if (push.keys) keys++; else others++;
            for (const piles of [...PILES, BARE]) for (let of = 1; of <= (piles === BARE ? 1 : 5); of++) {
              const { take, lying } = stampedPush(man, push.action, push.kind, variant, piles, of);
              const name = `${man} ${push.action}.${variant} ${piles[0]} and ${piles[1]}, ${of} stacks`;
              const short = `${man} ${push.keys ? "keys" : "ordinary"} ${piles[0]} and ${piles[1]} of ${of}`;
              read++;
              const moves = take.map((t) => moveOf(t, TO)!);
              const bares = take.map((t) => bareOf(t)!);
              // IDENTICAL STAMPED INPUTS: the two lists are the table's, and but for them the bare move is the move.
              moves.forEach((m, n) => {
                expect(m.push?.length, `${name}: the push's list has every stack of it`).toBe(of);
                expect(m.lying?.length, `${name}: the lying list has every stack left on his piles`).toBe(piles[0] + piles[1] - of);
                expect([...m.push![n]!].slice(0, 3), `${name}: nth ${n} lies in the list where it lay`).toEqual([...m.from]);
                const { push: _p, lying: _l, ...rest } = m;
                if (JSON.stringify(rest) !== JSON.stringify(bares[n])) notSame.push(`${name}: nth ${n}`);
                expect(bares[n]!.push, `${name}: the bare move has no list`).toBeUndefined();
              });
              const own = moves.map((m) => giver(m)), alone = bares.map((m) => giver(m));
              own.forEach((o, n) => expect(o, `${name}: the giver's steps for nth ${n}`).not.toBeNull());
              alone.forEach((o, n) => expect(o, `${name}: the giver's steps for the bare nth ${n}`).not.toBeNull());
              const pile = (n: number): number => take[n]!.pile;
              const turned = (n: number): readonly number[] => take[n]!.q;
              let any = 0;
              for (let n = 0; n < of; n++) {
                const o = own[n]!, b = alone[n]!;
                if (o.touch !== b.touch || o.letGo !== b.letGo) { grabs.push(`${name}: nth ${n} touch ${o.touch} and ${b.touch}, let go ${o.letGo} and ${b.letGo}`); continue; }
                let was: readonly number[] | null = null, wasBare: readonly number[] | null = null;
                for (let t = o.touch; t <= o.letGo; t++) {
                  const h = [...o.holdAt(t)], hb = [...b.holdAt(t)];
                  if (Math.abs(h[0]! - hb[0]!) > 1e-12 || Math.abs(h[2]! - hb[2]!) > 1e-12) aside.push(`${name}: nth ${n} tick +${t - FIRST}`);
                  if (h[1]! < hb[1]! - 1e-12) lower.push(`${name}: nth ${n} tick +${t - FIRST}, ${mm(hb[1]! - h[1]!)} mm lower`);
                  if (t === o.touch && Math.abs(h[1]! - hb[1]!) > 1e-12) atTouch.push(`${name}: nth ${n}, ${mm(h[1]! - hb[1]!)} mm on the touch's tick`);
                  any = Math.max(any, h[1]! - hb[1]!);
                  if (was) stepMost = Math.max(stepMost, Math.hypot(h[0]! - was[0]!, h[1]! - was[1]!, h[2]! - was[2]!));
                  if (wasBare) bareStepMost = Math.max(bareStepMost, Math.hypot(hb[0]! - wasBare[0]!, hb[1]! - wasBare[1]!, hb[2]! - wasBare[2]!));
                  was = h; wasBare = hb;
                }
              }
              liftMost = Math.max(liftMost, any);
              if (any > 1e-9) lifted++;
              const sameGrab = (a: number, b: number): boolean => own[a]!.touch === own[b]!.touch && own[a]!.letGo === own[b]!.letGo;
              let wad = false;
              for (let a = 0; a < of; a++) for (let b = a + 1; b < of; b++) if (pile(a) === pile(b) && sameGrab(a, b)) wad = true;
              // (e) A stack in his hand in a stack that lies on his piles (what the push leaves, and the stacks a
              // later grab of it has not yet touched): on the stamped giver's hold, and on the bare one.
              const deepIn = (by: readonly (typeof own)[number][]): { deep: number; ticks: number } => {
                let deep = 0, ticks = 0;
                for (let a = 0; a < of; a++) for (let t = by[a]!.touch; t <= by[a]!.letGo; t++) {
                  const h = by[a]!.holdAt(t), h0 = by[a]!.holdAt(by[a]!.touch);
                  const at = [moves[a]!.from[0] + h[0] - h0[0], moves[a]!.from[1] + h[1] - h0[1], moves[a]!.from[2] + h[2] - h0[2]];
                  let worst = 0;
                  for (const o of lying) worst = Math.max(worst, inOne(at, turned(a), o.p, o.q));
                  for (let b = 0; b < of; b++) if (b !== a && t < by[b]!.touch) worst = Math.max(worst, inOne(at, turned(a), moves[b]!.from, turned(b)));
                  if (worst > 1e-6) ticks++;
                  deep = Math.max(deep, worst);
                }
                return { deep, ticks };
              };
              const ridden = deepIn(own), bareRide = deepIn(alone);
              if (ridden.ticks) inLying.push(`${short}: ${push.action}.${variant}, ${ridden.ticks} stack ticks, deepest ${mm(ridden.deep)} mm`);
              if (bareRide.ticks) bareIn++;
              // (d) The control: no wad and nothing in the bare hold's way: the hold is the bare one.
              if (!wad && !bareRide.ticks) {
                clear++;
                if (piles === BARE) bare++;
                if (any > 1e-12) control.push(`${name}: no pile gives a grab two stacks, nothing lies in the bare hold's way, and the hold is ${mm(any)} mm over it`);
              }
              const rideY = (n: number, t: number): number => moves[n]!.from[1] + own[n]!.holdAt(t)[1] - own[n]!.holdAt(own[n]!.touch)[1];
              for (let a = 0; a < of; a++) {
                let low = Infinity;
                for (let t = own[a]!.touch; t <= own[a]!.letGo; t++) low = Math.min(low, rideY(a, t) - REACH.stackM / 2 - TABLE.feltY);
                // (a stack of a wad: asserted. The one stack its pile gives the grab is under its pad as the clip's
                // own pose has it: printed.)
                const inWad = moves.some((_, b) => b !== a && sameGrab(a, b) && pile(b) === pile(a));
                if (low < -0.00005) (inWad ? under : piles === BARE ? loneBare : lone).push(`${short}: ${push.action}.${variant} nth ${a} ${mm(-low)} mm under`);
                for (let b = a + 1; b < of; b++) {
                  if (pile(a) !== pile(b) || !sameGrab(a, b)) continue;
                  let apart = 0, least = Infinity;
                  for (let t = own[a]!.touch; t <= own[a]!.letGo; t++) {
                    const ha = own[a]!.holdAt(t), hb = own[b]!.holdAt(t);
                    apart = Math.max(apart, Math.hypot(ha[0] - hb[0], ha[1] - hb[1], ha[2] - hb[2]));
                    least = Math.min(least, Math.abs(rideY(a, t) - rideY(b, t)));
                  }
                  if (apart * 1000 > 0.05) far.push(`${short}: nth ${a} and ${b}, the giver's holds ${mm(apart)} mm apart`);
                  if (least < REACH.stackM - 0.00005) closer.push(`${short}: nth ${a} and ${b} come to ${mm(least)} mm in height`);
                }
              }
            }
          }
          expect(keys, `${man}: the keys' match has a clip`).toBeGreaterThanOrEqual(1);
          expect(others, `${man}: other pushes with a clip`).toBeGreaterThanOrEqual(3);
        }
        const kinds = (rows: readonly string[]): string => [...new Set(rows.map((l) => l.split(":")[0]!))].join("; ");
        console.log(`PILESTAMP ${tier} giver on made stamps: ${read} pushes read, the hold over the bare one on ${lifted}, at most ${mm(liftMost)} mm; the hold's longest step on a tick ${mm(stepMost)} mm (the bare hold's ${mm(bareStepMost)} mm); ` +
          `moves not the bare move but for the two lists: ${notSame.length}; another touch or let go: ${grabs.length}; the hold aside of the bare one: ${aside.length} ticks; under it: ${lower.length}; not it on the touch's tick: ${atTouch.length}; ` +
          `(a) one pile's stacks on different holds: ${far.length}; (b) stacks of a wad under the felt's top: ${under.length}; (c) two of one pile closer than ${mm(REACH.stackM)} mm: ${closer.length}; ` +
          `(d) pushes with no wad and nothing in the bare hold's way: ${clear} (${bare} of his one stack on the felt), lifted of them: ${control.length}; ` +
          `(e) pushes with a stack in his hand in one that lies on his piles: ${inLying.length}${inLying.length ? ` (${kinds(inLying)})` : ""}, on the bare hold: ${bareIn}; ` +
          `MEASURED, not asserted, the one stack of its pile in a grab under the felt's top (the clip's own pose): ${lone.length}${lone.length ? ` (${[...new Set(lone.map((l) => l.split(": ")[1]!.replace(/ nth \d+/, "")))].join("; ")})` : ""}; his one stack on the felt under the felt's top: ${loneBare.length}`);
        expect(notSame, `the bare move is the stamped move but for the two lists`).toEqual([]);
        expect(grabs, `the same touch and let go as the bare move`).toEqual([]);
        expect(aside, `the hold in x and z is the bare one on every tick in the hand`).toEqual([]);
        expect(lower, `the hold is never under the bare one`).toEqual([]);
        expect(atTouch, `on the touch's tick the hold is the bare one (the stack lies there)`).toEqual([]);
        expect(far, `(a) two stacks of one pile in one grab, the giver's holds apart by more than 0.05 mm (${read} pushes read)`).toEqual([]);
        expect(under, `(b) a stack of a wad under the felt's top in his hand (${read} pushes read)`).toEqual([]);
        expect(closer, `(c) two stacks of one pile in one grab closer in height than they stood`).toEqual([]);
        expect(control, `(d) the control: a push with no wad and nothing in its way has the bare hold`).toEqual([]);
        expect(bare, `(d) the control is read: his one stack on the felt, both men, every push with a clip`).toBeGreaterThanOrEqual(8);
        expect(inLying, `(e) a stack in his hand in a stack that lies on his piles (${read} pushes read)`).toEqual([]);
        expect(bareIn, `(e) the measure reads: pushes whose bare hold is in a stack that lies on his piles`).toBeGreaterThan(0);
        expect(lifted, `pushes with a lift`).toBeGreaterThan(0);
      } finally {
        seated.leave();
      }
    }, 300_000);
  }

  /** One hand.whole, seed 5, as it is or with the two lists taken off every stack after each tick: what is read of it. */
  type Got = {
    /** By tick: the game's happenings. */
    said: string[];
    /** The end: every thing's owner and place. */
    end: string;
    /** Per man: stack ticks of a plain push in his hand in a stack that lies on his piles, the deepest, the longest drawn step in a hand, the hold's furthest from the drawn stack. */
    men: Record<Man, { held: number; ticks: number; deep: number; step: number; holdFar: number }>;
    /** The call's stack, by tick: owner, the table's place, the drawn place, the part, in which lying stack and how deep, the least gap over what lies under it. */
    call: Map<number, { owner: string | null; where: string; p: number[]; drawn: number[]; part: string; inId: string; deep: number; gap: number; stamped: boolean; onWay: boolean }>;
    touch: number; letGo: number;
  };
  const SINCE = 5712, CALL = "stack.Donnie.13";
  const play = async (seated: Awaited<ReturnType<typeof seatMen>>, old: boolean): Promise<Got> => {
    seated.enter();
    await readTheList();
    const night = startNight({ preset: "hand.whole" as never, seed: 5, mode: "capture", autoplay: true });
    const got: Got = { said: [], end: "", men: { Donnie: { held: 0, ticks: 0, deep: 0, step: 0, holdFar: 0 }, Vince: { held: 0, ticks: 0, deep: 0, step: 0, holdFar: 0 } }, call: new Map(), touch: -1, letGo: -1 };
    const before = new Map<string, number[]>();
    for (let n = 0; n < 8918; n++) {
      night.engine.step(1);
      const w = night.engine.world as World, t = w.tick;
      if (old) for (const x of w.things.list) if (x && x.data.mvPush !== undefined) { delete x.data.mvPush; delete x.data.mvLying; }
      const said = (w.game.happenings as unknown as { kind: string; man?: string; seat?: string }[]).map((e) => `${e.kind}${e.man ? `:${e.man}` : ""}${e.seat ? `:${e.seat}` : ""}`);
      if (said.length) got.said.push(`${t} ${said.join(",")}`);
      const rows: { x: Thing; man: Man; held: boolean; plain: boolean; p: number[]; q: readonly number[]; part: string; hold: readonly number[] | null }[] = [];
      const lying: { man: string; id: string; p: readonly number[]; q: readonly number[] }[] = [];
      const now = new Map<string, number[]>();
      for (const x of w.things.list) {
        if (!x || x.kind !== "stack") continue;
        const d = x.data, m = /^stack\.(Donnie|Vince)\./.exec(x.id);
        const mover = (d.mvSeat === "Donnie" || d.mvSeat === "Vince") && typeof d.mvSince === "number" ? (d.mvSeat as Man) : null;
        const on = mover ? stepsOnMove(w.things.list, x) : null;
        const hand = !!on && on.alone !== true;
        if (mover) {
          const dr = drawnOnMove(w, x, t);
          const p = [...(dr?.p ?? x.p)], q = dr?.q ?? x.q;
          const held = hand && t >= on!.steps.touch && dr?.part === "rides";
          const move = moveOf(x, [x.p[0], x.p[1], x.p[2]]);
          // (a plain push off his piles: the stacks the two lists are written on; OLD has the lists off, read by the kind)
          const plain = !!move && move.thingKind === "stack" && ["call", "raise", "bet", "ante"].includes(move.kind) && move.ownBreak === undefined && !move.fromHand;
          rows.push({ x, man: mover, held, plain, p, q, part: dr?.part ?? "none", hold: hand ? on!.steps.holdAt(Math.min(Math.max(t, on!.steps.touch), on!.steps.letGo)) : null });
          now.set(x.id, p);
          if (x.id === CALL && d.mvSince === SINCE && hand) { got.touch = on!.steps.touch; got.letGo = on!.steps.letGo; }
        }
        if (!(hand && t >= on!.steps.touch) && m && x.where === "table" && x.heldBy === null && d.path !== true) lying.push({ man: m[1]!, id: x.id, p: x.p, q: x.q });
      }
      for (const r of rows) {
        const sum = got.men[r.man];
        let deep = 0, inId = "", gap = Infinity;
        if (r.held) {
          for (const o of lying) {
            if (o.man !== r.man) continue;
            const d = inOne(r.p, r.q, o.p, o.q);
            if (d > deep) { deep = d; inId = o.id; }
            if (flatOver(r.p, r.q, o.p, o.q)) gap = Math.min(gap, r.p[1]! - height / 2 - (o.p[1]! + height / 2));
          }
          if (r.plain) {
            sum.held++;
            if (deep > 1e-6) { sum.ticks++; sum.deep = Math.max(sum.deep, deep); }
            const was = before.get(r.x.id);
            if (was) sum.step = Math.max(sum.step, Math.hypot(r.p[0]! - was[0]!, r.p[1]! - was[1]!, r.p[2]! - was[2]!));
          }
        }
        if (r.x.id === CALL && r.x.data.mvSince === SINCE) got.call.set(t, { owner: r.x.owner, where: r.x.where, p: [...r.x.p], drawn: r.p, part: r.part, inId, deep, gap, stamped: true, onWay: r.x.data.path === true });
      }
      if (t >= SINCE && !got.call.has(t)) {
        const x = w.things.list.find((o) => o && o.id === CALL);
        if (x) got.call.set(t, { owner: x.owner, where: x.where, p: [...x.p], drawn: [...x.p], part: "none", inId: "", deep: 0, gap: Infinity, stamped: false, onWay: x.data.path === true });
      }
      before.clear();
      for (const [id, p] of now) before.set(id, p);
      if (w.game.over) break;
    }
    const w = night.engine.world as World;
    got.end = w.things.list.filter((x) => !!x).map((x) => `${x!.id}|${x!.owner}|${x!.where}|${x!.p.map((v) => v.toFixed(6)).join(",")}`).join("\n");
    return got;
  };

  for (const tier of TIERS) {
    it(`${tier}: hand.whole, seed 5, Donnie's call from tick ${SINCE}: with the lists off it is in his lying stacks, with them it is over them; owner, touch, let go, landing and the game's happenings the same`, async () => {
      const seated = await seatMen(tier);
      try {
        const was = await play(seated, true);
        const is = await play(seated, false);
        const landing = (g: Got): { tick: number; p: number[] } => {
          for (let t = g.letGo + 1; t < g.letGo + 400; t++) {
            const c = g.call.get(t);
            // (drawn where the table has it, on no way and in no hand: it lies)
            if (c && c.part !== "rides" && c.part !== "goes") return { tick: t, p: c.drawn };
          }
          return { tick: -1, p: [] };
        };
        const heldOf = (g: Got): { ticks: number; inTicks: number; deep: number; ids: string[]; gap: number; atLetGo: string; first: number } => {
          let ticks = 0, inTicks = 0, deep = 0, gap = Infinity, first = -1;
          const ids = new Set<string>();
          for (let t = g.touch; t <= g.letGo; t++) {
            const c = g.call.get(t);
            if (!c || c.part !== "rides") continue;
            ticks++;
            if (c.deep > 1e-6) { inTicks++; ids.add(c.inId); deep = Math.max(deep, c.deep); if (first < 0) first = t; }
            gap = Math.min(gap, c.gap);
          }
          const last = g.call.get(g.letGo);
          return { ticks, inTicks, deep, ids: [...ids], gap, atLetGo: last && last.deep > 1e-6 ? `${last.inId} ${mm(last.deep)} mm` : "none", first };
        };
        const a = heldOf(was), b = heldOf(is), la = landing(was), lb = landing(is);
        let ownerNot = 0, asideMost = 0, firstOther = -1, stepsOther = 0;
        for (const [t, c] of was.call) {
          const d = is.call.get(t);
          if (!d || d.owner !== c.owner || d.where !== c.where) ownerNot++;
          if (!d) continue;
          asideMost = Math.max(asideMost, Math.hypot(d.drawn[0]! - c.drawn[0]!, d.drawn[2]! - c.drawn[2]!));
          if (Math.abs(d.drawn[1]! - c.drawn[1]!) > 1e-9) { stepsOther++; if (firstOther < 0) firstOther = t; }
        }
        console.log(`PILESTAMP ${tier} the call from ${SINCE} (${CALL}): touch ${was.touch} and ${is.touch}, let go ${was.letGo} and ${is.letGo}; ` +
          `OLD (lists off): ${a.ticks} ticks in his hand, ${a.inTicks} in a lying stack (first ${a.first}), deepest ${mm(a.deep)} mm, in ${a.ids.join(" ")}; at the let go in ${a.atLetGo}; least height over what lies under it ${mm(a.gap)} mm; ` +
          `NEW: ${b.ticks} ticks in his hand, ${b.inTicks} in a lying stack, at the let go in ${b.atLetGo}; least height over what lies under it ${mm(b.gap)} mm; ` +
          `lands OLD tick ${la.tick} at [${la.p.map(mm).join(", ")}], NEW tick ${lb.tick} at [${lb.p.map(mm).join(", ")}]; owner or where not the same on ${ownerNot} ticks; drawn aside of OLD at most ${mm(asideMost)} mm; drawn height other than OLD on ${stepsOther} ticks, first ${firstOther}`);
        for (const man of MEN) console.log(`PILESTAMP ${tier} hand.whole seed 5, ${man}, stacks of plain pushes in his hand: OLD ${was.men[man].held} stack ticks, ${was.men[man].ticks} in a lying stack, deepest ${mm(was.men[man].deep)} mm, longest drawn step ${mm(was.men[man].step)} mm; NEW ${is.men[man].held} stack ticks, ${is.men[man].ticks} in a lying stack, longest drawn step ${mm(is.men[man].step)} mm`);
        // THE OLD PENETRATION (the lists off: the bare giver, as a545ef52b4).
        expect(a.inTicks, `OLD: ticks the call's stack is in a stack that lies on his pile`).toBeGreaterThan(0);
        expect(a.deep * 1000, `OLD: how deep, mm`).toBeGreaterThan(1);
        expect(a.atLetGo, `OLD: let go inside a lying stack`).not.toBe("none");
        expect(a.gap, `OLD: its underside under the top of what lies under it`).toBeLessThan(0);
        // THE NEW CLEARANCE.
        expect(b.inTicks, `NEW: ticks the call's stack is in a stack that lies on his pile`).toBe(0);
        expect(b.atLetGo, `NEW: let go inside a lying stack`).toBe("none");
        expect(b.gap, `NEW: its underside is not under the top of what lies under it, m`).toBeGreaterThanOrEqual(-1e-9);
        // UNCHANGED: the hand's ticks, the owner, the landing, the game.
        expect(is.touch, `the touch's tick`).toBe(was.touch);
        expect(is.letGo, `the let go's tick`).toBe(was.letGo);
        expect(b.ticks, `ticks in his hand`).toBe(a.ticks);
        expect(ownerNot, `ticks the stack's owner or where is not the same`).toBe(0);
        expect(la.tick, `OLD: it lands`).toBeGreaterThan(was.letGo);
        expect(lb.tick, `the tick it lands`).toBe(la.tick);
        expect(lb.p, `the place it lands`).toEqual(la.p);
        expect(asideMost, `the drawn stack aside (x, z) of where it was drawn, m`).toBeLessThan(1e-9);
        expect(is.said, `the game's happenings and their ticks`).toEqual(was.said);
        expect(is.end, `every thing's owner and place at the end`).toBe(was.end);
        if (tier === "rough") {
          // (MEASURED on a545ef52b4, rough, with tests/zz.pintrace: the same hand)
          expect([was.touch, was.letGo, la.tick], `the call's touch, let go and landing ticks`).toEqual([5728, 5752, 5767]);
          expect(la.p.map(mm), `where it lands, mm`).toEqual(["34.6", "755.0", "59.2"]);
        }
        for (const man of MEN) {
          expect(was.men[man].ticks, `${man} OLD: the measure reads, stack ticks in a lying stack over the hand`).toBeGreaterThan(0);
          expect(is.men[man].ticks, `${man} NEW: stack ticks of plain pushes in his hand in a stack that lies on his piles`).toBe(0);
          expect(is.men[man].held, `${man}: stack ticks in his hand`).toBe(was.men[man].held);
          expect(is.men[man].step * 1000, `${man} NEW: the longest drawn step of a stack in his hand, mm (the bar: 60)`).toBeLessThanOrEqual(60);
        }
      } finally {
        seated.leave();
      }
    }, 900_000);
  }
});
