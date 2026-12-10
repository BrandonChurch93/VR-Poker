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
// SINCE B5474 (3) (Dec 9, 2026) the rows are the bar itself, plain, at 0 of each total: "THE ROWS ARE THE BAR ITSELF"
// below. The paragraphs on the counts further down say how each count came to be read; none of them is a pin now.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinDonnie, reachDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import * as donnie from "../src/scenes/donnie/built/played";
import { shouldersBandAt } from "../src/scenes/men/drawn";
import { registerReach } from "../src/scenes/men/reach";
import { wayHomeOf, type SipRow } from "../src/scenes/men/sip";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { BEFORES_STEPS, beforesAfterStart } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/character";
import { joinVince, reachVince, seatVince } from "../src/scenes/vince/built/man";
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
// THE ROWS ARE THE BAR ITSELF (the lead's B5474 (3), Dec 9, 2026: "tests/men.pacestep reads 0 steps over the pace on
// every row of both men. The pin rows are rewritten in ONE test commit, seen red on the base first, to the bar itself
// (0 of 549, 0 of 550, and Donnie's rows from expected fail to plain) ... No pin is fitted to what the build gives: if
// the build leaves a count over 0 the row stays red by name with its number"). Each row's count is now 0 of its
// total, and the row that was marked expected-fail is plain. READ ON THE BASE of that commit (fc23c308, MEASURED Dec
// 9, 2026, the numbers the rows held or read there): the counts of ON_THE_BASE below; a row is red there by its number.
const BAR: Record<string, string> = {
  "Vince rest": "0 of 122",
  "Vince sip.1": "0 of 549",
  "Vince sip.2": "0 of 550",
  "Donnie rest": "0 of 151",
  "Donnie sip.1": "0 of 606",
  "Donnie sip.2": "0 of 609",
  "Donnie sip.3": "0 of 606",
};
/** What each row read on fc23c308, before any mend of the pace: said in the row's title, held by nothing. */
const ON_THE_BASE: Record<string, string> = {
  "Vince rest": "9 of 122",
  "Vince sip.1": "79 of 549",
  "Vince sip.2": "78 of 550",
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
  "Vince sip.1": "36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 26 17",
  "Vince sip.2": "36 starts: 10 22 21 16 10 22 21 17 10 22 21 15 10 22 21 16 10 22 21 17 10 22 21 16 10 22 21 16 10 22 21 17 15 27 27 17",
  "Donnie rest": "8 starts: 7 9 7 9 8 9 9 13",
  "Donnie sip.1": "32 starts: 12 20 20 13 14 22 22 14 12 20 20 13 14 22 22 14 13 21 21 13 14 22 22 14 14 22 22 14 18 26 26 18",
  "Donnie sip.2": "32 starts: 12 20 19 13 14 22 21 13 12 20 19 13 14 22 21 13 13 21 20 13 14 22 21 13 14 22 21 13 18 26 25 17",
  "Donnie sip.3": "32 starts: 12 21 21 13 14 23 23 14 12 21 21 13 14 23 23 14 13 22 22 13 14 23 23 14 14 23 23 14 18 27 27 18",
};
/** Where n0 moved with the faces' two commits: the starts on which it stands one drawn step later than before them. */
const N0_LATER: Record<string, string> = { "Donnie rest": "3 of 8", "Donnie sip.1": "11 of 32", "Donnie sip.2": "12 of 32", "Donnie sip.3": "11 of 32" };

describe("the pace of the shoulders' turn, step by step (the man as the page draws him, rough; the lead's B3281 (3), B3287 (3))", () => {
  for (const who of MEN) for (const from of ["rest", ...sipsOf(who.played).map((x) => x.name)]) {
    const title = `${who.who}, ${from === "rest" ? "from his rest" : `cutting ${short(from)}`}`;
    const key = `${who.who} ${from === "rest" ? "rest" : short(from)}`;
    const was = BAR[key] ?? "no count said";
    const old = `; on fc23c308: ${ON_THE_BASE[key] ?? "not read"}${OLD[key] ? `; before the faces' c1c16b694 and 2bad8517: ${OLD[key]}` : ""}`;
    it(`${title}: the read is made, and its count is the bar's (${was} drawn steps of the count${old})`, async () => {
      const r = await readOf(who, from);
      console.log(saidOf(who, from, r));
      expect(r.reached).toBeGreaterThan(0);
      expect(`${r.late} of ${r.reached} starts late`).toBe(`0 of ${r.reached} starts late`);
      expect(`${r.fast} of ${r.counted}`).toBe(was);
    }, 240_000);
    it(`${title}: the drawn step by which the pace alone lets the turn stand on the look's own is, start by start, the one pinned (B3598 (3)${N0_LATER[key] ? `; one drawn step later than before the faces' c1c16b694 and 2bad8517 on ${N0_LATER[key]} starts` : ""})`, async () => {
      const r = await readOf(who, from);
      expect(`${r.n0s.length} starts: ${r.n0s.join(" ")}`).toBe(N0[key] ?? "no step said");
    }, 240_000);
    it(`THE BAR (B3287 (3), B5474 (3)): ${title}: no drawn step of the count moves the turn more than the band widens on that step (read on fc23c308: ${ON_THE_BASE[key] ?? "not read"} drawn steps over)`, async () => {
      const r = await readOf(who, from);
      expect(r.counted).toBeGreaterThan(0);
      expect(`${r.fast} of ${r.counted} drawn steps of the count over the band's pace`).toBe(`0 of ${r.counted} drawn steps of the count over the band's pace`);
    }, 240_000);
  }
});

