// THE PACE OF THE SHOULDERS' TURN, STEP BY STEP (the lead's B3281 (3) and B3287 (3), Dec 7 and 8, 2026: "no step of
// the turn over the band's pace"; "your reading stands (a drawn step moves the turn no more than the band widens on
// that step). It is red on the line with no patch too ..., so it is a row of the pace itself and not of the patch.
// Write it as a row red by name ..., marked expected-fail with those numbers in its title, in its own commit after
// the mend").
//
// What is read (the reader of the turn-held trial, B3219, which is not on this line; its hold's rows are not here):
// every clip of his that has a step whose own wrist step is over the lay-out's aim (WRIST_AIM_M, 58 mm; no sip has
// one; the clips and those steps are LONG_STEPS below, as the trial's reader gave them on Dec 7, 2026: that reader,
// `ownWristStepOf`, is the trial's and is not on this line, so the table is written out here and is stale when a
// clip of the money's is made again), begun from his rest and begun as the cutter of each
// sip at CUTS cuts spread over the sip's steps that have a way home; the man as the page draws him, rough. On each
// of READ drawn steps after the start: the look's turn of his shoulders as drawn (`drawAt`'s face) and the look's
// own turn on the same pose and tick (`paced: false`).
//
// THE BAR, the lead's count and my reading of his clause, said before its first read and not tuned: on each drawn
// step of the clip, from its first to the 10th drawn step (REACH_MORE_STEPS, "the pace's own 8 + 2") after the step
// on which the pace alone lets the turn stand on the look's own (or after the clip's last step over the aim, where
// that is later), the drawn turn moves from the drawn step before it by no more than the band widens on that step
// (`shouldersBandAt(i) - shouldersBandAt(i - 1)`, i counted from the clip's first drawn step: 0.25 degrees on steps
// 1 to 8, 1.5 degrees after), within PACE_WITHIN_DEGREES. PRINTED BESIDE IT, NO BAR: the steps that move the turn
// more than 1.5 degrees.
//
// NOT MET, by name (B3287 (3)), the counts as read on the line's tree: the pace bounds how far the turn stands from
// the turn before the clip, not how far it moves in one step, so inside the band the turn follows the look's own
// as fast as the look goes. The rows are marked expected-fail with their counts in their titles; a plain row
// beside each holds the counts to what the titles say, so a count that moves is seen. The mend is in the lead's
// backlog after B3017 (3).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { shouldersBandAt } from "../src/scenes/men/drawn";
import { wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { BEFORES_STEPS, beforesAfterStart } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import * as vince from "../src/scenes/vince/built/played";
import { readTheList } from "../src/sound/testing/listread";

type Played = typeof vince;
const MEN = [
  { who: "Vince", low: "vince", played: vince as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinVince({ config, body: b.scene, animations: b.animations, tier: "rough", head, lines } as never); seatVince(m, config); return m as unknown; } },
  { who: "Donnie", low: "donnie", played: donnie as unknown as Played, join: (b: { scene: THREE.Object3D; animations: THREE.AnimationClip[] }, head: unknown, lines: unknown) => { const m = joinDonnie({ config, body: b.scene, animations: b.animations, head, lines } as never); seatDonnie(m, config); return m as unknown; } },
] as const;
type Man = (typeof MEN)[number];
const K = Math.max(1, Math.round(config.clock.tickHz / config.clock.puppetStepHz));
const DEG = 180 / Math.PI;
const NIGHT_T0 = 4000;
const READ = 48;
const CUTS = 4;
const HELD_WITHIN_DEGREES = 0.005;
const REACHED_WITHIN_DEGREES = 0.01;
const REACH_MORE_STEPS = 10;
const PACE_WITHIN_DEGREES = 1e-6;
interface Start { action: string; variant: number; since: number; line: null; lineSince: number }
const startOf = (action: string, variant: number, since: number): Start => ({ action, variant, since, line: null, lineSince: 0 });
const keepOf = (P: unknown): number => (P === vince ? VINCE.beforesKeepSteps : DONNIE.beforesKeepSteps) ?? BEFORES_STEPS;
const beforesAt = (T: number, chain: readonly Start[], keep: number): Start[] => beforesAfterStart(chain, T, K, keep);
const short = (name: string): string => name.split(".").slice(-2).join(".");
const sipsOf = (P: Played): { variant: number; name: string }[] => {
  const sips: { variant: number; name: string }[] = [];
  for (let v = 0; v < 8; v++) {
    const name = P.playedFor("sip", v, P.CLIP_NAMES).name;
    if (name && !sips.some((s) => s.name === name)) sips.push({ variant: v, name });
  }
  return sips;
};
interface Shown { now: { name: string; step: number; as: string }; face: { shoulders: { yaw: number } } }
interface Built { drawAt(world: World, tick: number, options?: { paced?: false }): Shown; clips: Map<string, { steps: number }> }
const stages = new Map<string, Promise<{ man: Built; world: World }>>();
const stageOf = (who: Man): Promise<{ man: Built; world: World }> => {
  let made = stages.get(who.low);
  if (!made) {
    made = (async () => {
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


// The clips with a step whose own wrist step is over 58 mm, and those steps (MEASURED by the trial's reader, Dec 7,
// 2026: Vince's 83.4 and 76.3 mm, call.3 60.2 and 71.8, raise.3 61.1 and 61.1; Donnie's 68.8, 79.9 and 74.2,
// fold.3 58.5 and 58.5).
const LONG_STEPS: Record<string, Record<string, number[]>> = {
  Vince: { "push-a-bet.1": [1, 2], "push-a-bet.2": [1, 2], "push-a-bet.3": [1, 2], "call.1": [1, 2], "call.2": [1, 2], "call.3": [1, 2], "raise.1": [1, 2], "raise.2": [1, 2], "raise.3": [1, 2] },
  Donnie: { "push-a-bet.1": [3], "push-a-bet.2": [2, 3], "call.1": [3], "call.2": [2, 3], "raise.1": [3], "raise.2": [3], "raise.3": [2, 3], "fold.3": [11, 12] },
};
/** His clips with a step that leaves no room: the action and variant that play each, and those steps. */
const longClipsOf = (P: Played): { action: string; variant: number; name: string; long: number[] }[] => {
  const out: { action: string; variant: number; name: string; long: number[] }[] = [];
  for (const action of Object.keys(ACTIONS)) {
    if (action === "sip" || action === "idle") continue;
    const variants = (ACTIONS as Record<string, { variants?: number } | undefined>)[action]?.variants ?? 1;
    for (let v = 0; v < variants; v++) {
      const name = P.playedFor(action, v, P.CLIP_NAMES).name;
      if (!name || out.some((o) => o.name === name) || (P.SIPS as Record<string, SipRow>)[name]) continue;
      const long: number[] = [];
      long.push(...(LONG_STEPS[P === vince ? "Vince" : "Donnie"]![short(name)] ?? []));
      if (long.length > 0) out.push({ action, variant: v, name, long });
    }
  }
  return out;
};

interface Read { seconds: number; cases: number; long: number; moved: number; movedMost: number; movedAt: string; reached: number; notInside: number; late: number; lateMost: number; lateAt: string; furthest: number; counted: number; fast: number; fastStarts: number; fastMost: number; fastAt: string; wide: number; n0s: number[] }
const reads = new Map<string, Promise<Read>>();
/** `from`: "rest", or a sip's name (the clip begun as that sip's cutter). */
const readOf = (who: Man, from: string): Promise<Read> => {
  const key = `${who.who} ${from}`;
  let made = reads.get(key);
  if (!made) { made = readNow(who, from); reads.set(key, made); }
  return made;
};
const readNow = async (who: Man, from: string): Promise<Read> => {
  const t0 = performance.now();
  const { man, world } = await stageOf(who);
  const P = who.played;
  const s = world.men[who.who] as ManState;
  const write = (o: object): void => { Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o); };
  const rest = startOf("idle", 0, NIGHT_T0 - 400);
  const out: Read = { seconds: 0, cases: 0, long: 0, moved: 0, movedMost: 0, movedAt: "", reached: 0, notInside: 0, late: 0, lateMost: 0, lateAt: "", furthest: 0, counted: 0, fast: 0, fastStarts: 0, fastMost: 0, fastAt: "", wide: 0, n0s: [] };
  // the starts: [the tick the clip's action begins, the state the step before it is drawn from, that step's tick, the action's `before` chain, a name]
  const starts: { since: number; was: object; wasTick: number; chain: Start[]; cut: boolean; said: string }[] = [];
  if (from === "rest") {
    starts.push({ since: NIGHT_T0, was: { action: "idle", variant: 0, actionSince: rest.since, actionUntil: NIGHT_T0, before: null, befores: [], cut: false, cutOf: null }, wasTick: NIGHT_T0 - K, chain: [rest], cut: false, said: "from his rest" });
  } else {
    const sip = sipsOf(P).find((x) => x.name === from)!;
    const row = (P.SIPS as Record<string, SipRow>)[sip.name]!;
    const sipStart = startOf("sip", sip.variant, NIGHT_T0);
    const whole = { action: "sip", variant: sip.variant, actionSince: NIGHT_T0, actionUntil: NIGHT_T0 + row.steps * K, before: rest, befores: beforesAt(NIGHT_T0, [rest], keepOf(P)), cut: false, cutOf: null };
    const can: number[] = [];
    for (let c = 0; c < row.steps - 1; c++) if (wayHomeOf(row, c)) can.push(c);
    for (let i = 0; i < CUTS; i++) {
      const c = can[Math.floor(((i + 0.5) * can.length) / CUTS)]!;
      starts.push({ since: NIGHT_T0 + (c + 1) * K, was: whole, wasTick: NIGHT_T0 + c * K, chain: [sipStart, rest], cut: true, said: `${short(sip.name)} cut after step ${c}` });
    }
  }
  for (const clip of longClipsOf(P)) for (const st of starts) {
    write(st.was);
    const before = man.drawAt(world, st.wasTick).face.shoulders.yaw;
    const yaw: number[] = [], free: number[] = [], now: Shown["now"][] = [];
    for (let j = 0; j < READ; j++) {
      write({ action: clip.action, variant: clip.variant, actionSince: st.since, actionUntil: st.since + (READ + 12) * K, before: st.chain[0]!, befores: beforesAt(st.since, st.chain, keepOf(P)), cut: st.cut, cutOf: st.cut ? st.chain[0]! : null });
      const shown = man.drawAt(world, st.since + j * K);
      yaw.push(shown.face.shoulders.yaw);
      now.push({ ...shown.now });
      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);
    }
    out.cases++;
    const j0 = now.findIndex((n) => n.name === clip.name);
    if (j0 < 0) continue;
    const said = `${short(clip.name)} ${st.said}`;
    // (i) the hold
    let lastLong = -1;
    for (let j = j0; j < READ; j++) {
      const n = now[j]!;
      if (n.name !== clip.name || !clip.long.includes(n.step)) continue;
      if (j > 0 && now[j - 1]!.name === n.name && now[j - 1]!.step === n.step) continue;
      const was = j > 0 ? yaw[j - 1]! : before;
      const d = Math.abs(yaw[j]! - was) * DEG;
      out.long++;
      lastLong = j;
      if (d > HELD_WITHIN_DEGREES) out.moved++;
      if (d > out.movedMost) { out.movedMost = d; out.movedAt = `${said}, drawn step ${j + 1} (its step ${n.step}): the turn ${(was * DEG).toFixed(2)} -> ${(yaw[j]! * DEG).toFixed(2)} degrees`; }
    }
    // (ii) the turn goes on
    const b = j0 > 0 ? yaw[j0 - 1]! : before;
    let n0 = -1;
    for (let j = READ - 1; j >= j0; j--) {
      if (Math.abs(free[j]! - b) > shouldersBandAt(j - j0 + 1) + 1e-9) break;
      n0 = j;
    }
    out.furthest = Math.max(out.furthest, ...free.slice(j0).map((f) => Math.abs(f - b) * DEG));
    if (n0 >= 0) n0 = Math.max(n0, lastLong);
    if (n0 < 0 || n0 + REACH_MORE_STEPS >= READ) { out.notInside++; continue; }
    out.reached++;
    out.n0s.push(n0 + 1);
    let lateBy = 0, lateOff = 0;
    for (let j = n0 + REACH_MORE_STEPS; j < READ; j++) {
      const off = Math.abs(yaw[j]! - free[j]!) * DEG;
      if (off > REACHED_WITHIN_DEGREES) { lateBy = j - n0 - REACH_MORE_STEPS + 1; lateOff = Math.max(lateOff, off); }
    }
    if (lateBy > 0) out.late++;
    // no step of the turn over the band's pace, from the clip's first drawn step to the last of the count
    let fastHere = 0;
    for (let j = j0; j <= Math.min(READ - 1, n0 + REACH_MORE_STEPS); j++) {
      const i = j - j0 + 1;
      const moved = Math.abs(yaw[j]! - (j > 0 ? yaw[j - 1]! : before));
      const pace = shouldersBandAt(i) - shouldersBandAt(i - 1);
      out.counted++;
      if (moved * DEG > shouldersBandAt(9) * DEG - shouldersBandAt(8) * DEG + PACE_WITHIN_DEGREES) out.wide++;
      if ((moved - pace) * DEG <= PACE_WITHIN_DEGREES) continue;
      out.fast++;
      fastHere++;
      if ((moved - pace) * DEG > out.fastMost) { out.fastMost = (moved - pace) * DEG; out.fastAt = `${said}, drawn step ${j + 1} (the clip's drawn step ${i}): the turn moved ${(moved * DEG).toFixed(3)} degrees, the band widens ${(pace * DEG).toFixed(2)} on that step`; }
    }
    if (fastHere > 0) out.fastStarts++;
    if (lateBy > out.lateMost) { out.lateMost = lateBy; out.lateAt = `${said}: the pace alone reaches the look's own turn, and the clip's last step with no room is drawn, by drawn step ${n0 + 1}; the drawn turn still stands off the look's own ${lateBy + REACH_MORE_STEPS - 1} drawn steps after, by up to ${lateOff.toFixed(2)} degrees`; }
  }
  out.seconds = (performance.now() - t0) / 1000;
  return out;
};
const saidOf = (who: Man, from: string, r: Read): string =>
  `MEASURED ${who.who}, ${from === "rest" ? "from his rest" : `cutting ${short(from)}`}: ${r.seconds.toFixed(1)} s, ${r.cases} starts read ${READ} drawn steps each; (i) THE HOLD: ${r.long} first drawings of a step with no room, the turn moved on ${r.moved}, the most ${r.movedMost.toFixed(3)} degrees${r.movedAt ? ` (${r.movedAt})` : ""}; (ii) THE TURN GOES ON: the pace alone reaches the look's own turn inside the read in ${r.reached} starts (not inside it in ${r.notInside}; the look's own turn stood up to ${r.furthest.toFixed(2)} degrees from the turn before the clip), late in ${r.late}${r.lateAt ? ` (${r.lateAt})` : ""}; THE BAND'S PACE: ${r.fast} of ${r.counted} drawn steps of the count move the turn more than the band widens on that step, in ${r.fastStarts} of ${r.reached} starts, the most ${r.fastMost.toFixed(3)} degrees over${r.fastAt ? ` (${r.fastAt})` : ""}; PRINTED, NO BAR: ${r.wide} of them move it more than 1.5 degrees`;

// The counts as read on the line (agent/men-roadb-line), drawn steps of the count over the band's pace.
//
// WHAT A COUNT COUNTS: "A of B" = of the B drawn steps counted (a clip's first drawn step to the 10th after the drawn
// step, "n0", by which the pace alone lets the turn stand on the look's own), the A on which the drawn turn moves
// more than the band widens on that step. A higher A is worse; a higher B alone is more steps counted.
//
// MOVED BY THE FACES' LINE (src/faces/live.ts alone; MEASURED Dec 8, 2026, 5:17 to 5:20 AM MT, by laying that one file
// of the merge of this line with each of the faces' commits that touch it): 85958ff03 moves no row; c1c16b694
// (headShare 0.80 / eyeComfortYaw 10, Donnie only) moves Donnie's totals to 149, 600, 603, 600; 2bad8517 (the smooth
// head-yaw share) moves them on to 151, 606, 609, 606 and Vince's counts over to 79 and 78.
//
// DONNIE, RE-PINNED (the lead's B3581 (3), B3598 (3): "where the new number is no worse by what it counts, the old
// number beside the new"): the same steps over (17, 68, 65, 68; his list of steps over holds the same 218 lines on
// both trees); n0 stands one drawn step later on 3 of 8, 11 of 32, 12 of 32 and 11 of 32 starts, so that many more
// steps are counted. OLD: 17 of 148, 68 of 595, 65 of 597, 68 of 595. NOT COUNTED by these rows: on those starts the
// turn stands on the look's own one drawn step (4 ticks) later; the rows of N0 below pin n0 itself, start by start,
// so a further slip shows by name.
//
// VINCE, cutting sip.1 and sip.2: RED BY NAME, pushed so by the lead's order (B3598 (2)); the counts stay at 64 and
// 63 and the rows fail until the faces' owner's mend in src/faces/live.ts (B3577) is read against them. READ: 79 of
// 549 and 78 of 550, the totals and n0 the same (n0 moved on 0 of 81 starts). THE 15 STEPS over that were not over
// before, the same for sip.1 and for sip.2:
//   - the clip's drawn step 2 of call.1, call.2, push-a-bet.1, push-a-bet.2, push-a-bet.3, raise.1 and raise.2, each
//     begun as the sip's cutter after the sip's step 8 and after its step 20 (14 steps): the drawn turn moves 0.281
//     degrees against 0.25 (the look's own turn -5.375 -> -4.977 degrees, drawn -4.976);
//   - the clip's drawn step 8 of raise.3 begun after the sip's step 44 (1 step): 0.310 degrees against 0.25 (the
//     look's own -7.826 -> -6.280, drawn -7.515).
//
// TONIGHT'S READ OF THOSE TWO ROWS, A NOTE AND NO PIN (the lead's B6043 (2), Dec 10, 2026; scratch): each reads 27 of
// 551, against the pins 64 of 549 (sip.1) and 63 of 550 (sip.2). MEASURED 9:54 PM MT Dec 10, 2026, and again in the
// whole read of 10:06 PM MT Dec 10 to 12:08 AM MT Dec 11. No pin and no bar is changed by this note; the two rows
// stay RED BY NAME by B3598 (2). The 27 came with bb21df51 (his sips on an 18-step way home; the rows read 79 and 78
// on the commit before it), with no change of src/faces/live.ts.
const NOT_MET: Record<string, string> = {
  "Vince rest": "9 of 122",
  "Vince sip.1": "64 of 549",
  "Vince sip.2": "63 of 550",
  "Donnie rest": "17 of 151",
  "Donnie sip.1": "68 of 606",
  "Donnie sip.2": "65 of 609",
  "Donnie sip.3": "68 of 606",
};
/** The counts before the faces' c1c16b694 and 2bad8517, where a count is re-pinned: the old number stays in the row's title. */
const OLD: Record<string, string> = { "Donnie rest": "17 of 148", "Donnie sip.1": "68 of 595", "Donnie sip.2": "65 of 597", "Donnie sip.3": "68 of 595" };
/**
 * n0 itself (the lead's B3598 (3)): for each start that reaches, in the read's order (clip by clip, start by start),
 * the drawn step by which the pace alone lets the turn stand on the look's own and the clip's last step with no room
 * is drawn. MEASURED with the counts above.
 */
const N0: Record<string, string> = {
  "Vince rest": "9 starts: 3 3 3 3 3 3 3 3 8",
  "Vince sip.1": "36 starts: 9 19 19 16 9 19 19 17 9 19 19 16 9 19 19 16 9 19 19 17 9 19 19 17 9 19 19 16 9 19 19 17 14 24 24 17",
  "Vince sip.2": "36 starts: 9 19 19 16 9 19 19 17 9 19 19 16 9 19 19 16 9 19 19 17 9 19 19 17 9 19 19 16 9 19 19 17 14 24 24 17",
  "Donnie rest": "8 starts: 7 9 7 9 8 9 9 13",
  "Donnie sip.1": "32 starts: 12 20 20 13 14 22 22 14 12 20 20 13 14 22 22 14 13 21 21 13 14 22 22 14 14 22 22 14 18 26 26 18",
  "Donnie sip.2": "32 starts: 12 20 19 13 14 22 21 13 12 20 19 13 14 22 21 13 13 21 20 13 14 22 21 13 14 22 21 13 18 26 25 17",
  "Donnie sip.3": "32 starts: 12 21 21 13 14 23 23 14 12 21 21 13 14 23 23 14 13 22 22 13 14 23 23 14 14 23 23 14 18 27 27 18",
};
/**
 * VINCE'S TWO START LISTS RE-PINNED (the lead's B6036 (5), Dec 10, 2026: rows with no bar behind them, "rewritten to
 * the read now"; scratch). THE MOVER: bb21df51, his sips on an 18-step way home (B5749 (2)); the list was not what
 * that commit was made for, and why each start moved is NOT TRACED. The old lists stay in the rows' titles. Of the
 * 36 starts 27 stand earlier (by 1 to 3 drawn steps), 7 the same and 2 ONE DRAWN STEP LATER: the 12th, push-a-bet.3
 * begun as the cutter after the sip's last cut of four (after its step 36 on this clip), 15 to 16; the 24th,
 * call.3 after the same cut, 16 to 17. The same two on sip.1 and on sip.2. MEASURED 9:50 PM MT Dec 10, 2026.
 * THE TWO COUNTS beside them (64 of 549 and 63 of 550; they read 27 of 551) are NOT re-pinned here: B3598 (2), above.
 */
const N0_OLD: Record<string, string> = {
  "Vince sip.1": "36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 26 17",
  "Vince sip.2": "36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 27 17",
};
const N0_MOVED = "re-pinned by B6036 (5) to the read after bb21df51 (his 18-step way home): 27 starts earlier, 7 the same, 2 one drawn step later (the 12th, push-a-bet.3 after the sip's last cut, 15 to 16; the 24th, call.3 after the same cut, 16 to 17)";
/** Where n0 moved with the faces' two commits: the starts on which it stands one drawn step later than before them. */
const N0_LATER: Record<string, string> = { "Donnie rest": "3 of 8", "Donnie sip.1": "11 of 32", "Donnie sip.2": "12 of 32", "Donnie sip.3": "11 of 32" };

describe("the pace of the shoulders' turn, step by step (the man as the page draws him, rough; the lead's B3281 (3), B3287 (3))", () => {
  for (const who of MEN) for (const from of ["rest", ...sipsOf(who.played).map((x) => x.name)]) {
    const title = `${who.who}, ${from === "rest" ? "from his rest" : `cutting ${short(from)}`}`;
    const key = `${who.who} ${from === "rest" ? "rest" : short(from)}`;
    const was = NOT_MET[key] ?? "no count said";
    const old = OLD[key] ? `; before the faces' c1c16b694 and 2bad8517: ${OLD[key]}` : "";
    it(`${title}: the read is made, and its count is the one the row below says (${was} drawn steps of the count${old})`, async () => {
      const r = await readOf(who, from);
      console.log(saidOf(who, from, r));
      expect(r.reached).toBeGreaterThan(0);
      expect(`${r.late} of ${r.reached} starts late`).toBe(`0 of ${r.reached} starts late`);
      expect(`${r.fast} of ${r.counted}`).toBe(was);
    }, 240_000);
    it(`${title}: the drawn step by which the pace alone lets the turn stand on the look's own is, start by start, the one pinned (B3598 (3)${N0_LATER[key] ? `; one drawn step later than before the faces' c1c16b694 and 2bad8517 on ${N0_LATER[key]} starts` : ""}${N0_OLD[key] ? `; ${N0_MOVED}; before bb21df51: ${N0_OLD[key]}` : ""})`, async () => {
      const r = await readOf(who, from);
      expect(`${r.n0s.length} starts: ${r.n0s.join(" ")}`).toBe(N0[key] ?? "no step said");
    }, 240_000);
    it.fails(`NOT MET (B3287 (3)): ${title}: no drawn step of the count moves the turn more than the band widens on that step (read on the line: ${was} drawn steps over)`, async () => {
      const r = await readOf(who, from);
      expect(r.counted).toBeGreaterThan(0);
      expect(`${r.fast} of ${r.counted} drawn steps of the count over the band's pace`).toBe(`0 of ${r.counted} drawn steps of the count over the band's pace`);
    }, 240_000);
  }
});
