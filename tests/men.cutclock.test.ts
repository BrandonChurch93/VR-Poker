// A SIP CUT BY ANOTHER ACTION: THE HOLDING HAND WALKS HOME FIRST, THE NIGHT'S CLOCK STANDS (the lead's B2820, Dec 7,
// 2026, sent after a clock read of 2:00 PM MT; road B, the holds' builder's trial 3, with 57 and 46 kept in the
// men's lists). His words, (2): "The rows of tests/men.cutclock become:
//   (a) the engine's ticks, the pot, every word time and every sound's start are the same with and without the
//       walk home (the three whole-night files, 0 pins moved by this commit);
//   (b) a cutter's drawn last step comes no later than the way home's own length after the action's last puppet
//       step, at most 18 drawn steps; the row prints the largest lateness a man;
//   (c) the lateness is 0 again at the first idle after it and does not add up over a second cut (largest over the
//       three nights printed, bar 18);
//   (d) a cutter that speaks: the mouth keeps the clock; the row prints how many drawn steps the hand is behind
//       the word; no bar yet, I want the number."
// And his B2848 (4), Dec 7, 2026: "a sip cut at its step 1 moves both wrists 160 to 204 mm on the tick of the cut
// [MEASURED by the wrist's builder on Sal]. For cutclock: count for Vince and Donnie how many cut points fall on a
// sip's step 1 and what they read."
//
// This file took the place of the rows of B2761 ("the clock wins": road A, dropped by B2820 (1)).
//
// (a) is not read here: it is the three whole-night files' (tests/table.dealjoin, tests/shop.economy-stress,
//     tests/hands.playthrough), named with their counts in the commit's message. What is drawn of a man is a
//     function of the world's state and reads it only (src/scenes/men/drawn.ts): no row of this file writes a tick.
//
// THE BARS, the lead's, said here and not tuned toward:
//   (b) LATE_MOST_STEPS = 18 drawn steps, and no later than the steps of the sip's way home (`wayHomeOf`,
//       src/scenes/men/sip.ts) drawn before the clip.
//   (c) 0 drawn steps for every start that comes after his rest was drawn; 18 for every start of the three nights.
//   (d) and the cut points on a sip's step 1: PRINTED, no bar.
// HOW LATE IS READ: the drawn step on which the clip's last step is first drawn, less the action's last puppet
// step. Where a later start cut the clip before its last step was drawn: the drawn step on which a step of the clip
// is first drawn, less the step of the clock it would stand on.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { bodyFile } from "../src/scenes/men/clipsteps.tool";
import { startOf, type Drawn } from "../src/scenes/men/drawn";
import { wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { parseGlb } from "../src/scenes/sal/built/testing";
import { BEFORES_STEPS, beforesAfterStart } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

const K = 4;
const T0 = 1000;
const SEEDS = [2, 1987, 3] as const;
const LATE_MOST_STEPS = 18;
/** Drawn steps read after the action's clock has ended: more than the bar, so a clip later than it is seen and counted. */
const AFTER_END_STEPS = 30;
type Played = typeof vince;
const MEN = [
  { who: "vince", name: "Vince", played: vince as Played, keep: VINCE.beforesKeepSteps ?? BEFORES_STEPS, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }) => { const m = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough" } as never); seatVince(m, config); return m; } },
  { who: "donnie", name: "Donnie", played: donnie as unknown as Played, keep: DONNIE.beforesKeepSteps ?? BEFORES_STEPS, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }) => { const m = joinDonnie({ config, body: b.scene, animations: b.animations } as never); seatDonnie(m, config); return m; } },
] as const;
const none = { lineId: null, lastLineId: null, lineSince: 0, lineAtStart: null };
const short = (name: string): string => name.split(".").slice(-2).join(".");
interface Start { action: string; variant: number; since: number; line: null; lineSince: number }
const st = (action: string, variant: number, since: number): Start => ({ action, variant, since, line: null, lineSince: 0 });
const REST = st("idle", 0, T0 - 400);
type Draw = (e: number) => Drawn;

interface Cut { sip: string; variant: number; c: number; way: number; cutter: string; steps: number; since: number; draw: Draw }
/**
 * Every step of every sip of his but its last, cut on the puppet step after it by every clip of an action that is
 * not his rest or a sip; his rest begun on the tick the action's clock ends. `befores` as the men's system writes
 * it on each start (its own `beforesAfterStart`, with his own count of steps kept). `draw(e)`: what is drawn of
 * him `e` drawn steps after the cut's tick.
 */
