// THE STACKS OF ONE PILE UNDER ONE PAD (the lead's B10027, B10035 and B10049, Dec 17, 2026: "Donnie.12/.14 and
// Vince.12/.14 6-mm overlap in the hand for 25 ticks"; "Proceed independently on the per-pile fix and test for
// 8/7, 7/8, equal, both men and non-keys").
//
// The table takes a push's stacks from the higher of a man's two piles, a tie from pile 0. From fresh piles (8 and
// 7) the first two stacks to go are both pile 0's. The giver (src/scenes/men/reach.ts) counted on the piles taken
// in turn and gave those two different heights for the pad: the stacks rode their own holds and came to one
// height by the let go, one in the other.
//
// 1. THE GIVER ALONE, both tiers, both men, every push he has a clip for (the match of the keys, a call, a raise,
//    a bet, an ante; each variant), 2 to 5 stacks, the piles 8 and 7, 7 and 8, 7 and 7. The moves are made as the
//    table makes them (its order, its `top`, `nth`, `of`). On every tick two stacks of one pile are both in the
//    hand under one grab: their holds are one point (they keep the height they stood apart).
// 2. THE GAME, both tiers: the night of tests/table.release-crossing (seed 7, the player with one stack buys the
//    lighter on its first tick: each man matches the keys with FIVE from fresh piles, 8 and 7), and the night of
//    the FOUR (the lighter bought at the ante: the piles 7 and 7, taken in turn, the control). On every tick from
//    a man's "keys_matched" to after his let go, as the table draws them: no two stacks of his match that his hand
//    has are in one another. What is NOT asserted is printed as measured: the stacks under the felt's top.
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
import { kindOf } from "../src/scenes/table/kinds";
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
    it(`${tier}: the giver alone, 8 and 7, 7 and 8, 7 and 7, both men, the keys' match and the other pushes`, async () => {
      const seated = await seatMen(tier);
      try {
        const lines: string[] = [];
        const far: string[] = [];
        for (const man of MEN) {
          let keys = 0, others = 0;
          for (const push of PUSHES) for (let variant = 0; variant < 4; variant++) {
            if (!seated.reach[man].giver(pushOf(man, push.action, push.kind, variant, [7, 7], 1)[0]!)) continue;
            if (push.keys) keys++; else others++;
            for (const piles of PILES) for (let of = 2; of <= 5; of++) {
              const moves = pushOf(man, push.action, push.kind, variant, piles, of);
              const steps = moves.map((m) => seated.reach[man].giver(m));
              const name = `${man} ${push.action}.${variant} ${piles[0]} and ${piles[1]}, ${of} stacks`;
              let pairs = 0, ticks = 0, apartMost = 0;
              for (let a = 0; a < of; a++) for (let b = a + 1; b < of; b++) {
                const A = steps[a], B = steps[b];
                expect(A, `${name}: steps for nth ${a}`).not.toBeNull();
                expect(B, `${name}: steps for nth ${b}`).not.toBeNull();
                // One pile and one grab: the same touch and let go.
                if (moves[a]!.pile !== moves[b]!.pile || A!.touch !== B!.touch || A!.letGo !== B!.letGo) continue;
                pairs++;
                for (let t = A!.touch; t <= A!.letGo; t++) {
                  const ha = A!.holdAt(t), hb = B!.holdAt(t);
                  apartMost = Math.max(apartMost, Math.hypot(ha[0] - hb[0], ha[1] - hb[1], ha[2] - hb[2]));
                  ticks++;
                }
              }
              lines.push(`${name}: ${pairs} pairs, ${ticks} ticks, holds apart at most ${mm(apartMost)} mm`);
              if (apartMost * 1000 > 0.05) far.push(`${name}: ${mm(apartMost)} mm`);
            }
          }
          expect(keys, `${man}: the keys' match has a clip`).toBeGreaterThanOrEqual(1);
          expect(others, `${man}: other pushes with a clip`).toBeGreaterThanOrEqual(3);
        }
        console.log(`PILEWAD ${tier} giver: ${lines.length} pushes read, ${far.length} with the holds of two stacks of one pile in one grab apart` +
          (far.length ? `: ${[...new Set(far.map((l) => l.replace(/^(\S+) .* (\d and \d), (\d) stacks.*$/, "$1 $2 of $3")))].join("; ")}` : ""));
        // One hold: they keep the 6.0 mm they stood apart.
        expect(far, `two stacks of one pile in one grab, their holds apart by more than 0.05 mm (${lines.length} pushes read)`).toEqual([]);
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
            `MEASURED, not asserted, under the felt's top: ${f ? `${f.ticks} stack ticks, deepest ${mm(f.deep)} mm` : "none"}`);
        }
        for (const man of MEN) {
          expect(open.has(man), `${man}: he matched the keys`).toBe(true);
          expect((stamps.get(man) ?? "").split(" ").length, `${man}: stacks of his match`).toBe(five ? 5 : 4);
          expect(held.get(man) ?? 0, `${man}: stack ticks in his hand`).toBeGreaterThanOrEqual((five ? 5 : 4) * 20);
          const p = through.get(man);
          expect(p ? `${p.ticks} pair ticks (+${p.first}..+${p.last}), deepest ${mm(p.deep)} mm: ${[...p.ids].join(" ")}` : "none", `${man}: two stacks of his match in one another while his hand has both`).toBe("none");
        }
      } finally {
        seated.leave();
      }
    }, 600_000);
  }
});