// THE NIGHTS' PLAYS (the lead's B5576 (2), Dec 9, 2026: "the 185 starts ... do not stand for the nights. The nights'
// worst plays are not among them ... So tests/men.pacestep gains starts for those three plays, bars first in a
// words-only commit ...; a row red there is said by name, none is pinned"). The bars, before these rows:
// prints/pace-rule-read/pacestep.nights.bars.txt on agent/men-glass-holds-prints 9699053054bc9eebf1ac8789afd3ce27eeb553c8
// (N1 to N6). The start is the night's own: night.first of the play's seed, the made-up player playing, stepped to
// the whole step before the action's first tick; the man rough, drawn by steps with his reach registered, on every
// tick as the page draws him. THE BAR is K1's words: on each whole step of the action, its first to its 33rd or its
// last where that is sooner, the drawn turn of the shoulders moves from the whole step before by no more than the
// band widens on that step, within PACE_WITHIN_DEGREES. No count is pinned and no row is marked.
const NIGHT_STEPS = 33;
const NIGHT_PLAYS = [
  { key: "P1", who: "Vince", seed: 1987, action: "idle", variant: 0, since: 29660, lookSince: 29660 },
  { key: "P2", who: "Donnie", seed: 1987, action: "play with his chain", variant: 0, since: 62232, lookSince: 62244 },
  { key: "P3", who: "Donnie", seed: 2, action: "laugh", variant: 2, since: 48068, lookSince: 48072 },
] as const;
type NightPlay = (typeof NIGHT_PLAYS)[number];
interface NightRead { seconds: number; there: string; counted: number; fast: number; fastMost: number; fastAt: string; furthest: number; furthestAt: string; turns: string }
interface NightStage { step(n: number): void; world: World; man(who: "Vince" | "Donnie"): Promise<Built>; last: Promise<unknown> }
const nightStages = new Map<number, Promise<NightStage>>();
const nightStageOf = (seed: number): Promise<NightStage> => {
  let made = nightStages.get(seed);
  if (!made) {
    made = (async () => {
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const held = new Map<string, unknown>();
      const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
      const men = new Map<string, Promise<Built>>();
      const make = async (who: "Vince" | "Donnie"): Promise<Built> => {
        const low = who.toLowerCase();
        const b = await parseGlb(repoPath("public", "assets", "men", `${low}-body.rough.glb`));
        const h = await parseGlb(repoPath("public", "assets", "men", `${low}-head.rough.glb`));
        const o = { config, body: b.scene, animations: b.animations, tier: "rough", head: headOf(who, "rough", h.scene), lines, stepped: true } as never;
        if (who === "Donnie") {
          const m = joinDonnie(o); seatDonnie(m, config);
          const r = reachDonnie(m, config);
          if (!r) throw new Error("Donnie: no reach");
          registerReach(r);
          return m as unknown as Built;
        }
        const m = joinVince(o); seatVince(m, config);
        const r = reachVince(m, config);
        if (!r) throw new Error("Vince: no reach");
        registerReach(r);
        return m as unknown as Built;
      };
      return {
        step: (n: number) => { night.engine.step(n); },
        world: night.engine.world as World,
        man: (who: "Vince" | "Donnie") => { let m = men.get(who); if (!m) { m = make(who); men.set(who, m); } return m; },
        last: Promise.resolve(),
      };
    })();
    nightStages.set(seed, made);
  }
  return made;
};
const nightReads = new Map<string, Promise<NightRead>>();
/** The plays of one night are read in the order of their ticks, each after the one before it. */
const nightReadOf = (p: NightPlay): Promise<NightRead> => {
  let made = nightReads.get(p.key);
  if (!made) {
    made = (async () => {
      const stage = await nightStageOf(p.seed);
      const after = stage.last;
      let done!: () => void;
      stage.last = new Promise<void>((ok) => { done = ok; });
      try {
        await after;
        return await nightReadNow(stage, p);
      } finally { done(); }
    })();
    nightReads.set(p.key, made);
  }
  return made;
};
const nightReadNow = async (stage: NightStage, p: NightPlay): Promise<NightRead> => {
  const t0 = performance.now();
  const man = await stage.man(p.who);
  const w = stage.world;
  const m = w.men[p.who] as ManState;
  const out: NightRead = { seconds: 0, there: "the start is there", counted: 0, fast: 0, fastMost: 0, fastAt: "", furthest: 0, furthestAt: "", turns: "" };
  const notThere = (why: string): NightRead => { out.there = `the start is not there: ${why}`; out.seconds = (performance.now() - t0) / 1000; return out; };
  if (w.tick > p.since - K) return notThere(`the night stands on tick ${w.tick}, past ${p.since - K}`);
  while (w.tick < p.since - K && !w.game.over) stage.step(Math.min(400, p.since - K - w.tick));
  if (w.tick !== p.since - K) return notThere(`the night ends on tick ${w.tick}`);
  let was = man.drawAt(w, w.tick).face.shoulders.yaw;
  const turns: string[] = [`before ${(was * DEG).toFixed(4)}`];
  let lookSeen = p.lookSince < p.since;
  for (let i = 1; i <= NIGHT_STEPS; i++) {
    let shown: Shown | null = null;
    for (let k = 0; k < K; k++) { stage.step(1); shown = man.drawAt(w, w.tick); }
    const tick = p.since + (i - 1) * K;
    if (w.tick !== tick) return notThere(`the night stands on tick ${w.tick}, not on ${tick}`);
    if (m.action !== p.action || m.variant !== p.variant || m.actionSince !== p.since) {
      if (i === 1) return notThere(`on tick ${tick} he plays ${m.action}.${m.variant} begun on tick ${m.actionSince}`);
      break;
    }
    if (tick === p.lookSince) { if (m.lookSince !== p.lookSince) return notThere(`on tick ${tick} the look was last changed on tick ${m.lookSince}`); lookSeen = true; }
    const yaw = shown!.face.shoulders.yaw;
    const free = man.drawAt(w, w.tick, { paced: false }).face.shoulders.yaw;
    const moved = Math.abs(yaw - was), pace = shouldersBandAt(i) - shouldersBandAt(i - 1);
    out.counted++;
    turns.push(`${i}:${(yaw * DEG).toFixed(4)}`);
    if ((moved - pace) * DEG > PACE_WITHIN_DEGREES) {
      out.fast++;
      if ((moved - pace) * DEG > out.fastMost) { out.fastMost = (moved - pace) * DEG; out.fastAt = `whole step ${i} (tick ${tick}, ${short(shown!.now.name)} step ${shown!.now.step}): the turn ${(was * DEG).toFixed(4)} -> ${(yaw * DEG).toFixed(4)} degrees, moved ${(moved * DEG).toFixed(4)}, the band widens ${(pace * DEG).toFixed(2)}`; }
    }
    const off = Math.abs(yaw - free) * DEG;
    if (off > out.furthest) { out.furthest = off; out.furthestAt = `whole step ${i} (tick ${tick}): drawn ${(yaw * DEG).toFixed(4)}, the look's own ${(free * DEG).toFixed(4)} degrees`; }
    was = yaw;
  }
  if (!lookSeen) return notThere(`the action ended before tick ${p.lookSince}, where the look was to change`);
  out.turns = turns.join(" ");
  out.seconds = (performance.now() - t0) / 1000;
  return out;
};
const nightTitleOf = (p: NightPlay): string => `${p.key}: ${p.who}, night.first seed ${p.seed}, ${p.action}.${p.variant} from tick ${p.since}, the look changed on tick ${p.lookSince}`;
const nightSaidOf = (p: NightPlay, r: NightRead): string =>
  `MEASURED ${nightTitleOf(p)}: ${r.seconds.toFixed(1)} s; ${r.there}; ${r.fast} of ${r.counted} whole steps over the band's pace${r.fast > 0 ? `, the most over by ${r.fastMost.toFixed(4)} degrees: ${r.fastAt}` : ""}; ` +
  `NO BAR: the drawn turn furthest from the look's own ${r.furthest.toFixed(4)} degrees${r.furthestAt ? `, ${r.furthestAt}` : ""}; the drawn turn, whole step by whole step, degrees: ${r.turns}`;

describe("the pace of the shoulders' turn on the nights' own plays (the man rough, by steps, on the night itself; the lead's B5576 (2))", () => {
  for (const p of NIGHT_PLAYS) {
    it(`THE BAR (K1's words on a play of the night, B5576 (2)): ${nightTitleOf(p)}: the start is there, and no whole step of the action, its first to its ${NIGHT_STEPS}rd, moves the drawn turn more than the band widens on that step`, async () => {
      const r = await nightReadOf(p);
      console.log(nightSaidOf(p, r));
      expect(r.there).toBe("the start is there");
      expect(r.counted).toBeGreaterThan(0);
      expect(`${r.fast} of ${r.counted} whole steps over the band's pace`).toBe(`0 of ${r.counted} whole steps over the band's pace`);
    }, 240_000);
  }
});