const cutsOf = (P: Played, keep: number, only?: (c: number) => boolean): Cut[] => {
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  const cutters: { action: string; variant: number; name: string }[] = [];
  for (const action of Object.keys(P.PART_OF)) {
    if (action === "idle" || action === "sip") continue;
    for (let v = 0; v < 4; v++) {
      const p = P.playedFor(action, v, P.CLIP_NAMES);
      if (!p.name || cutters.some((o) => o.name === p.name)) continue;
      cutters.push({ action, variant: v, name: p.name });
    }
  }
  const out: Cut[] = [];
  for (const sip of sips) {
    const row = (P.SIPS as Record<string, SipRow>)[sip.name]!;
    const sipStart = st("sip", sip.variant, T0);
    const s0 = { ...none, action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * K, before: REST, befores: beforesAfterStart([REST], T0, K, keep) };
    for (let c = 0; c < row.steps - 1; c++) {
      if (only && !only(c)) continue;
      const since = T0 + (c + 1) * K;
      for (const cut of cutters) {
        const steps = (P.CLIP_STEPS as Record<string, number>)[cut.name]!;
        const until = since + steps * K;
        const cutStart = st(cut.action, cut.variant, since);
        const s1 = { ...none, action: cut.action, variant: cut.variant, actionSince: since, actionUntil: until, before: sipStart, befores: beforesAfterStart([sipStart, REST], since, K, keep) };
        const s2 = { ...none, action: "idle", variant: 0, actionSince: until, actionUntil: until, before: cutStart, befores: beforesAfterStart([cutStart, sipStart, REST], until, K, keep) };
        const draw: Draw = (e) => P.performanceAt((e < 0 ? s0 : since + e * K < until ? s1 : s2) as never, since + e * K, K, P.CLIP_NAMES) as Drawn;
        out.push({ sip: sip.name, variant: sip.variant, c, way: (wayHomeOf(row, c) ?? []).length, cutter: cut.name, steps, since, draw });
      }
    }
  }
  return out;
};

interface Late { cuts: number; walks: number; never: number; over: number; most: number; mostAt: string; first: string; byLate: Record<number, number> }
const lateOf = (P: Played, keep: number, fault?: (real: Draw, way: number) => Draw): Late => {
  const out: Late = { cuts: 0, walks: 0, never: 0, over: 0, most: 0, mostAt: "", first: "", byLate: {} };
  for (const cut of cutsOf(P, keep)) {
    const draw = fault ? fault(cut.draw, cut.way) : cut.draw;
    out.cuts++;
    if (cut.way > 0) out.walks++;
    let at = -1;
    for (let e = cut.steps - 1; e < cut.steps + AFTER_END_STEPS && at < 0; e++) {
      const d = draw(e);
      if (d.as === "PLAYS" && d.name === cut.cutter && d.step === cut.steps - 1) at = e;
    }
    const where = `${short(cut.sip)} cut after its step ${cut.c} by ${short(cut.cutter)} (${cut.steps} steps, the way home ${cut.way})`;
    if (at < 0) { out.never++; if (!out.first) out.first = `${where}: the clip's last step is not drawn in the ${AFTER_END_STEPS} drawn steps after the action's end`; continue; }
    const late = at - (cut.steps - 1);
    out.byLate[late] = (out.byLate[late] ?? 0) + 1;
    if (late > out.most) { out.most = late; out.mostAt = where; }
    if (late > cut.way || late > LATE_MOST_STEPS) { out.over++; if (!out.first) out.first = `${where}: the clip's last step is first drawn ${late} drawn steps after the action's last puppet step`; }
  }
  return out;
};
/** A drawer one drawn step later than the real one from the end of the way home on: the row has to see it. */
const ONE_LATER = (real: Draw, way: number): Draw => (e) => (e <= way ? real(e) : real(e - 1));

