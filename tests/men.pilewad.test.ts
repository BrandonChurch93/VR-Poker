// THE STACKS OF ONE PILE UNDER ONE PAD (the lead's B10027, B10035 and B10049, Dec 17, 2026: "Donnie.12/.14 and
// Vince.12/.14 6-mm overlap in the hand for 25 ticks"; "Proceed independently on the per-pile fix and test for
// 8/7, 7/8, equal, both men and non-keys").
//
// The table takes a push's stacks from the higher of a man's two piles, a tie from pile 0. From fresh piles (8 and
// 7) the first two stacks to go are both pile 0's. The giver (src/scenes/men/reach.ts) counted on the piles taken
// in turn and gave those two different heights for the pad: the stacks rode their own holds and came to one
// height by the let go, one in the other.
//
// And the lead's B10053 (Dec 17, 2026): "fix the regression under Donnie's lowest bundle in the actual grip; use
// pad lift for all of a three-bundle hold while matching release and landing with table. Do not trade one overlap
// for another. Both seats, 8/7 7/8 7/7, controls for 1-4, keys and ordinary". The clips' push poses have the pad
// one stack over the felt: the lower stacks of a wad came down under the felt's top. The hand now comes down no
// further than where the wad's lowest stack lies on the felt (reach.ts, `wadLift`), the body and the hold alike.
//
// 1. THE GIVER AND THE NAMER, no game: both tiers, both men, every push he has a clip for (the match of the keys,
//    a call, a raise, a bet, an ante; each variant), 1 to 5 stacks, the piles 8 and 7, 7 and 8, 7 and 7. The moves
//    are made as the table makes them (its order, its `top`, `nth`, `of`) and lie stamped in a made world, which
//    the namer reads. (a) The giver: two stacks of one pile under one grab have one hold. (b) With the namer's
//    hold, as the table rides a stack on it: no stack is under the felt's top on any tick in the hand; (c) two of
//    one pile keep the height they stood apart; (d) where no pile gives a grab two stacks the namer names
//    nothing (the control: such a push is as it was). (b) is of the stacks of a wad; the one stack a pile gives
//    a grab, which the clip's own pose brings under the felt's top, is printed as measured, not asserted.
// 2. THE GAME, both tiers, the two bodies drawn: the night of tests/table.release-crossing (seed 7, the player
//    with one stack buys the lighter on its first tick: each man matches the keys with FIVE from fresh piles, 8
//    and 7), and the night of the FOUR (the lighter bought at the ante: the piles 7 and 7, taken in turn). On
//    every tick from a man's "keys_matched" to after his let go, as the table draws them: no two stacks of his
//    match that his hand has are in one another; none is under the felt's top; a finger tip of his is within
//    30 mm of each (the bar of the men's other pushes). Printed as measured, not asserted: his skin's points
//    inside the stacks he holds (the box's half height, 3.0 mm, is the deepest this measure reads).
// MEASURED in Node; a real headset: UNKNOWN. Ticks are counted; nothing waits on wall time.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import type { World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { REACH } from "../src/scenes/men/reach";
import type { HandMove } from "../src/scenes/table/handsteps";
import { kindOf, qLying } from "../src/scenes/table/kinds";
import { moneySpots, TABLE } from "../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen } from "./men.reach.helpers";

