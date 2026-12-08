// A MONEY MOVE THAT CUTS A SIP IS JOINED ON THE STEP THE GLASS STANDS (the lead's B3128 and B3129, Dec 7, 2026: "Split
// the way home by ticks (until the glass stands on the table; from there to rest) and give him the tick the glass
// stands, so that a money move after a cut sip can start from there and not from rest. The sip's side is yours, the
// money hand's his"). A TRIAL of the holds' builder, agreed with the men's builder 8:19 PM MT that day.
//
// Before it, every cutter but his rest waited the sip's whole way home (`wayHomeOf`, src/scenes/men/sip.ts): the
// clip's own steps until the glass stands, then the walk away from it (OUT_MOST_STEPS = 11 at the most, B2623 (1)).
// COMPUTED on the men's builder's ef31785a from `wayHomeOf` and each man's sips: Vince's longest way 22 drawn steps
// = 88 ticks, of them 11 steps = 44 ticks until the glass stands and 11 = 44 after it; Donnie's 15 = 60 ticks (36
// and 24), 14 = 56 (36 and 20), 15 = 60 (36 and 24). The men's builder's count (his mail of 8:01 PM): the growth
// of the stacks' lateness is that way alone, 84 of Vince's 152 ticks and 60 of Donnie's 96.
//
// THE ROW. With the glass in the hand at the cut (grab < c < back, c the sip's step on the drawn step before the
// cut), a cutter whose clip the reach takes to his money (a clip with a row in src/scenes/men/pushsteps.ts, read
// through the Book as the drawer reads it: `ownStepOf(name, 0)` is not null) is drawn late by the steps until the
// glass stands and MONEY_OUT_STEPS of the walk away after it (B3136 (3); 0 put the hand through the glass, see
// sip.ts) and no more: c - grab going back down (c < top), back - max(c, lowers) going on. Every other cutter
// of the game and every reaction, and a money move that cuts where the glass is not in the hand, is late by the
// whole way as before. The counts here are written out by hand, not read from `wayToStandOf`, so the row holds
// the function too. What this row does NOT hold: that the hand so freed does not pass through the standing glass,
// and that every drawn wrist step stays inside 60 mm; those are tests/men.sipcuts, tests/men.sipcuthome,
// tests/men.farwrists and the whole-degree read, each read on the trial before it is named.
import { describe, expect, it } from "vitest";
import type { ManState } from "../src/core/world";
import * as donnie from "../src/scenes/donnie/built/played";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";
import { MONEY_OUT_STEPS, OUT_MOST_STEPS, wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import * as vince from "../src/scenes/vince/built/played";

type Played = typeof vince;
const MEN = [
  { who: "Vince", played: vince as Played },
  { who: "Donnie", played: donnie as unknown as Played },
] as const;
const K = 4;
const T0 = 4000;
interface Start { action: string; variant: number; since: number; line: null; lineSince: number }
const startOf = (action: string, variant: number, since: number): Start => ({ action, variant, since, line: null, lineSince: 0 });
const REST = startOf("idle", 0, T0 - 400);

const sipsOf = (P: Played): { variant: number; name: string }[] => {
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  return sips;
};
/** Every clip of an action that can cut a sip: kind "game" and kind "react". */
const cuttersOf = (P: Played): { action: string; variant: number; name: string; pushes: boolean }[] => {
  const out: { action: string; variant: number; name: string; pushes: boolean }[] = [];
  for (const action of Object.keys(P.PART_OF)) {
    const kind = (ACTIONS as Record<string, { kind: string } | undefined>)[action]?.kind;
    if (kind !== "game" && kind !== "react") continue;
    for (let v = 0; v < 4; v++) {
      const p = P.playedFor(action, v, P.CLIP_NAMES);
      if (!p.name || out.some((o) => o.name === p.name)) continue;
      out.push({ action, variant: v, name: p.name, pushes: PUSH_STEPS[p.name] !== undefined });
    }
  }
  return out;
};
const rowOf = (P: Played, name: string): SipRow => (P.SIPS as Record<string, SipRow>)[name]!;
/** The drawn steps until the glass stands, the glass in the hand at the cut; null where it is not. Written out, not read from src. */
const untilStands = (row: SipRow, c: number): number | null => {
  if (!(c > row.grab && c < row.back)) return null;
  return c < row.top ? c - row.grab : row.back - Math.max(c, row.lowers);
};
/** The ticks the cutter's clip is drawn late, as the reach reads it (`lateOfStart`), the sip begun at T0 from his rest and cut after its step `c`. */
const lateOf = (P: Played, sip: { variant: number; name: string }, c: number, cutter: { action: string; variant: number; name: string }): number | null => {
  const since = T0 + (c + 1) * K;
  const sipStart = startOf("sip", sip.variant, T0);
  const s = {
    action: cutter.action,
    variant: cutter.variant,
    actionSince: since,
    actionUntil: since + (P.CLIP_STEPS[cutter.name] ?? 0) * K,
    before: sipStart,
    befores: [sipStart, REST],
    cut: true,
    cutOf: sipStart,
    lineId: null,
    lastLineId: null,
    lineSince: 0,
    lineAtStart: null,
    lineSinceAtStart: 0,
    carried: [],
    busyUntil: null,
  } as unknown as ManState;
  return P.lateOfStart(s, since, K, P.CLIP_NAMES);
};

interface Read { cuts: number; wrong: string[]; mostTicks: number; mostAt: string }
const read = (who: (typeof MEN)[number], want: "money, the glass in the hand" | "money, the glass not in the hand" | "any other cutter"): Read => {
  const P = who.played;
  const out: Read = { cuts: 0, wrong: [], mostTicks: 0, mostAt: "" };
  for (const sip of sipsOf(P)) {
    const row = rowOf(P, sip.name);
    for (const cutter of cuttersOf(P)) {
      for (let c = 0; c < row.steps - 1; c++) {
        const stands = untilStands(row, c);
        const kind = !cutter.pushes ? "any other cutter" : stands !== null ? "money, the glass in the hand" : "money, the glass not in the hand";
        if (kind !== want) continue;
        const whole = (wayHomeOf(row, c) ?? []).length;
        // the steps until the glass stands, then MONEY_OUT_STEPS of the walk away, or what the whole way has of it
        const steps = kind === "money, the glass in the hand" ? stands! + Math.min(MONEY_OUT_STEPS, whole - stands!) : whole;
        const late = lateOf(P, sip, c, cutter);
        out.cuts += 1;
        const at = `${sip.name} cut after step ${c} by ${cutter.name}`;
        if (late !== steps * K) out.wrong.push(`${at}: late ${late} ticks, the row's ${steps * K}`);
        if (late !== null && late > out.mostTicks) { out.mostTicks = late; out.mostAt = at; }
      }
    }
  }
  return out;
};

describe("a money move that cuts a sip is joined on the step the glass stands (B3128, B3129; a trial)", () => {
  it("the men's files have sips, push clips and other cutters to read, and the walk away from the glass is 11 steps at the most", () => {
    expect(OUT_MOST_STEPS).toBe(11);
    for (const who of MEN) {
      const P = who.played;
      const cutters = cuttersOf(P);
      expect(sipsOf(P).length, who.who).toBeGreaterThanOrEqual(2);
      expect(cutters.filter((c) => c.pushes).length, who.who).toBeGreaterThanOrEqual(3);
      expect(cutters.filter((c) => !c.pushes).length, who.who).toBeGreaterThanOrEqual(3);
      // the Book tells a push clip as this file does
      for (const c of cutters) expect(P.BOOK.ownStepOf?.(c.name, 0) !== null && P.BOOK.ownStepOf?.(c.name, 0) !== undefined, c.name).toBe(c.pushes);
    }
  });
  for (const who of MEN) {
    it(`${who.who}: a money move that cuts a sip with the glass in his hand is drawn late by the steps until the glass stands, MONEY_OUT_STEPS of the walk away, and no more`, () => {
      const r = read(who, "money, the glass in the hand");
      console.log(`${who.who}: money moves cutting a sip with the glass in the hand: ${r.cuts} cuts read, ${r.wrong.length} not late by the steps until the glass stands; the latest ${r.mostTicks} ticks (${r.mostAt})${r.wrong.length ? `; the first: ${r.wrong[0]}` : ""}`);
      expect(r.cuts).toBeGreaterThan(100);
      expect(r.wrong.length, r.wrong.slice(0, 3).join(" | ")).toBe(0);
    });
    it(`${who.who}: a money move that cuts a sip where the glass is not in his hand is late by the sip's whole way, as before`, () => {
      const r = read(who, "money, the glass not in the hand");
      console.log(`${who.who}: money moves cutting a sip with the glass not in the hand: ${r.cuts} cuts read, ${r.wrong.length} not late by the whole way; the latest ${r.mostTicks} ticks (${r.mostAt})`);
      expect(r.cuts).toBeGreaterThan(50);
      expect(r.wrong.length, r.wrong.slice(0, 3).join(" | ")).toBe(0);
    });
    it(`${who.who}: every other cutter of the game and every reaction is late by the sip's whole way, as before`, () => {
      const r = read(who, "any other cutter");
      console.log(`${who.who}: other cutters: ${r.cuts} cuts read, ${r.wrong.length} not late by the whole way; the latest ${r.mostTicks} ticks (${r.mostAt})`);
      expect(r.cuts).toBeGreaterThan(100);
      expect(r.wrong.length, r.wrong.slice(0, 3).join(" | ")).toBe(0);
    });
  }
});