describe("(b) a sip cut by another action: the cutter's drawn last step comes no later than the way home's own length after the action's last puppet step, 18 drawn steps at the most (B2820 (2)(b))", () => {
  // The lead's B2906, Dec 7, 2026: the 60 mm bar of the wrist stands over the count of steps; Vince's way home is
  // 22 drawn steps for the cuts after his sips' steps 20 to 31, and this row carries the NOT MET mark with 22.
  // THE MARK STRUCK (B5997 (3)(b), Dec 10, 2026: the mark is struck; the row read green three times alone, said in the commit): his row no longer reads over 18.
  for (const { name, played: P, keep } of MEN) it(`${name}, every step of his sips cut by every clip of his, his rest begun at the clock's end`, () => {
    const r = lateOf(P, keep);
    console.log(`MEASURED ${name}: ${r.cuts} cuts of a sip (${r.walks} with a way home); the largest lateness of the cutter's last step ${r.most} drawn steps (${r.mostAt || "none"}); cuts by lateness in drawn steps: ${Object.entries(r.byLate).map(([l, n]) => `${l}: ${n}`).join(", ")}; the last step not drawn in ${r.never}; later than the way home's own length or than ${LATE_MOST_STEPS} in ${r.over}${r.first ? `; the first: ${r.first}` : ""}`);
    expect(r.cuts).toBeGreaterThan(1000);
    expect(`${r.never} cuts with the cutter's last step not drawn, ${r.over} with it later than the way home's own length or than ${LATE_MOST_STEPS} drawn steps: ${r.first}`).toBe(`0 cuts with the cutter's last step not drawn, 0 with it later than the way home's own length or than ${LATE_MOST_STEPS} drawn steps: `);
    expect(r.most).toBeLessThanOrEqual(LATE_MOST_STEPS);
  });
  it.each(MEN)("$name: the row is seen failing on a drawer one drawn step later after the way home", ({ played: P, keep }) => {
    const r = lateOf(P, keep, ONE_LATER);
    expect(r.over).toBeGreaterThan(0);
    expect(r.first).toMatch(/first drawn \d+ drawn steps after the action's last puppet step/);
  });
});

interface Open { since: number; action: string; clip: string; steps: number; afterRest: boolean; cutsSip: string | null; way: number; first: number | null; last: number | null; before: number | null; said: Map<string, number> }
describe("(c), (d) the three nights with the list read, the world alone: the lateness is 0 again after his rest and does not add up over a second cut; a cutter that speaks (B2820 (2)(c), (d)); the cut points on a sip's step 1 (B2848 (4))", () => {
  it.each(SEEDS)("the night of seed %i: every start of Vince's and Donnie's with a clip", async (seed) => {
    const read = await readTheList();
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world as World;
    const open: Record<string, Open | null> = { Vince: null, Donnie: null };
    const restDrawn: Record<string, boolean> = { Vince: true, Donnie: true };
    const n = { Vince: { starts: 0, cuts: 0, late: 0, afterRest: 0, afterRestLate: 0, second: 0, secondMost: 0, secondAt: "", most: 0, mostAt: "", never: 0, step1: 0, step0: 0 }, Donnie: { starts: 0, cuts: 0, late: 0, afterRest: 0, afterRestLate: 0, second: 0, secondMost: 0, secondAt: "", most: 0, mostAt: "", never: 0, step1: 0, step0: 0 } };
    const over: string[] = [], afterRestLate: string[] = [], speak: string[] = [], step1: string[] = [];
    let speakMost = 0;
    const close = (name: "Vince" | "Donnie"): void => {
      const o = open[name];
      if (!o) return;
      open[name] = null;
      const c = n[name];
      const late = o.last ?? o.first;
      const where = `${name}, seed ${seed} tick ${o.since}, "${o.action}" ${short(o.clip)} (${o.steps} steps)${o.cutsSip ? ` cutting ${o.cutsSip}, the way home ${o.way}` : ""}${o.before !== null && !o.cutsSip ? `, begun before the clip of the start before it was drawn to its last step (that one ${o.before} drawn steps late)` : ""}`;
      if (late === null) { c.never++; return; }
      if (late > 0) c.late++;
      if (late > c.most) { c.most = late; c.mostAt = where; }
      if (late > LATE_MOST_STEPS) over.push(`${where}: ${late} drawn steps late`);
      if (o.afterRest) { c.afterRest++; if (late !== 0) { c.afterRestLate++; afterRestLate.push(`${where}: ${late} drawn steps late`); } }
      if (o.before !== null && o.before > 0) { c.second++; if (late >= c.secondMost) { c.secondMost = late; c.secondAt = where; } }
      if (late > 0 && o.said.size > 0) {
        speakMost = Math.max(speakMost, late);
        speak.push(`${where}: the hand ${late} drawn steps behind the word (${[...o.said].map(([id, since]) => `line ${id} begun on tick ${since}, ${since - o.since} ticks from the action's tick`).join(", ")})`);
      }
    };
    while (!world.game.over && world.tick < 400_000) {
      night.engine.step(1);
      for (const { name, played: P } of MEN) {
        const s = world.men[name];
        if ((world.tick - s.actionSince) % K !== 0) continue;
        if (s.actionSince === world.tick && s.action !== "idle") {
          const clip = P.BOOK.nameOf(startOf(s), K, P.CLIP_NAMES);
          const steps = clip === null ? null : ((P.CLIP_STEPS as Record<string, number>)[clip] ?? null);
          const was = open[name];
          // (the start before it: how late it was, where its clip's last step was not yet drawn)
          const before = was && was.last === null ? (was.first ?? 0) : null;
          close(name);
          if (clip !== null && steps !== null) {
            const came = P.enteredOf(s, K, P.CLIP_NAMES);
            const row = came !== null && came.from.as === "PLAYS" ? (P.SIPS as Record<string, SipRow>)[came.from.name] : undefined;
            const c = n[name];
            c.starts++;
            if (row) {
              c.cuts++;
              if (came!.from.step === 0) c.step0++;
              if (came!.from.step === 1) { c.step1++; step1.push(`${name}, seed ${seed} tick ${world.tick}, "${s.action}" ${short(clip)} cutting ${short(came!.from.name)} on its step 1 (the way home ${(wayHomeOf(row, 1) ?? []).length})`); }
            }
            open[name] = { since: world.tick, action: s.action, clip, steps, afterRest: restDrawn[name]!, cutsSip: row ? `${short(came!.from.name)} on its step ${came!.from.step}` : null, way: row ? (wayHomeOf(row, came!.from.step) ?? []).length : 0, first: null, last: null, before, said: new Map() };
          }
          restDrawn[name] = false;
        }
        const o = open[name];
        const d = P.performanceAt(s, world.tick, K, P.CLIP_NAMES) as Drawn;
        if (o && d.as === "PLAYS" && d.name === o.clip) {
          if (o.first === null) o.first = (world.tick - o.since) / K - d.step;
          if (o.last === null && d.step === o.steps - 1) o.last = (world.tick - (o.since + (o.steps - 1) * K)) / K;
        }
        // (a line of his own while the action's clock runs)
        if (o && s.lineId !== null && world.tick < o.since + o.steps * K && s.lineSince >= o.since - o.steps * K) o.said.set(s.lineId, s.lineSince);
        // (his rest is drawn: what is drawn is not the clip of his last start and not a sip's step)
        if (s.action === "idle" && !(d.as === "PLAYS" && ((o && d.name === o.clip) || (P.SIPS as Record<string, SipRow>)[d.name] !== undefined))) restDrawn[name] = true;
      }
    }
    expect(world.game.over, `seed ${seed}: the night is played to its end`).toBe(true);
    close("Vince"); close("Donnie");
    console.log(`MEASURED seed ${seed}, list read (${String(read.said).slice(0, 60)}), last tick ${world.tick}: ${(["Vince", "Donnie"] as const).map((m) => `${m} ${n[m].starts} starts with a clip, ${n[m].cuts} cutting a sip (${n[m].step0} on its step 0, ${n[m].step1} on its step 1), ${n[m].late} drawn late, the largest lateness ${n[m].most} drawn steps${n[m].mostAt ? ` (${n[m].mostAt})` : ""}; ${n[m].afterRest} starts after his rest was drawn, ${n[m].afterRestLate} of them late; ${n[m].second} starts that cut a late clip before its last step was drawn, the largest lateness of such a start ${n[m].secondMost}${n[m].secondAt ? ` (${n[m].secondAt})` : ""}; no step of the clip drawn in ${n[m].never}`).join(" | ")}`);
    console.log(`PRINTED, NO BAR (B2820 (2)(d)) seed ${seed}: cutters drawn late with a line of his own while the action's clock runs: ${speak.length}, the hand ${speakMost} drawn steps behind the word at the most. The word's tick is the engine's (world.men, lineSince), which this file reads and does not write.${speak.map((l) => `\n  SPEAKS ${l}`).join("")}`);
    console.log(`PRINTED, NO BAR (B2848 (4)) seed ${seed}: cut points on a sip's step 1: ${step1.length}${step1.map((l) => `\n  STEP 1 ${l}`).join("")}`);
    expect(afterRestLate, `seed ${seed}: starts after his rest was drawn that are drawn late`).toEqual([]);
    expect(over, `seed ${seed}: starts drawn more than ${LATE_MOST_STEPS} drawn steps late`).toEqual([]);
  }, 300_000);
});

describe("a sip cut on its step 1: what the two wrists read on the tick of the cut (B2848 (4); PRINTED, no bar)", () => {
  it.each(MEN)("$name, rough file: each sip cut after its steps 0, 1 and 2 by every clip of his, the two wrists' steps on the cut's tick and on the drawn step after", async ({ who, name, played: P, keep, join }) => {
    const b = await parseGlb(bodyFile(who, "rough"));
    const man = join(b as never) as unknown as { root: THREE.Object3D; showNow(d: unknown): void };
    const hands = (["hand_L", "hand_R"] as const).map((bone) => man.root.getObjectByName(bone)!);
    for (const h of hands) expect(h, `${name}: his wrists' bones`).toBeTruthy();
    const at = (d: Drawn): THREE.Vector3[] => { man.showNow(d); man.root.updateMatrixWorld(true); return hands.map((h) => h.getWorldPosition(new THREE.Vector3())); };
    const lines: string[] = [];
    let cutsRead = 0;
    for (const c of [0, 1, 2]) {
      const cuts = cutsOf(P, keep, (x) => x === c);
      cutsRead += cuts.length;
      const most = [0, 0], mostAt = ["", ""], next = [0, 0], nextAt = ["", ""], nextOwn = [0, 0], own = [0, 0];
      for (const cut of cuts) {
        const p0 = at(cut.draw(-1)), p1 = at(cut.draw(0)), p2 = at(cut.draw(1));
        for (let i = 0; i < 2; i++) {
          const mm = p0[i]!.distanceTo(p1[i]!) * 1000, mm2 = p1[i]!.distanceTo(p2[i]!) * 1000;
          if (mm >= most[i]!) { most[i] = mm; mostAt[i] = `${short(cut.sip)} by ${short(cut.cutter)}`; }
          if (mm2 >= next[i]!) {
            next[i] = mm2; nextAt[i] = short(cut.cutter);
            // (the cutter's clip alone there: its own step 0 to 1)
            const c0 = at({ as: "PLAYS", name: cut.cutter, step: 0 } as Drawn), c1 = at({ as: "PLAYS", name: cut.cutter, step: 1 } as Drawn);
            nextOwn[i] = c0[i]!.distanceTo(c1[i]!) * 1000;
          }
        }
      }
      // (the sip's own step there, uncut: the step from its step c to c + 1)
      for (const cut of cuts.filter((x, j, all) => all.findIndex((y) => y.sip === x.sip) === j)) {
        const s0 = { ...none, action: "sip", variant: cut.variant, actionSince: T0, actionUntil: T0 + 400 * K, before: REST, befores: beforesAfterStart([REST], T0, K, keep) };
        const a = at(P.performanceAt(s0 as never, T0 + c * K, K, P.CLIP_NAMES) as Drawn), z = at(P.performanceAt(s0 as never, T0 + (c + 1) * K, K, P.CLIP_NAMES) as Drawn);
        for (let i = 0; i < 2; i++) own[i] = Math.max(own[i]!, a[i]!.distanceTo(z[i]!) * 1000);
      }
      lines.push(`cut after the sip's step ${c} (${cuts.length} cuts, the way home ${[...new Set(cuts.map((x) => x.way))].join(" or ")}): on the cut's tick hand_L ${most[0]!.toFixed(1)} mm at the most (${mostAt[0]}), hand_R ${most[1]!.toFixed(1)} mm (${mostAt[1]}); on the drawn step after it hand_L ${next[0]!.toFixed(1)} mm (by ${nextAt[0]}, whose own step 0 to 1 is ${nextOwn[0]!.toFixed(1)} mm), hand_R ${next[1]!.toFixed(1)} mm (by ${nextAt[1]}, its own ${nextOwn[1]!.toFixed(1)} mm); the sip's own step there, uncut: hand_L ${own[0]!.toFixed(1)} mm, hand_R ${own[1]!.toFixed(1)} mm`);
    }
    console.log(`MEASURED ${name} rough (${bodyFile(who, "rough").split("/").slice(-4).join("/")}), PRINTED, NO BAR (B2848 (4)):${lines.map((l) => `\n  ${l}`).join("")}`);
    expect(cutsRead).toBeGreaterThan(0);
  }, 120_000);
});