/** The skin's points of a man's two hands, in the room, as drawn: all of them and the finger tips'. */
const skinOf = (root: THREE.Object3D): (() => { all: THREE.Vector3[]; tips: THREE.Vector3[] }) => {
  const pads: { mesh: THREE.SkinnedMesh; i: number; tip: boolean }[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.SkinnedMesh;
    if (!mesh.isSkinnedMesh) return;
    const indices = mesh.geometry.getAttribute("skinIndex");
    const weights = mesh.geometry.getAttribute("skinWeight");
    for (let i = 0; i < indices.count; i++) {
      let best = 0;
      for (let j = 1; j < 4; j++) if (weights.getComponent(i, j) > weights.getComponent(i, best)) best = j;
      const m = /^(?:(?:thumb|index|middle|ring|little|pinky)_([123])|hand)_([RL])$/.exec(mesh.skeleton.bones[indices.getComponent(i, best)]!.name);
      if (m) pads.push({ mesh, i, tip: m[1] === "3" });
    }
  });
  const skeletons = new Set(pads.map((p) => p.mesh.skeleton));
  return () => {
    for (const skeleton of skeletons) skeleton.update();
    const all = pads.map(({ mesh, i }) => mesh.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(mesh.matrixWorld));
    return { all, tips: all.filter((_, n) => pads[n]!.tip) };
  };
};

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

/** The stacks of one push as the table takes them: from the higher pile, a tie from pile 0; `top` the first's. */
const pushOf = (man: Man, action: string, kind: HandMove["kind"], variant: number, piles: readonly [number, number], of: number): (HandMove & { pile: number })[] => {
  const spots = moneySpots(man).stacks;
  const left = [piles[0], piles[1]];
  const out: (HandMove & { pile: number })[] = [];
  for (let nth = 0; nth < of; nth++) {
    const pile = left[0]! >= left[1]! ? 0 : 1;
    const at = spots[pile]!.at;
    const from: [number, number, number] = [at[0], TABLE.feltY + REACH.stackM * (left[pile]! - 0.5), at[1]];
    left[pile]!--;
    out.push({
      seat: man, kind, thing: `stack.test.${nth}`, thingKind: "stack", first: 1000, nth, of, from, to: [0, TABLE.feltY + 0.003, 0],
      action, variant, actionSince: 1000, actionUntil: 1400, args: [], cutAt: null, pile,
    } as unknown as HandMove & { pile: number });
  }
  for (const m of out) (m as { top?: unknown }).top = [...out[0]!.from];
  return out;
};

