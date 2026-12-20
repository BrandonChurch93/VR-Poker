// THE HAND AGAINST HIS STANDING GLASS WHEN ANOTHER ACTION CUTS A SIP (the lead's B2577 (3) and B2590, Dec 7, 2026:
// "the row first (the unit count for his own actions, in the reader of record, local while it fails)").
//
// MEASURED by the holds' builder on the nights (seeds 2, 1987 and 3, Donnie, rough, lines from the list): his right
// hand more than 2 mm inside his standing glass on 20 ticks, every one in the drawn steps after "laugh" or "lean
// back" cut a sip (seed 1987 tick 56344: 28.5 mm, the second drawn step after the sip's step `back`). The hand
// walks the sip's own steps to the glass's place and no further (`wayHomeOf`, src/scenes/men/sip.ts), the glass is
// let go there, and the action's poses are mixed in from the hand still closed round it.
//
// The nights hold three such cuts in three seeds, so the bar is read on every cut there can be: the reader of
// record, `npx tsx src/scenes/men/sipyaw.tool.ts --cuts --write`, cuts every sip after each of its steps by every
// action of the list and each variant, at the look nearest a shoulders' yaw of 0, and reads 24 drawn steps after
// each cut (src/scenes/men/sipcuts.rows.json, held to the tree by `--cuts --check`). These rows read the file and
// walk nothing.
//
// The bar (B1161): 0 cuts with a point of the hand more than 2 mm inside the glass, its wall or its hollow, for the
// actions that can cut a sip: kind "game" and kind "react" (src/scenes/sal/puppet/system.ts: a start "by the game,
// by a reaction, by a line of his"). His idle business starts only when he is free; its count is in the file and is
// printed by the tool, apart, and has no row here.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import type { Drawn } from "../src/scenes/men/drawn";
import { holdsGlassAt } from "../src/scenes/men/holds";
import { wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { ACTIONS, ACT_LINES, actActionOf } from "../src/scenes/sal/puppet/actions";
import { BEFORES_STEPS, beforesAfterStart } from "../src/scenes/sal/puppet/system";
import { DONNIE } from "../src/scenes/donnie/character";
import { VINCE } from "../src/scenes/vince/character";
import { PUSH_STEPS } from "../src/scenes/men/pushsteps";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

interface CutCount { cuts: number; cutsInside: number; drawnStepsInside: number; drawnStepsInWall: number; drawnStepsInHollow: number; deepestMm: number; deepestAt: string }
interface CutRow { man: string; tier: string; yawAtRest: number; gameAndReact: CutCount; business: CutCount; byAction: Record<string, { kind: string; cuts: number; cutsInside: number; deepestMm: number }>; reads0: boolean }
const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipcuts.rows.json", import.meta.url), "utf8")) as { insideMm: number; drawnStepsRead: number; bodies: Record<string, string>; rows: CutRow[] };

// B14331: independent of both the regenerated file and ACTIONS. A replacement must not
// pass just because the count stayed the same, even if the reader and the list agree.
const ORIGINAL_CUTTERS = [ // all 36 game/react names in a3056c3e's byAction
  "call the ante", "shuffle", "deal", "take a fold", "deal the draw", "dealer draws", "call for the cards",
  "read a hand", "push the pot", "gather the cards", "slide stacks back", "break a roll", "offer the keys hand",
  "take the keys", "take the money", "nudge", "wave it back", "ante", "push a bet", "call", "raise", "match the keys",
  "top up", "take stacks back", "look at his cards", "knock", "fold", "ask for cards", "show his cards",
  "pull in the pot", "laugh", "lean back", "lean in", "nod", "good night", "serve",
];
const NEW_CUTTERS = [
  "answer", "turn to the player", "turn to a man",
  "act E2.01", "act A11.07", "act C2.09", "act C6.02", "act C11.01", "act C11.04", "act C11.05",
  "act D1.58", "act G4.08", "act G4.22", "act G5.04", "act G5.15", "act C8.02", "act H1.10",
];
const pinnedCutters = [...ORIGINAL_CUTTERS, ...NEW_CUTTERS].sort();
const isCutter = ([, a]: [string, { kind: string }]) => a.kind === "game" || a.kind === "react";
const checkCutters = (row: CutRow): void => {
  const recorded = Object.entries(row.byAction).filter(isCutter);
  const names = recorded.map(([name]) => name).sort();
  expect(names, "recorded game/react names").toEqual(pinnedCutters);
  expect(names.filter((name) => ORIGINAL_CUTTERS.includes(name))).toHaveLength(36);
  expect(names.filter((name) => NEW_CUTTERS.includes(name))).toHaveLength(17);
  const current = Object.entries(ACTIONS).filter(isCutter);
  expect(current.map(([name]) => name).sort()).toEqual(names);

  // Every sip can be cut after every step except the last, for each variant of the cutter.
  const sips = row.man === "Vince" ? vince.SIPS : donnie.SIPS;
  const slots = Object.values(sips).reduce((sum, sip) => sum + sip.steps - 1, 0);
  expect(current.reduce((sum, [, a]) => sum + (a.variants ?? 1), 0)).toBe(81);
  for (const [name, a] of current) {
    expect(row.byAction[name].kind, name).toBe(a.kind);
    expect(row.byAction[name].cuts, name).toBe(slots * (a.variants ?? 1));
    expect(row.byAction[name].cutsInside, name).toBe(0);
  }
  expect(recorded.reduce((sum, [, a]) => sum + a.cuts, 0)).toBe(row.gameAndReact.cuts);
};

describe("a sip cut by another action: the hand against his standing glass (src/scenes/men/sipcuts.rows.json)", () => {
  it("pins 53 distinct cutters including the 14 acts of ACT_LINES", () => {
    expect(new Set(pinnedCutters).size).toBe(53);
    expect(ACT_LINES.map(actActionOf).sort()).toEqual(NEW_CUTTERS.filter((name) => name.startsWith("act ")).sort());
  });
  it.each(["call", "answer", "act E2.01"])("rejects a same-count substitution for %s", (lost) => {
    const row = file.rows[0];
    const { [lost]: entry, ...rest } = row.byAction;
    expect(entry).toBeDefined();
    expect(() => checkCutters({ ...row, byAction: { ...rest, substitute: entry } })).toThrow(/recorded game\/react names/);
  });
  it("the record is of the tree's own body files, both men on both tiers, 2 mm and 24 drawn steps", () => {
    expect(file.insideMm).toBe(2);
    expect(file.drawnStepsRead).toBe(24);
    expect(file.rows.map((r) => `${r.man} ${r.tier}`).sort()).toEqual(["Donnie film", "Donnie rough", "Vince film", "Vince rough"]);
    for (const [name, sha] of Object.entries(file.bodies)) {
      const now = createHash("sha256").update(readFileSync(new URL(`../public/assets/men/${name}`, import.meta.url))).digest("hex");
      expect(`${name} ${now}`).toBe(`${name} ${sha}`);
    }
    expect(Object.keys(file.bodies).sort()).toEqual(["donnie-body.film.glb", "donnie-body.rough.glb", "vince-body.film.glb", "vince-body.rough.glb"]);
  });
  for (const man of ["Vince", "Donnie"]) for (const tier of ["rough", "film"]) {
    it(`${man}, ${tier}: no cut by an action of the game or a reaction leaves a point of his hand more than 2 mm inside the glass`, () => {
      const row = file.rows.find((r) => r.man === man && r.tier === tier)!;
      checkCutters(row);
      expect(row.gameAndReact.cuts).toBeGreaterThan(5000);
      const reading = Object.entries(row.byAction).filter(([, a]) => a.kind !== "business" && a.cutsInside > 0);
      expect(reading.map(([name, a]) => `${name}: ${a.cutsInside} of ${a.cuts} cuts, deepest ${a.deepestMm} mm`)).toEqual([]);
      expect(`${row.gameAndReact.cutsInside} cuts, ${row.gameAndReact.drawnStepsInWall} drawn steps in the wall, ${row.gameAndReact.drawnStepsInHollow} in the hollow, deepest ${row.gameAndReact.deepestMm} mm`).toBe("0 cuts, 0 drawn steps in the wall, 0 in the hollow, deepest 0 mm");
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------
// THE WALK-OUT'S ROWS (the lead's B2623 (1), B2665 (2) and B2679 (3) and (4), Dec 7, 2026). These rows walk the
// drawer itself (`performanceAt`), with no record between.
//
// HOW LATE THE ACTION IS (B2679 (3)): a man whose sip is cut sets his glass down and takes his hand clear of it
// before his hand acts (`wayHomeOf`, src/scenes/men/sip.ts), so the action's clip is first drawn after those
// steps, at its own first step. The row, for every sip, every step it can be cut after and every action of the
// game and every reaction: the steps drawn before the clip are the way home's and no other, the clip is first
// drawn on the drawn step after the way's last, at its own step 0, and that is at most 18 drawn steps (72 ticks)
// after the cut for either man (B2623 (1)(b)). Seen failing on two seeded faults: a way one step longer than the
// sip's file gives, and a clip joined one drawn step after the walk's end.
//
// A SECOND START ON THE WAY HOME (B2679 (4)): another action that begins while the first cutter's way home is
// drawn, or while the first cutter's clip is drawn after it, with `befores` as src/scenes/sal/puppet/system.ts writes it (BEFORES_STEPS). The row: 0
// second starts with a wrist step over 60 mm (or, where the clip's own step is itself over 60 mm, over that step plus 1.0 mm: B1472 (3), the lead's B2756 (C)) in the 10 drawn
// steps after it, and 0 on which the glass stands on its place again with no hand at it (B706 (3): "the glass is
// never moved without the hand").
type Played = typeof vince;
const MEN = [
  { who: "Vince", low: "vince", played: vince as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head, lines } as never); seatVince(m, config); return m as unknown; } },
  { who: "Donnie", low: "donnie", played: donnie as unknown as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinDonnie({ config, body: b.scene, animations: b.animations, head, lines } as never); seatDonnie(m, config); return m as unknown; } },
] as const;
type Man = (typeof MEN)[number];
const K = 4;
const T0 = 1000;
const LATE_MOST_STEPS = 18;
const BAR_MM = 60;
const none = { lineId: null, lastLineId: null, lineSince: 0, lineAtStart: null };
interface Start { action: string; variant: number; since: number; line: null; lineSince: number }
const startOf = (action: string, variant: number, since: number): Start => ({ action, variant, since, line: null, lineSince: 0 });
const REST = startOf("idle", 0, T0 - 400);
/**
 * `befores` as the men's system writes it at a start on tick T: the system's own `beforesAfterStart`, with the
 * man's own count of steps kept where his character names one (`beforesKeepSteps`; BEFORES_STEPS where it names
 * none). Turned by the men's builder, Dec 7, 2026, from a copy of the rule with BEFORES_STEPS for both men.
 */
const keepOf = (P: unknown): number => (P === vince ? VINCE.beforesKeepSteps : DONNIE.beforesKeepSteps) ?? BEFORES_STEPS;
const beforesAt = (T: number, chain: readonly Start[], keep: number): Start[] => beforesAfterStart(chain, T, K, keep);
const sipsOf = (P: Played): { variant: number; name: string }[] => {
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  return sips;
};
/** Every clip of an action that can cut a sip: kind "game" and kind "react". */
const cuttersOf = (P: Played): { action: string; variant: number; name: string }[] => {
  const out: { action: string; variant: number; name: string }[] = [];
  for (const action of Object.keys(P.PART_OF)) {
    const kind = (ACTIONS as Record<string, { kind: string } | undefined>)[action]?.kind;
    if (kind !== "game" && kind !== "react") continue;
    for (let v = 0; v < 4; v++) {
      const p = P.playedFor(action, v, P.CLIP_NAMES);
      if (!p.name || out.some((o) => o.name === p.name)) continue;
      out.push({ action, variant: v, name: p.name });
    }
  }
  return out;
};
const rowOf = (P: Played, name: string): SipRow => (P.SIPS as Record<string, SipRow>)[name]!;
const short = (name: string): string => name.split(".").slice(-2).join(".");

type Draw = (e: number) => Drawn;
type Fault = (real: Draw, way: readonly number[], sip: string) => Draw;
interface Late { pairs: number; walks: number; most: number; mostAt: string; wrong: number; first: string[]; held: number; easeMost: number }
/**
 * The sip's step the holding arm stands on, on a drawn step; null once it stands on none. Read on either road
 * (the lead's B2772 (3)): where the drawing names the arm apart (`hold`, the men's builder's B2761 drawing: the
 * arm with the glass walks the sip's steps home while the rest of him is the cutter's clip at the clock's step),
 * the arm's step is `hold.step`; where it does not, the whole man is on the sip's step (`name`, `step`).
 */
type Hold = { name?: string; step?: number } | undefined;
const armOn = (d: Drawn, sip: string, cutter: string): number | null => {
  const hold = (d as { hold?: Hold }).hold;
  if (hold && typeof hold.name === "string") return hold.name === sip ? hold.step! : NaN;
  if (hold) return null; // the arm eases into the clip: the glass stands
  if (d.name === cutter) return null;
  if (d.name !== sip) return NaN;
  // A place between two neighbouring steps of the sip (a way home paced to WAY_MOST_STEPS, the lead's B2792 (F)):
  // named by the step nearer the cut, with `1 - mix` of the gap to its neighbour laid on it.
  const b = d as { from?: { name: string; step: number; from?: unknown }; over?: { name: string; step: number }; mix?: number };
  if (b.from && b.over && b.mix !== undefined && b.from.name === sip && b.over.name === sip && b.over.step === d.step && Math.abs(b.from.step - d.step) === 1 && !b.from.from)
    return Number((d.step + (1 - b.mix) * (b.from.step - d.step)).toFixed(3));
  return d.step;
};
const lateOf = (P: Played, fault?: Fault): Late => {
  const out: Late = { pairs: 0, walks: 0, most: 0, mostAt: "", wrong: 0, first: [], held: 0, easeMost: 0 };
  const cutters = cuttersOf(P);
  for (const sip of sipsOf(P)) {
    const row = rowOf(P, sip.name);
    const sipStart = startOf("sip", sip.variant, T0);
    for (let c = 0; c < row.steps - 1; c++) {
      const way = wayHomeOf(row, c) ?? [];
      const since = T0 + (c + 1) * K;
      for (const cut of cutters) {
        const s1 = { ...none, action: cut.action, variant: cut.variant, actionSince: since, before: sipStart, befores: beforesAt(since, [sipStart, REST], keepOf(P)) };
        const real: Draw = (e) => P.performanceAt(s1 as never, since + e * K, K, P.CLIP_NAMES) as Drawn;
        const draw = fault && way.length > 0 ? fault(real, way, sip.name) : real;
        out.pairs += 1;
        if (way.length > 0) out.walks += 1;
        const steps = (P.CLIP_STEPS as Record<string, number>)[cut.name]!;
        const walked: number[] = [];
        let firstAt = -1, firstStep = -1, apart = false, notClip = "";
        for (let e = 0; e <= way.length + 4; e++) {
          const d = draw(e);
          const on = armOn(d, sip.name, cut.name);
          if (on === null) {
            firstAt = e;
            firstStep = d.step;
            if (d.name !== cut.name) notClip = `${d.name}@${d.step}`;
            break;
          }
          if ((d as { hold?: Hold }).hold) {
            apart = true;
            // The clock wins (B2761): the rest of him is the cutter's clip at the clock's step, from the cut's tick.
            if ((d.name !== cut.name || d.step !== Math.min(e, steps - 1)) && notClip === "") notClip = `${d.name}@${d.step} on drawn step ${e}`;
          }
          walked.push(on);
        }
        if (apart) {
          out.held += 1;
          // A count: the drawn steps the arm then eases into the clip (`hold` without a name).
          let ease = 0;
          for (let e = Math.max(firstAt, 0); e <= way.length + 40 && (draw(e) as { hold?: Hold }).hold; e++) ease += 1;
          out.easeMost = Math.max(out.easeMost, ease);
        }
        // The clip's step when the hand is free of the sip: its own first step where the whole man walked the way
        // home; the clock's step where the arm walked it apart (B2761: "joined at its own first step" is withdrawn).
        const wantStep = apart ? Math.min(firstAt, steps - 1) : 0;
        const where = `${short(sip.name)} cut after step ${c} by ${short(cut.name)}`;
        const said: string[] = [];
        if (firstAt < 0) said.push(`${where}: its clip is not drawn in ${way.length + 5} drawn steps`);
        else {
          if (walked.join(",") !== way.join(",")) said.push(`${where}: the steps drawn before its clip are [${walked.join(",")}], the way home is [${way.join(",")}]`);
          if (firstAt !== way.length) said.push(`${where}: its clip is first drawn ${firstAt} drawn steps after the cut, the way home is ${way.length}`);
          if (notClip !== "") said.push(`${where}: the man is drawn ${notClip}, not the cutter's clip at its step`);
          else if (firstStep !== wantStep) said.push(`${where}: its clip is first drawn at its step ${firstStep}, not ${wantStep}`);
          if (firstAt > out.most) {
            out.most = firstAt;
            out.mostAt = where;
          }
        }
        if (said.length > 0) {
          out.wrong += 1;
          if (out.first.length < 3) out.first.push(said.join("; "));
        }
      }
    }
  }
  return out;
};
/** Seeded: the walk goes one step further than the sip's file gives, and the clip comes after it. */
const WAY_ONE_LONGER: Fault = (real, way, sip) => (e) => {
  if (e < way.length) return real(e);
  if (e > way.length) return real(e - 1);
  const last = way[way.length - 1]!;
  return { name: sip, step: last + (way.length > 1 ? last - way[way.length - 2]! : 1), as: "PLAYS" };
};
/** Seeded: the walk's last pose is held one drawn step more before the clip is joined. */
const JOINED_ONE_LATE: Fault = (real, way) => (e) => (e < way.length ? real(e) : real(e - 1 < way.length ? way.length - 1 : e - 1));

describe("a sip cut by another action: how late the action is (the drawer walked)", () => {
  for (const who of MEN) {
    it(`${who.who}: the way home's steps and no other are drawn before the hand is the cutter's clip's (the whole man on them, then the clip from its own first step; or the holding arm alone on them, the rest of him the clip at the clock's step, B2761)`, () => {
      const r = lateOf(who.played);
      console.log(`MEASURED ${who.who}: ${r.pairs} cuts of a sip by an action of the game or a reaction, ${r.walks} with a way home; ${r.wrong} not as the row has it; the clip first drawn at the most ${r.most} drawn steps after the cut (${r.mostAt}).`);
      expect(r.pairs).toBeGreaterThan(1000);
      expect(r.walks).toBeGreaterThan(r.pairs / 2);
      expect(r.first).toEqual([]);
      expect(r.wrong).toBe(0);
    });
    // The lead's B2906, Dec 7, 2026: "The 60 mm is the eye's bar and it stands over the count of steps. Hold (i) in
    // the scratch now: 22 for those cuts, and the 18-step row carries the NOT MET mark for Vince with 22 printed."
    // (His way of 22 thinned to 18 by strides of two clip steps drew right-wrist steps to 107.1 mm, MEASURED in
    // tests/men.moneyhand.)
    (who.who === "Vince" ? it.fails : it)(`${who.who === "Vince" ? "NOT MET (B2906), 22 drawn steps: " : ""}${who.who}: the cutter's clip is first drawn at most ${LATE_MOST_STEPS} drawn steps after the cut (B2623 (1)(b))`, () => {
      const r = lateOf(who.played);
      expect(`${r.most} drawn steps (${r.mostAt})`).toBe(`${Math.min(r.most, LATE_MOST_STEPS)} drawn steps (${r.mostAt})`);
    });
    it(`${who.who}: the row is seen failing on a way one step longer than the sip's file gives`, () => {
      const r = lateOf(who.played, WAY_ONE_LONGER);
      expect(r.walks).toBeGreaterThan(0);
      expect(r.wrong).toBeGreaterThanOrEqual(r.walks);
      expect(r.first[0]).toContain("the way home is [");
    });
    it(`${who.who}: the row is seen failing on a clip joined one drawn step after the walk's end`, () => {
      const r = lateOf(who.played, JOINED_ONE_LATE);
      expect(r.walks).toBeGreaterThan(0);
      expect(r.wrong).toBeGreaterThanOrEqual(r.walks);
      expect(r.first[0]).toMatch(/first drawn \d+ drawn steps after the cut, the way home is \d+/);
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------
// THE CUTTER'S CLIP IS DRAWN TO ITS LAST STEP. The action's clock ends at its start + its clip's steps
// (src/scenes/sal/puppet/system.ts: "the action lasts as long as the performance drawn for it"), and his rest
// begins there with the action as the start before it. A clip joined late (after the steps home) must still be
// drawn to its end. Two rows, both kept (the lead's B2756 (A) and B2772 (1)): 0 cuts where the clip is never drawn
// or its last step is never drawn; and 0 cuts by a clip that pushes money where the hand is never drawn at the
// money, on a step from its touch to its let go. (Which of its steps the going-over draws on the way is the
// mix's lay-out, read by tests/men.pacedmix, not here.)
interface Ends { pairs: number; walks: number; wrong: number; never: number; most: number; mostAt: string; first: string[]; pushes: number; untouched: number; passed: number; firstPush: string[]; byClip: Record<string, number>; early: number; earlyMost: number; firstEarly: string[]; lateMost: number }
const AFTER_END_STEPS = 30;
const endsOf = (P: Played, fault?: (real: Draw, lastStep: number, name: string) => Draw): Ends => {
  const out: Ends = { pairs: 0, walks: 0, wrong: 0, never: 0, most: 0, mostAt: "", first: [], pushes: 0, untouched: 0, passed: 0, firstPush: [], byClip: {}, early: 0, earlyMost: 0, firstEarly: [], lateMost: 0 };
  const cutters = cuttersOf(P);
  for (const sip of sipsOf(P)) {
    const row = rowOf(P, sip.name);
    const sipStart = startOf("sip", sip.variant, T0);
    for (let c = 0; c < row.steps - 1; c++) {
      const way = wayHomeOf(row, c) ?? [];
      const since = T0 + (c + 1) * K;
      for (const cut of cutters) {
        const steps = (P.CLIP_STEPS as Record<string, number>)[cut.name]!;
        const until = since + steps * K;
        const cutStart = startOf(cut.action, cut.variant, since);
        const s1 = { ...none, action: cut.action, variant: cut.variant, actionSince: since, actionUntil: until, before: sipStart, befores: beforesAt(since, [sipStart, REST], keepOf(P)) };
        const s2 = { ...none, action: "idle", variant: 0, actionSince: until, actionUntil: until, before: cutStart, befores: beforesAt(until, [cutStart, sipStart, REST], keepOf(P)) };
        const real: Draw = (e) => P.performanceAt((since + e * K < until ? s1 : s2) as never, since + e * K, K, P.CLIP_NAMES) as Drawn;
        const draw = fault ? fault(real, steps - 1, cut.name) : real;
        out.pairs += 1;
        if (way.length > 0) out.walks += 1;
        // the cutter's clip's step on each drawn step with the pushing arm the clip's (-1: another performance, or that arm still on the sip's steps home or on its ease from them: `Drawn.hold`, where a drawer has the field)
        const handAt: number[] = [];
        const drawn: number[] = [];
        for (let e = 0; e < steps + AFTER_END_STEPS; e++) {
          const d = draw(e);
          const its = d.name === cut.name && d.as === "PLAYS";
          if (its && d.step !== drawn[drawn.length - 1]) drawn.push(d.step);
          handAt.push(its && (d as { hold?: unknown }).hold === undefined ? d.step : -1);
        }
        const where = `${short(sip.name)} cut after step ${c} by ${short(cut.name)} (${steps} steps, the way home ${way.length})`;
        const said: string[] = [];
        const last = drawn.length > 0 ? drawn[drawn.length - 1]! : -1;
        if (drawn.length === 0) {
          out.never += 1;
          said.push(`${where}: its clip is never drawn`);
        } else {
          if (last !== steps - 1) said.push(`${where}: the clip is drawn to its step ${last} of ${steps - 1}`);
        }
        // The touch of the money (B2756 (A)): a clip that pushes is drawn with the hand at the money, on a step from
        // its touch to its let go, for each of its pushes. (`passed`: the touch's own step is not among the steps drawn.)
        const pushes = PUSH_STEPS[cut.name];
        if (pushes) {
          out.pushes += 1;
          const not = pushes.filter(([touch, letGo]) => !drawn.some((st) => st >= touch && st <= letGo));
          if (not.length > 0) {
            out.untouched += 1;
            out.byClip[short(cut.name)] = (out.byClip[short(cut.name)] ?? 0) + 1;
            if (out.firstPush.length < 3) out.firstPush.push(`${where}: the hand is never drawn at the money (touch ${not[0]![0]}, let go ${not[0]![1]}; drawn [${drawn.join(",")}])`);
          }
          if (pushes.some(([touch]) => !drawn.includes(touch))) out.passed += 1;
          // The money moved before the hand is drawn at it (the lead's B2778; the men's builder's row below).
          // B2813 (2)(b): the drawn stack leaves on the later of the clock's tick and the touch's tick: the steps his
          // namer adds to the giver's touch are the steps the clip is drawn late (`lateOfStart`, his played.ts).
          const lateSteps = Math.round((P.lateOfStart(s1 as never, since, K, P.CLIP_NAMES) ?? 0) / K);
          if (lateSteps > out.lateMost) out.lateMost = lateSteps;
          let gap = 0, gapOf = "";
          for (const [touch, letGo] of pushes) {
            const moved = touch + lateSteps;
            const first = handAt.findIndex((st) => st >= touch && st <= letGo);
            const g = first < 0 ? letGo - touch + 1 : Math.max(0, first - moved);
            if (g > gap) { gap = g; gapOf = `the money is moved from drawn step ${moved} of the action (touch ${touch}, let go ${letGo}, the clip named ${lateSteps} steps late), the hand is ${first < 0 ? "never drawn at it" : `first drawn at it on drawn step ${first}, on the clip's step ${handAt[first]}`}`; }
          }
          if (gap > 0) {
            out.early += 1;
            if (gap > out.earlyMost) out.earlyMost = gap;
            if (out.firstEarly.length < 3) out.firstEarly.push(`${where}: ${gapOf}`);
          }
        }
        const lost = steps - 1 - last;
        if (lost > out.most) {
          out.most = lost;
          out.mostAt = where;
        }
        if (said.length > 0) {
          out.wrong += 1;
          if (out.first.length < 3) out.first.push(said.join("; "));
        }
      }
    }
  }
  return out;
};
/** Seeded: a clip that pushes is not drawn from its touch to its let go (his rest's pose stands there). */
const TOUCH_NOT_DRAWN = (real: Draw, _lastStep: number, name: string): Draw => (e) => {
  const d = real(e);
  const pushes = PUSH_STEPS[name];
  return pushes && d.name === name && pushes.some(([touch, letGo]) => d.step >= touch && d.step <= letGo) ? ({ ...d, name: "rest", step: 0, as: "HOLD" } as Drawn) : d;
};
/** Seeded: the clip's last step is not drawn (his rest's pose stands there). */
const ENDED_ONE_EARLY = (real: Draw, lastStep: number, name: string): Draw => (e) => {
  const d = real(e);
  return d.name === name && d.step === lastStep ? ({ ...d, name: "rest", step: 0, as: "HOLD" } as Drawn) : d;
};

describe("a sip cut by another action: the cutter's clip is drawn to its last step", () => {
  for (const who of MEN) {
    it(`${who.who}: after a cut by an action of the game or a reaction its clip is drawn to its last step`, () => {
      const r = endsOf(who.played);
      console.log(`MEASURED ${who.who}: ${r.pairs} cuts of a sip by an action of the game or a reaction, ${r.walks} with a way home; the cutter's clip not drawn to its last step in ${r.wrong}, never drawn in ${r.never}; the most steps of a clip never drawn ${r.most} (${r.mostAt}); of ${r.pushes} cuts by a clip that pushes money the hand is never drawn at the money in ${r.untouched} (a count only: the touch's own step not among the steps drawn in ${r.passed}). The first: ${r.first[0] ?? "none"}`);
      expect(r.pairs).toBeGreaterThan(1000);
      expect(`${r.wrong} cuts with the clip not drawn to its last step: ${r.first.join(" | ")}`).toBe("0 cuts with the clip not drawn to its last step: ");
    });
    it(`${who.who}: the row is seen failing on a clip ended one step early`, () => {
      const r = endsOf(who.played, ENDED_ONE_EARLY);
      expect(r.wrong).toBeGreaterThan(0);
      expect(r.first[0]).toMatch(/is drawn to its step \d+ of \d+|never drawn/);
    });
  }
});

describe("a sip cut by another action: a clip that pushes is drawn at the money from its touch to its let go", () => {
  for (const who of MEN) {
    it(`${who.who}: after a cut by a clip that pushes, the hand is drawn at the money on a step from its touch to its let go`, () => {
      const r = endsOf(who.played);
      console.log(`MEASURED ${who.who}: ${r.pushes} cuts of a sip by a clip that pushes; the hand never drawn at the money in ${r.untouched} (${Object.entries(r.byClip).map(([c, n]) => `${c} ${n}`).join(", ") || "none"}); the touch's own step not among the steps drawn in ${r.passed}`);
      expect(r.pushes).toBeGreaterThan(100);
      expect(`${r.untouched} cuts with the hand never drawn at the money: ${r.firstPush.join(" | ")}`).toBe("0 cuts with the hand never drawn at the money: ");
    });
    it(`${who.who}: the row is seen failing on a clip not drawn from its touch to its let go`, () => {
      const r = endsOf(who.played, TOUCH_NOT_DRAWN);
      expect(r.untouched).toBeGreaterThan(0);
      expect(r.firstPush[0]).toMatch(/the hand is never drawn at the money/);
    });
  }
});

// ---------------------------------------------------------------------------------------------------------------
// The second start is read on the man as the page draws him (`drawAt` on a night's world: his look, his reach and
// his head with the clip), not on the clip's poses alone.
interface Built {
  drawAt(world: World, tick: number): { now: { name: string; step: number; as: string } };
  pose(name: string, step: number): void;
  root: THREE.Object3D;
  clips: Map<string, { steps: number }>;
}
interface Stage { man: Built; world: World }
const stages = new Map<string, Promise<Stage>>();
const stageOf = (who: Man): Promise<Stage> => {
  let made = stages.get(who.low);
  if (!made) {
    made = (async (): Promise<Stage> => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
      night.engine.step(K);
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const b = await parseGlb(repoPath("public", "assets", "men", `${who.low}-body.rough.glb`));
      const h = await parseGlb(repoPath("public", "assets", "men", `${who.low}-head.rough.glb`));
      return { man: who.join(b as never, headOf(who.who, "rough", h.scene), lines) as Built, world: night.engine.world as World };
    })();
    stages.set(who.low, made);
  }
  return made;
};
const FIRST_CUTTER = "call";
const SECOND_CUTTERS = ["laugh", "raise", "look at his cards"] as const;
const READ_STEPS = 10;
/** The lead's B2756 (C), Dec 7, 2026: where the clip's own step is itself over 60 mm, the bar there is at most that step plus 1.0 mm (the going-over's rest on it). The 60 mm stands. */
const OWN_STEP_MORE_MM = 1.0;
/** Read past the first cutter's clip's last step by this many drawn steps: it is drawn late by the way home's length. */
const AFTER_STEPS = 2;
const NIGHT_T0 = 4000;
interface Second { read: number; over: number; mostMm: number; mostAt: string; underMm: number; underAt: string; alone: number; aloneMm: number; aloneAt: string; gaps: Record<number, number> }
const secondCuts = async (who: Man, second: string, only: string): Promise<Second> => {
  const { man, world } = await stageOf(who);
  const P = who.played;
  const s = world.men[who.who] as ManState;
  const hands = ["hand_L", "hand_R"].map((n) => man.root.getObjectByName(n)!);
  const hold = man.root.getObjectByName(`${who.low}_hold_R`) ?? hands[1]!;
  const read = (): THREE.Vector3[] => {
    man.root.updateMatrixWorld(true);
    return [...hands, hold].map((h) => h.getWorldPosition(new THREE.Vector3()));
  };
  const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  const stepsOf = (name: string): number => man.clips.get(name)?.steps ?? 0;
  const held = (now: { name: string; step: number; as: string }): boolean => holdsGlassAt(who.who as never, now as never, stepsOf(now.name));
  const out: Second = { read: 0, over: 0, mostMm: 0, mostAt: "", underMm: 0, underAt: "", alone: 0, aloneMm: 0, aloneAt: "", gaps: {} };
  const a1 = { action: FIRST_CUTTER, variant: 0, name: P.playedFor(FIRST_CUTTER, 0, P.CLIP_NAMES).name! };
  const a2 = { action: second, variant: 0, name: P.playedFor(second, 0, P.CLIP_NAMES).name! };
  const rest = startOf("idle", 0, NIGHT_T0 - 400);
  // The second action begun from his rest, as the page draws it: each wrist's move into each step of its clip
  // (the reach to the money is drawn with it, and is not the sip's doing).
  const fromRest: number[][] = [];
  write({ action: a2.action, variant: a2.variant, actionSince: NIGHT_T0, actionUntil: NIGHT_T0 + stepsOf(a2.name) * K, before: rest, befores: [rest], cut: false, cutOf: null });
  {
    let was: THREE.Vector3[] | null = null;
    for (let e = 0; e < stepsOf(a2.name); e++) {
      const now = man.drawAt(world, NIGHT_T0 + e * K).now;
      const at = read();
      if (now.name === a2.name && was) fromRest[now.step] = [0, 1].map((i) => at[i]!.distanceTo(was![i]!) * 1000);
      was = at;
    }
  }
  for (const sip of sipsOf(P)) {
    // one row a sip (below, the lead's B2996 (b)): the cuts of the sip named, and of no other
    if (sip.name !== only) continue;
    const row = rowOf(P, sip.name);
    const sipStart = startOf("sip", sip.variant, NIGHT_T0);
    // the glass's place by the hold's point: the whole sip on its step `grab`
    write({ action: "sip", variant: sip.variant, actionSince: NIGHT_T0, actionUntil: NIGHT_T0 + row.steps * K, before: rest, befores: [rest], cut: false, cutOf: null });
    man.drawAt(world, NIGHT_T0 + row.grab * K);
    const place = read()[2]!;
    for (let c = 0; c < row.steps - 1; c++) {
      const way = wayHomeOf(row, c);
      if (!way) continue;
      const since = NIGHT_T0 + (c + 1) * K;
      const c1 = startOf(a1.action, a1.variant, since);
      const first1 = { action: a1.action, variant: a1.variant, actionSince: since, actionUntil: since + stepsOf(a1.name) * K, before: sipStart, befores: beforesAt(since, [sipStart, rest], keepOf(P)), cut: true, cutOf: sipStart };
      // the first cutter alone: what is drawn on each drawn step after the cut
      const E = way.length + stepsOf(a1.name) + AFTER_STEPS;
      const first: { now: { name: string; step: number; as: string }; at: THREE.Vector3[] }[] = [];
      // his rest begins on the tick the first cutter's clock ends, with the cutter as the start before it
      const until1 = since + stepsOf(a1.name) * K;
      const idle1 = startOf("idle", 0, until1);
      const rest1 = { action: "idle", variant: 0, actionSince: until1, actionUntil: until1 + K, before: c1, befores: beforesAt(until1, [c1, sipStart, rest], keepOf(P)), cut: false, cutOf: null };
      for (let e = 0; e < E; e++) {
        write(since + e * K < until1 ? first1 : rest1);
        const shown = man.drawAt(world, since + e * K);
        first.push({ now: { name: shown.now.name, step: shown.now.step, as: shown.now.as }, at: read() });
      }
      for (let e2 = 1; e2 <= E; e2++) {
        const T2 = since + e2 * K;
        const cutNow = T2 < until1 ? c1 : idle1;
        write({ action: a2.action, variant: a2.variant, actionSince: T2, actionUntil: T2 + stepsOf(a2.name) * K, before: cutNow, befores: beforesAt(T2, T2 < until1 ? [c1, sipStart, rest] : [idle1, c1, sipStart, rest], keepOf(P)), cut: true, cutOf: cutNow });
        let was = first[e2 - 1]!.at;
        const before = first[e2 - 1]!.now;
        let over = false;
        out.read += 1;
        for (let j = 0; j < READ_STEPS; j++) {
          const now = man.drawAt(world, T2 + j * K).now;
          const at = read();
          const where = `${short(sip.name)} cut after step ${c} by ${short(a1.name)}, then ${short(a2.name)} ${e2} drawn steps later, its drawn step ${j + 1} (${short(now.name)} step ${now.step}; before the start ${short(before.name)} step ${before.step})`;
          if (j === 0 && held(before) && !held(now) && at[2]!.distanceTo(place) * 1000 > 5) {
            const mm = was[2]!.distanceTo(place) * 1000;
            out.alone += 1;
            if (mm > out.aloneMm) {
              out.aloneMm = mm;
              out.aloneAt = where;
            }
          }
          for (const i of [0, 1]) {
            const mm = at[i]!.distanceTo(was[i]!) * 1000;
            if (mm <= BAR_MM) continue;
            // The bar where the clip's own step is itself over 60 mm is that step (B1472 (3)).
            let own = 0;
            if (now.step > 0) {
              man.pose(now.name, now.step - 1);
              const a = read()[i]!;
              man.pose(now.name, now.step);
              own = read()[i]!.distanceTo(a) * 1000;
            }
            if (now.name === a2.name) own = Math.max(own, fromRest[now.step]?.[i] ?? 0);
            if (mm <= own + OWN_STEP_MORE_MM) continue;
            over = true;
            if (e2 < BEFORES_STEPS && mm > out.underMm) {
              out.underMm = mm;
              out.underAt = `${i === 0 ? "left" : "right"} wrist, ${where}; the step's own ${own.toFixed(1)} mm`;
            }
            if (mm > out.mostMm) {
              out.mostMm = mm;
              out.mostAt = `${i === 0 ? "left" : "right"} wrist, ${where}`;
            }
          }
          was = at;
        }
        if (over) {
          out.over += 1;
          out.gaps[e2] = (out.gaps[e2] ?? 0) + 1;
        }
      }
    }
  }
  return out;
};

// ONE ROW A SIP (the lead's B2996 (b), Dec 7, 2026: "split the long rows by the sip cut (Vince 2 sips, Donnie 3):
// the same second starts, the same bars, the NOT MET counts summing to today's; each row prints its seconds, its
// second starts and the ms a start, so a slower draw still shows"; B2990 (5): "No timeout is lengthened"). Until
// then there was one row a man and second cutter, six rows, each reading every second start over every cut of
// every sip of the man (Vince 3,492, Donnie 3,242). MEASURED, the file run alone on the men's trial 7fcdf94a: by
// the men's builder 27.9, 27.8, 27.2, 31.1, 30.2 and 30.4 s (two timed out at the suite's 30 s); by the holds'
// builder, 5:45 PM MT, 28.1, 27.5, 27.1, 28.6, 27.8 and 27.7 s (none timed out); every one within 5 s of the limit.
// The men's builder's profile of one row (Donnie, "call" then "laugh", 31.9 s): 29.6 s in `drawAt`, 19.6 s of it
// in his built/man.ts `faceOf` (the pace's read of the face of the steps before). Now each of the six is one row a
// sip of the man: 15 rows. Together they read the same cuts and the same second starts under the same bars (a
// second start belongs to one sip); a NOT MET number is its sip's own, and the counts of a man and second cutter
// sum to the row's as it was (`WAS`, read by the last row here). A sip whose second starts are all under the bars
// is a plain row and holds them. MEASURED on the trial 7fcdf94a with this split, the file run alone: the 15 rows
// take 9.0 to 13.8 s each (Vince's six 13.3 to 13.8 s, 1,746 second starts a row, 7.6 to 7.9 ms a start; Donnie's
// nine 9.0 to 10.5 s, 1,082, 1,002 and 1,158 second starts by sip, 8.8 to 9.1 ms a start); 2 x 1,746 = 3,492 and
// 1,082 + 1,002 + 1,158 = 3,242, the second starts read before.
// THE WALK-OUT MEND (the lead's B2978 (1), Dec 7, 2026, the men's builder's commit; the pins changed here by the
// men's builder on the holds' builder's word of 6:05 PM MT: "the pin to change is that sip's line in NOT_MET and,
// if a sum moves, WAS; say the cause in your commit"). Before, with one row a sip and no mend (the holds'
// builder's MEASURED on the trial 7fcdf94a, and the sums of the six rows as they were): Vince "laugh" 26 + 26 = 52
// (the longest 75.8 mm), "raise" 128 + 128 = 256 (90.3 and 90.7 mm), "look at his cards" 26 + 26 = 52 (75.8 mm);
// Donnie "raise" 10 + 11 + 10 = 31 (70.2 mm). Now, MEASURED with the mend (on a walk-out before the grab the turn
// of the shoulders keeps the sip's own pace by the clip's step, read from the slice as the sip's first cutter had
// it): Vince "laugh" 0 + 0 and "look at his cards" 0 + 0, plain rows now; Vince "raise" 102 + 102 = 204 (90.3 and
// 90.7 mm, the same); Donnie "raise" 10 + 10 + 10 = 30 (70.2 mm, the same).
// Donnie's sip.2, 11 to 10: by the holds' pair 3b3e8c97 (the far share), not by the walk-out mend. MEASURED by the
// holds' builder on a local merge of the split's 2e0fa4fa with that pair and nothing else (no walk-out mend in the
// tree): 10, 10, 10, the longest 70.2 mm each (10, 11, 10 without the pair). MEASURED by the men's builder, 7:33 PM
// MT, the one row read alone on the joiner's lay with his built/man.ts as it was before the mend (blob 40acd70a):
// 10, 70.2 mm. Which step of sip.2 the eleventh start stood at: UNKNOWN, not read.
// THE SECOND START'S MEND (the lead's B3137 (3) and B3177 (4), Dec 7, 2026, the men's builder's commit; the five
// lines struck here by the men's builder, B3063 (1), the hunk mailed to the holds' builder). The five "raise" lines
// (Vince 102 + 102, the longest 90.3 and 90.7 mm; Donnie 10 + 10 + 10, 70.2 mm) were the look's turn of the
// shoulders at the second start's join: paced from a turn the step before was never drawn with, and by a band
// counted from the action's first tick, so that the clip's longest wrist steps (raise.1's steps 1 and 2, 83.5 and
// 76.4 mm of their own, Vince; step 3, 68.8 mm, Donnie) got 1.50 and 0.25 degrees of turn on top. With the mend
// in src/scenes/vince/built/man.ts and src/scenes/donnie/built/man.ts (the step before read as it was drawn, one
// start deeper; a clip joined after a way paced from the way's last drawn step, the band counted from the join;
// tests/men.secondturn, red without it) the five rows read, MEASURED: 0 of 1,746 and 0 of 1,746 (Vince),
// 0 of 1,082, 0 of 1,002 and 0 of 1,158 (Donnie). They are plain rows now and hold the bar.
// `WAS` holds every pair that still has a NOT MET line and no other: none.
const WAS: Record<string, number> = {};
const NOT_MET: Record<string, string> = {};
// THE TITLES' NUMBERS ARE READ (the holds' builder, Dec 7, 2026). An expected failure passes on any failure, so a
// NOT MET number in a title held nothing: MEASURED on a local merge of this file's commit 2e0fa4fa with the pair
// 3b3e8c97 (the far share), Donnie's "raise" at sip.2 read 10 second starts over 60 mm under a title saying 11, and
// the file still read 31 passed | 10 expected fail. Each row now writes what it measured into `SEEN`, and the last
// row here reads every one against its NOT MET line (and "" where a row has none), so a number that moves is a red
// row until its line is changed with its cause said.
const SEEN: Record<string, string> = {};
describe("a sip cut by an action and that action cut by another (the man as the page draws him, rough)", () => {
  for (const who of MEN) for (const second of SECOND_CUTTERS) for (const sip of sipsOf(who.played)) {
    // The lead's B2820 (4), Dec 7, 2026: "the four second-cut rows may ride as expected failures titled NOT MET
    // (B2820), each with its number, and no other mark". The numbers are of road B as it is committed, rough.
    const notMet = NOT_MET[`${who.who}|${second}|${short(sip.name)}`];
    (notMet ? it.fails : it)(`${notMet ? `NOT MET (B2820), ${notMet}: ` : ""}${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${second}": no second start on the way home or while the first cutter's clip is drawn after it draws a wrist step over ${BAR_MM} mm or leaves the glass on its place with no hand at it`, async () => {
      const t0 = performance.now();
      const r = await secondCuts(who, second, sip.name);
      const ms = performance.now() - t0;
      SEEN[`${who.who}|${second}|${short(sip.name)}`] = r.over > 0 ? `${r.over} second starts over ${BAR_MM} mm, the longest ${r.mostMm.toFixed(1)} mm` : "";
      console.log(`MEASURED ${who.who}, ${short(sip.name)} cut by "${FIRST_CUTTER}" then "${second}", befores keeps ${BEFORES_STEPS}: ${(ms / 1000).toFixed(1)} s, ${r.read} second starts read, ${(ms / Math.max(1, r.read)).toFixed(1)} ms a start; with a wrist step over ${BAR_MM} mm ${r.over} (the longest ${r.mostMm.toFixed(1)} mm: ${r.mostAt}), the longest under the kept steps ${r.underMm.toFixed(1)} mm (${r.underAt}), by drawn steps after the first cut ${Object.entries(r.gaps).map(([e, n]) => `${e}:${n}`).join(" ") || "none"}; the glass on its place again with no hand at it ${r.alone} (from ${r.aloneMm.toFixed(1)} mm off it: ${r.aloneAt}).`);
      expect(r.read).toBeGreaterThan(500);
      expect(`${r.over} second starts with a wrist step over ${BAR_MM} mm, the longest ${r.mostMm.toFixed(1)} mm`).toBe(`0 second starts with a wrist step over ${BAR_MM} mm, the longest 0.0 mm`);
      expect(`${r.alone} second starts that leave the glass with no hand at it, ${r.aloneMm.toFixed(1)} mm off its place`).toBe("0 second starts that leave the glass with no hand at it, 0.0 mm off its place");
    });
  }
  it("the NOT MET counts of a man's sips sum to the row's (none left with the second start's mend; 204 and 30 with the walk-out mend; 52, 256, 52 and 31 before it, when it was one row a man and second cutter), and every one names a sip of his", () => {
    const sums: Record<string, number> = {};
    for (const [key, said] of Object.entries(NOT_MET)) {
      const [man, second, sip] = key.split("|");
      expect(MEN.some((m) => m.who === man && sipsOf(m.played).some((x) => short(x.name) === sip)), key).toBe(true);
      sums[`${man}|${second}`] = (sums[`${man}|${second}`] ?? 0) + Number(/^(\d+) second starts over/.exec(said)![1]);
    }
    expect(sums).toEqual(WAS);
  });
  it("every NOT MET number in a title above is the number its row measured, and a row with no NOT MET line measured 0 over 60 mm (read after the 15 rows, which must all have run)", () => {
    const rows = MEN.flatMap((who) => SECOND_CUTTERS.flatMap((second) => sipsOf(who.played).map((sip) => `${who.who}|${second}|${short(sip.name)}`)));
    expect(Object.keys(SEEN).sort()).toEqual([...rows].sort());
    for (const key of rows) expect(`${key}: ${SEEN[key]}`).toBe(`${key}: ${NOT_MET[key] ?? ""}`);
  });
});

// ONE MORE (the lead's B2778, Dec 7, 2026: "the money is never drawn moved on a step where the pushing hand is
// not yet drawn at it"; the men's builder's row, in the holds' builder's file by that ruling). As it is read
// here, since the lead's B2813 (2)(b) ("the drawn stack leaves on the later of the clock's tick and the touch's
// tick; it never leaves before the touch"): the table moves the money of a push from the tick his namer names
// (src/scenes/men/reach.ts, `namer`: the giver's touch, `move.actionSince + (touchStep + late) * k` with `late`
// the stack's height's, 0 here, plus the ticks the clip is drawn late after a cut sip's steps home,
// `lateOfStart` of his played.ts; the table's reader of it is src/scenes/table/handsteps.ts, `NamedTouch`). The pushing hand is drawn at it on a drawn step where what is drawn of him is the cutter's
// clip on a step from that touch to its let go, with the arm of that hand the clip's (no `hold` on what is
// drawn: the field of an arm still on the sip's steps home or easing from them, where a drawer has one). Read by
// what is named as drawn, not by the pads against the pile. The count: cuts with a push whose money's first
// moved step comes before the first drawn step with the hand at it, and the most drawn steps between.
/** Seeded: on a touch's own step the clip stands one step behind it (the hand not yet at the money). */
const ONE_BEHIND_AT_THE_TOUCH = (real: Draw, _lastStep: number, name: string): Draw => (e) => {
  const d = real(e);
  return d.name === name && (PUSH_STEPS[name] ?? []).some(([touch]) => d.step === touch) ? ({ ...d, step: d.step - 1 } as Drawn) : d;
};
describe("a sip cut by another action: the money is never drawn moved before the pushing hand is drawn at it (B2778)", () => {
  for (const who of MEN) {
    it(`${who.who}: the money is never drawn moved on a step where the pushing hand is not yet drawn at it`, () => {
      const r = endsOf(who.played);
      console.log(`MEASURED ${who.who}: of ${r.pushes} cuts of a sip by a clip that pushes, the money is moved before the pushing hand is drawn at it in ${r.early}; the most drawn steps between ${r.earlyMost}; the clip named at the most ${r.lateMost} drawn steps late; the first: ${r.firstEarly.join(" | ") || "none"}`);
      expect(`${r.early} cuts with the money moved before the hand is drawn at it: ${r.firstEarly.join(" | ")}`).toBe("0 cuts with the money moved before the hand is drawn at it: ");
    });
    it(`${who.who}: that row is seen failing on a clip drawn one step behind its own on the touch`, () => {
      const r = endsOf(who.played, ONE_BEHIND_AT_THE_TOUCH);
      expect(r.early).toBeGreaterThan(0);
      expect(r.firstEarly[0]).toMatch(/first drawn at it on drawn step \d+|never drawn at it/);
    });
  }
});