describe("the stacks of one pile under one pad", () => {
  for (const tier of TIERS) {
    it(`${tier}: the giver and the namer, 8 and 7, 7 and 8, 7 and 7, 1 to 5 stacks, both men, the keys' match and the other pushes`, async () => {
      const seated = await seatMen(tier);
      try {
        let read = 0, named = 0, liftMost = 0;
        const far: string[] = [], under: string[] = [], lone: string[] = [], closer: string[] = [], control: string[] = [], inLying: string[] = [];
        let bareIn = 0, clear = 0, bare = 0;
        const loneBare: string[] = [];
        for (const man of MEN) {
          let keys = 0, others = 0;
          const { giver, namer } = seated.reach[man];
          for (const push of PUSHES) for (let variant = 0; variant < 4; variant++) {
            if (!giver(pushOf(man, push.action, push.kind, variant, [7, 7], 1)[0]!)) continue;
            if (push.keys) keys++; else others++;
            for (const piles of [...PILES, BARE]) for (let of = 1; of <= (piles === BARE ? 1 : 5); of++) {
              const moves = pushOf(man, push.action, push.kind, variant, piles, of);
              const name = `${man} ${push.action}.${variant} ${piles[0]} and ${piles[1]}, ${of} stacks`;
              const short = `${man} ${push.keys ? "keys" : "ordinary"} ${piles[0]} and ${piles[1]} of ${of}`;
              read++;
              // The made world: the move's stacks, stamped as the table stamps them.
              const spots = moneySpots(man).stacks;
              const turned = (pile: number) => qLying(spots[pile]!.yaw);
              // What the push leaves on his two piles.
              const lying: { id: string; kind: string; owner: Man; heldBy: null; where: string; p: number[]; q: number[]; data: Record<string, unknown> }[] = [];
              for (const pile of [0, 1]) for (let n = 0; n < piles[pile]! - moves.filter((m) => m.pile === pile).length; n++) {
                lying.push({ id: `stack.${man}.lying.${pile}.${n}`, kind: "stack", owner: man, heldBy: null, where: "table", p: [spots[pile]!.at[0], TABLE.feltY + REACH.stackM * (n + 0.5), spots[pile]!.at[1]], q: [...turned(pile)], data: { spot: "pile", pile } });
              }
              const list = moves.map((m) => ({
                id: m.thing, kind: "stack", owner: man, heldBy: null, where: "table", p: [...m.from], q: [...turned(m.pile)],
                data: { mvSeat: man, mvKind: m.kind, mvFirst: m.first, mvSince: m.actionSince, mvAction: m.action, mvVariant: m.variant, mvNth: m.nth, mvOf: m.of, mvFx: m.from[0], mvFy: m.from[1], mvFz: m.from[2], mvTx: moves[0]!.from[0], mvTy: moves[0]!.from[1], mvTz: moves[0]!.from[2] },
              }));
              const world = { tick: 1000, things: { list: [...list, ...lying] }, men: {} } as never;
              const own = moves.map((m) => giver(m));
              own.forEach((o, n) => expect(o, `${name}: the giver's steps for nth ${n}`).not.toBeNull());
              const names = moves.map((m) => namer(m, 1000, world));
              // The hold the table rides the stack on: the namer's where it names one, else the giver's.
              const hold = moves.map((_, n) => {
                const a = names[n];
                return a !== null && typeof a === "object" && a.holdAt ? a.holdAt.bind(a) : own[n]!.holdAt;
              });
              const sameGrab = (a: number, b: number): boolean => own[a]!.touch === own[b]!.touch && own[a]!.letGo === own[b]!.letGo;
              // Does a pile give a grab two stacks?
              let wad = false;
              for (let a = 0; a < of; a++) for (let b = a + 1; b < of; b++) if (moves[a]!.pile === moves[b]!.pile && sameGrab(a, b)) wad = true;
              if (names.some((a) => a !== null)) named++;
              const rideY = (n: number, t: number): number => moves[n]!.from[1] + hold[n]!(t)[1] - hold[n]!(own[n]!.touch)[1];
              // (e) A stack in his hand in a stack that lies on his piles (what the push leaves, and the stacks a
              // later grab of it has not yet touched): on the hold the table rides it on, and on the giver's alone.
              const deepIn = (by: (n: number) => (t: number) => readonly number[]): { deep: number; ticks: number } => {
                let deep = 0, ticks = 0;
                for (let a = 0; a < of; a++) for (let t = own[a]!.touch; t <= own[a]!.letGo; t++) {
                  const h = by(a)(t), h0 = by(a)(own[a]!.touch);
                  const at = new THREE.Vector3(moves[a]!.from[0] + h[0]! - h0[0]!, moves[a]!.from[1] + h[1]! - h0[1]!, moves[a]!.from[2] + h[2]! - h0[2]!);
                  const qa = new THREE.Quaternion(...turned(moves[a]!.pile));
                  let worst = 0;
                  const against = (p: readonly number[], q: readonly number[]): void => {
                    const b = new THREE.Vector3(p[0], p[1], p[2]), qb = new THREE.Quaternion(q[0], q[1], q[2], q[3]);
                    worst = Math.max(worst, boxes(at, qa, b, qb), boxes(b, qb, at, qa));
                  };
                  for (const o of lying) against(o.p, o.q);
                  for (let b = 0; b < of; b++) if (b !== a && t < own[b]!.touch) against(moves[b]!.from, turned(moves[b]!.pile));
                  if (worst > 1e-6) ticks++;
                  deep = Math.max(deep, worst);
                }
                return { deep, ticks };
              };
              const ridden = deepIn((n) => hold[n]!), alone = deepIn((n) => own[n]!.holdAt);
              if (ridden.ticks) inLying.push(`${short}: ${push.action}.${variant}, ${ridden.ticks} stack ticks, deepest ${mm(ridden.deep)} mm`);
              if (alone.ticks) bareIn++;
              // (d) The control: with no wad and nothing in the giver's own way, the namer names nothing.
              if (!wad && !alone.ticks) {
                clear++;
                if (piles === BARE) bare++;
                if (names.some((a) => a !== null)) control.push(`${name}: no pile gives a grab two stacks, nothing lies in the giver's way, and the namer names ${JSON.stringify(names.map((a) => a === null ? null : typeof a))}`);
              }
              for (let a = 0; a < of; a++) {
                let low = Infinity;
                for (let t = own[a]!.touch; t <= own[a]!.letGo; t++) {
                  low = Math.min(low, rideY(a, t) - REACH.stackM / 2 - TABLE.feltY);
                  liftMost = Math.max(liftMost, hold[a]!(t)[1] - own[a]!.holdAt(t)[1]);
                }
                // (a stack of a wad: asserted. The one stack its pile gives the grab is under its pad as the clip's
                // own pose has it, this change's only where the hand stands higher for the other pile: printed.)
                const inWad = moves.some((m, b) => b !== a && sameGrab(a, b) && m.pile === moves[a]!.pile);
                if (low < -0.00005) (inWad ? under : piles === BARE ? loneBare : lone).push(`${short}: ${push.action}.${variant} nth ${a} ${mm(-low)} mm under`);
                for (let b = a + 1; b < of; b++) {
                  if (moves[a]!.pile !== moves[b]!.pile || !sameGrab(a, b)) continue;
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
        console.log(`PILEWAD ${tier} giver and namer: ${read} pushes read, the namer names a hold on ${named}, the hold at most ${mm(liftMost)} mm over the giver's; ` +
          `(a) one pile's stacks on different holds: ${far.length}${far.length ? ` (${kinds(far)})` : ""}; (b) stacks under the felt's top: ${under.length}${under.length ? ` (${kinds(under)})` : ""}; ` +
          `(c) two of one pile closer than ${mm(REACH.stackM)} mm: ${closer.length}; (d) pushes with no wad and nothing in the giver's way: ${clear} (${bare} of his one stack on the felt), named of them: ${control.length}; ` +
          `(e) pushes with a stack in his hand in one that lies on his piles: ${inLying.length} (on the giver's hold alone: ${bareIn})${inLying.length ? ` (${kinds(inLying)})` : ""}; ` +
          `MEASURED, not asserted, the one stack of its pile in a grab under the felt's top (the clip's own pose): ${lone.length}${lone.length ? ` (${[...new Set(lone.map((l) => l.split(": ")[1]!.replace(/ nth \d+/, "")))].join("; ")})` : ""}; his one stack on the felt (nothing under it, the giver's own hold) under the felt's top: ${loneBare.length}${loneBare.length ? ` (${[...new Set(loneBare.map((l) => l.split(": ")[1]!.replace(/ nth \d+/, "")))].join("; ")})` : ""}`);
        expect(far, `(a) two stacks of one pile in one grab, the giver's holds apart by more than 0.05 mm (${read} pushes read)`).toEqual([]);
        expect(under, `(b) a stack under the felt's top in his hand (${read} pushes read)`).toEqual([]);
        expect(closer, `(c) two stacks of one pile in one grab closer in height than they stood`).toEqual([]);
        expect(control, `(d) the control: a push with no wad and nothing in its way is the giver's own`).toEqual([]);
        expect(bare, `(d) the control is read: his one stack on the felt, both men, every push with a clip`).toBeGreaterThanOrEqual(8);
        expect(inLying, `(e) a stack in his hand in a stack that lies on his piles (${read} pushes read)`).toEqual([]);
      } finally {
        seated.leave();
      }
    }, 300_000);
  }

  // The first hand's cards as tests/engine.keys-endings.test.ts stacks them.
  const RANKS: Record<string, Card["rank"]> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14 };
  const cards = (text: string): Card[] => text.trim().split(/\s+/).map((c) => ({ rank: RANKS[c[0]!]!, suit: c[1]!.toLowerCase() as Card["suit"] }));
  const HANDS = { Donnie: cards("AS KS QS JS TS"), You: cards("2C 4D 6H 8S 9C"), Vince: cards("3C 5D 7H 9S TC"), Sal: cards("2D 4H 6S 8C TD") };
  const DECK = ((): Card[] => {
    const first: Card[] = [];
    for (let i = 0; i < 5; i++) for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) first.push(HANDS[seat][i]!);
    const used = new Set(first.map((c) => `${c.rank}${c.suit}`));
    return [...first, ...freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`))];
  })();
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
  const SPAN = 110;

  for (const tier of TIERS) for (const which of ["five from 8 and 7", "four from 7 and 7"] as const) {
    it(`${tier}: the game, the keys matched with ${which}: no two stacks in his hand are in one another`, async () => {
      const seated = await seatMen(tier);
      try {
        await readTheList();
        const cfg = structuredClone(config);
        cfg.game.startMoney = 10; cfg.game.startRolls = 0; cfg.game.startStacks = 1;
        const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => DECK });
        const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: false });
        const w = engine.world as World;
        const five = which === "five from 8 and 7";
        if (five) engine.setSource(scriptedSource([{ tick: w.tick + 1, presses: ["shop.buy:lighter"] }], cfg));
        const open = new Map<Man, number>();
        const stamps = new Map<Man, string>();
        const through = new Map<Man, { ticks: number; first: number; last: number; deep: number; ids: Set<string> }>();
        const held = new Map<Man, number>();
        const felt = new Map<Man, { ticks: number; deep: number }>();
        const skin = new Map<Man, { ticks: number; points: number }>();
        const tipFar = new Map<Man, number>();
        const skins = { Donnie: skinOf(seated.men.Donnie.root), Vince: skinOf(seated.men.Vince.root) };
        let bought = false, end = Infinity;
        for (let i = 0; i < 40000 && !w.game.over && w.tick < end; i++) {
          engine.step(1);
          const t = w.tick;
          if (!five && !bought && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
            bought = true;
            engine.setSource(scriptedSource([{ tick: t + 1, presses: ["shop.buy:lighter"] }], cfg));
          }
          for (const e of w.game.happenings as unknown as { kind: string; man?: string }[]) {
            if (e.kind === "keys_offered") { w.hands.autoplay = false; engine.setSource(scriptedSource([{ tick: t + 10, moves: [{ do: "stake_keys" }] }], cfg)); }
            if (e.kind === "keys_staked") w.hands.autoplay = true;
            if (e.kind === "keys_matched" && (e.man === "Donnie" || e.man === "Vince")) { open.set(e.man, t); end = t + SPAN + 2; }
          }
          for (const [man, at0] of open) {
            if (t > at0 + SPAN) continue;
            const mine = w.things.list.filter((x) => x && x.data.mvSeat === man && x.data.mvFirst === at0 && x.kind === "stack").sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
            if (!stamps.has(man) && mine.length) stamps.set(man, mine.map((x) => `${x.id.split(".").pop()}@${mm(Number(x.data.mvFy))}`).join(" "));
            const got = mine.map((x) => {
              const on = stepsOnMove(w.things.list, x);
              const d = drawnOnMove(w, x, t);
              return { x, held: !!on && on.alone !== true && t >= on.steps.touch && t <= on.steps.letGo, at: new THREE.Vector3(...(d?.p ?? x.p)), turn: new THREE.Quaternion(...(d?.q ?? x.q)) };
            });
            if (got.some((g) => g.held)) {
              const body = seated.men[man];
              body.drawAt(w, t);
              body.root.updateMatrixWorld(true);
              const { all, tips } = skins[man]();
              let points = 0;
              for (const g of got) {
                if (!g.held) continue;
                const back = g.turn.clone().invert();
                for (const v of all) {
                  const l = v.clone().sub(g.at).applyQuaternion(back);
                  if (Math.min(width / 2 - Math.abs(l.x), height / 2 - Math.abs(l.y), depth / 2 - Math.abs(l.z)) > 1e-9) points++;
                }
                // The nearest finger tip's skin to the stack's box.
                let near = Infinity;
                for (const v of tips) {
                  const l = v.clone().sub(g.at).applyQuaternion(back);
                  near = Math.min(near, Math.hypot(Math.max(0, Math.abs(l.x) - width / 2), Math.max(0, Math.abs(l.y) - height / 2), Math.max(0, Math.abs(l.z) - depth / 2)));
                }
                tipFar.set(man, Math.max(tipFar.get(man) ?? 0, near));
              }
              if (points) { const k = skin.get(man) ?? { ticks: 0, points: 0 }; k.ticks++; k.points = Math.max(k.points, points); skin.set(man, k); }
            }
            for (const g of got) {
              if (!g.held) continue;
              held.set(man, (held.get(man) ?? 0) + 1);
              const under = TABLE.feltY - (g.at.y - height / 2);
              if (under > 1e-4) { const f = felt.get(man) ?? { ticks: 0, deep: 0 }; f.ticks++; f.deep = Math.max(f.deep, under); felt.set(man, f); }
            }
            for (let a = 0; a < got.length; a++) for (let b = a + 1; b < got.length; b++) {
              const A = got[a]!, B = got[b]!;
              if (!A.held || !B.held) continue;
              const deep = Math.max(boxes(A.at, A.turn, B.at, B.turn), boxes(B.at, B.turn, A.at, A.turn));
              if (deep <= 1e-6) continue;
              const p = through.get(man) ?? { ticks: 0, first: t - at0, last: 0, deep: 0, ids: new Set<string>() };
              p.ticks++; p.last = t - at0; p.deep = Math.max(p.deep, deep); p.ids.add(`${A.x.id}/${B.x.id}`);
              through.set(man, p);
            }
          }
        }
        for (const man of MEN) {
          const p = through.get(man), f = felt.get(man);
          console.log(`PILEWAD ${tier} game, ${which}, ${man}: keys_matched ${open.get(man)}, stacks ${stamps.get(man)}; stack ticks in his hand ${held.get(man) ?? 0}; ` +
            `two in one another: ${p ? `${p.ticks} pair ticks (+${p.first}..+${p.last}), deepest ${mm(p.deep)} mm, ${[...p.ids].join(" ")}` : "none"}; ` +
            `under the felt's top: ${f ? `${f.ticks} stack ticks, deepest ${mm(f.deep)} mm` : "none"}; the furthest a stack in his hand is from a finger tip ${mm(tipFar.get(man) ?? NaN)} mm; ` +
            `MEASURED, not asserted, his skin inside stacks he holds: ${skin.get(man) ? `${skin.get(man)!.ticks} ticks, at most ${skin.get(man)!.points} points on a tick` : "none"}`);
        }
        for (const man of MEN) {
          expect(open.has(man), `${man}: he matched the keys`).toBe(true);
          expect((stamps.get(man) ?? "").split(" ").length, `${man}: stacks of his match`).toBe(five ? 5 : 4);
          expect(held.get(man) ?? 0, `${man}: stack ticks in his hand`).toBeGreaterThanOrEqual((five ? 5 : 4) * 20);
          const p = through.get(man);
          expect(p ? `${p.ticks} pair ticks (+${p.first}..+${p.last}), deepest ${mm(p.deep)} mm: ${[...p.ids].join(" ")}` : "none", `${man}: two stacks of his match in one another while his hand has both`).toBe("none");
          const f = felt.get(man);
          expect(f ? `${f.ticks} stack ticks, deepest ${mm(f.deep)} mm` : "none", `${man}: stacks of his match under the felt's top while his hand has them`).toBe("none");
          expect((tipFar.get(man) ?? Infinity) * 1000, `${man}: the furthest a stack in his hand is from a finger tip's skin, mm`).toBeLessThanOrEqual(30);
        }
      } finally {
        seated.leave();
      }
    }, 600_000);
  }
});
