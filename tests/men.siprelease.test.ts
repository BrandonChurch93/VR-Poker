// THE HEAD'S STEP WHILE A SIP GIVES THE LOOK BACK (the lead's B2145 (3), B2163 (3), Dec 6, 2026): "the release is
// spread so that the head's step there is under 0.24 rad, row first on that tick".
//
// The tick: seed 1987, tick 111,320, Vince's sip.1 on step 43. A look at the player begun inside the sip (tick
// 111,288) is given back as the sip's share comes off (src/scenes/men/sip.ts, `sipShareAt`: 1.000, 0.926, 0.741,
// 0.500, 0.259, 0.074, 0 over steps 39 to 45), on top of the clip's own turn of the head's mount home. MEASURED by
// the holds' builder's probe: the head's step there is 0.1946 rad on agent/men-glass-holds-lookheld 3f1c8cd6, and
// 0.2940 rad with the faces' 6.0 degree eye cap c43292ee laid on it (scratch a1941b8c; the faces' owner's own
// reading too): the cap makes the head take 43.1 degrees of that look where 30.3 stood, and the share gives back
// 0.241 of it in the one step.
//
// What it reads, so that it still reads the fault when a night moves and the tick with it: whole nights of seeds
// 2, 1987 and 3 (the kept nights of tests/men.headturn), Vince and Donnie drawn by their own `drawAt` on every
// drawn step (4 ticks), rough files, silent lengths, lines from the disk. A step is read when the share the sip
// has taken off (`sipOff`) is smaller on it than on the drawn step before: the look is being given back. On each
// such step the head's step is the angle between the mount's turn in the room on it and on the step before, as
// tests/men.headturn reads it.
//
// The bar: Vince's head's step under 0.24 rad on every such step (the lead's number, said here and not tuned
// toward). Donnie's is printed and does not fail: the ruling names Vince's step, and Donnie's has no number yet.
// The tick 111,320 of seed 1987 is printed by name while that night still has a sip giving the look back there.
//
// THE MEND (the lead's B2182 (3), written on top of the men's c51ac0e8): Vince's own release in
// src/scenes/men/sip.ts, SIP_RELEASE: the six steps after `back` each give back the same sixth of the look's turn
// (0.167 where the common share's two middle steps give back 0.241 each). Its shape has a row of its own below.
// MEASURED with the faces' cap c43292ee laid on (a scratch, never pushed): 9 of Vince's steps were not under
// 0.24 rad with the common share (0.2940 at the named tick; 0.2669 and 0.2619 on steps 42 and 43 of four other
// sips); with his own release 0, the named tick 0.2381 and no other step over 0.1923.
//
// DONNIE'S HEAD AT MOST 0.20 RAD (the lead's B3804 (2), Dec 8, 2026: "Row first: Donnie's largest head step in any
// sip release of the three nights at most 0.20 rad (red today)"). The faces' owner's finding (his mail of 9:44 AM
// MT that day): the faces' 2bad8517 (`youBlendAt`, src/faces/live.ts) turns Donnie's head about 0.21 rad farther
// toward the player at rest, and sip.2's release (SIP_RELEASE.Donnie's `short`, 0.26, 0.28, 0.26, 0.1, 0.1) gives
// back 0.28 of that in the one step: his largest step went 0.1744 -> 0.2306 rad (MEASURED by this file on the
// joiner's f4a01da7 with the holds' lay merged, sip.2 step 30). The row reads the same steps of the same nights as
// the row above (the nights are walked once for both) and holds Donnie's largest to 0.20 rad; the 0.24 bar above
// stands for both men as it was.
//
// THE ROW READS THE SHARE'S PART OF THE STEP (the lead's B3856 (2), Dec 8, 2026: "The row stays whole (the walk home
// after a cut too), but it reads the share's part of a step, the look's own turn taken out, against 0.20; a step
// whose total is over 0.20 is named to the faces' owner with its tick"). The case that asked for it: seed 2, tick
// 31,040, sip.1 walked home after a cut while his look goes from Sal to the player: the whole step 0.2154 rad, of
// which the look's own turn is the larger part and is the faces' to answer.
// How the part is read, on every step of Donnie's on which the share comes off: he is drawn twice more on that
// step by his own `drawAt` with a face handed in (`face`), the clip's step and the look as read on this step the
// same in both: once with the face as it was drawn, once with that face's head (yaw, pitch, roll) and shoulders
// (yaw) scaled back to the shares of the drawn step before (the head's by his head's own share where he has one,
// `lookOffsAt`'s `head`; the shoulders' by `sipOff`). The share's part is the angle between the mount's turn in
// the room in the two. So neither the look's own turn nor the clip's own turn of the mount is in it (the lead's
// B3878: "the look's own turn and the clip's own turn of the mount are both out, and 0.20 reads the share alone").
// MEASURED when the row was rewritten (three nights, 311 such steps of his): with the common fall for his head 33
// steps' parts over 0.20 rad, the largest 0.2216 (sip.2 step 30); with his head's own five fifths none, the largest
// 0.1710 (sip.2 step 29); the mount drawn with the drawn face handed in at most 0.000384 rad from the mount as
// drawn, in both. MEASURED again on the tree as it stands (5b25f055: his face's first read in a tick takes the
// shoulders' share for the head too, and the second, drawn, read the head's own; src/scenes/donnie/built/man.ts):
// none over 0.20 rad, the largest 0.1706 (sip.2 step 29: seed 2 tick 11,844 and seed 1987 tick 7,080; seed 3's
// largest 0.1645, sip.3 step 34), the reader's own check 0.000384 rad; the 0.1710 above was read before that line.
// The whole
// step is still read and printed: one over 0.20 rad is printed by name with its tick and does not fail this row
// (the 0.24 row above still fails on a whole step). MEASURED lines say how far the mount drawn with the drawn face
// handed in stands from the mount as drawn (the reader's own check; it holds no bar).
//
// THE SUM ON THE SAME STEPS (the lead's B4078 (1), (3), Dec 8, 2026: "the row first, red on 806bc55c (the sum
// against the drawn head root on every drawn step of Donnie's sip releases, three nights; bar at most 0.0001 rad
// ...)"; "If the row shows the same on Vince's ... sips ... take them into the same row"). world.men.<man>.headDrawn
// (src/scenes/men/headsum.ts) says where his head is drawn; its header's own words are that the face is "asked
// twice as the drawer asks it". Since 5b25f055 Donnie's drawer eases the first of its two reads by the shoulders'
// share for the head too, and the sum still eased its first read by the head's own, so the eyes the second read is
// asked from stood up to 9 mm apart in the two (a print of the reads, film, seed 1987, sip.2 steps 29 to 32). The
// row: on every drawn step on which a sip's share comes off (the steps of the rows above, the same walk), right
// after the step's own drawing, the angle between the sum's `q` of that tick and the head root's turn in the room
// as drawn is at most 0.0001 rad, for Vince and for Donnie; a step with no sum fails it too. The angle is read by
// `angleOf` (not by an acos, which reads up to 0.0003 rad where there is next to none). MEASURED lines say the
// same angle, with no bar, on the other drawn steps a share is partly on and on the drawn steps left (the men are
// drawn here alone, with no table and no sound's list read; tests/men.headdrawn.test.ts holds the bars of a night).
// MEASURED, this file alone: on 53cdfe29 (the row over 806bc55c, before the mend) 1 failed | 7 passed (8), 193 s:
// Donnie over 0.0001 rad on 15 of 50 such steps (seed 2), 76 of 139 (seed 1987) and 49 of 122 (seed 3), farthest
// 0.005487, 0.005487 and 0.004291 rad (sip.2 step 31 twice, sip.3 step 36); Vince over on 0 of 48, 72 and 6,
// farthest 0.000022, 0.000027 and 0.000019 rad. On 2dae11c4 (the sum's first read eased as the drawer's, one read
// in src/scenes/men/headsum.ts) 8 passed (8), 187 s: Donnie over on 0, farthest 0.000030, 0.000031 and 0.000030
// rad; Vince's three numbers the same. A count of three nights, not a proof.
//
// THE RISE: THE SHARE'S PART WHILE A SIP'S SHARE GOES ON (the lead's B4332 (1), Dec 8, 2026: "a row seen red first
// in tests/men.siprelease (22 of 277 steps over 0.20, the largest 0.2281); the head's and the neck's own rise in
// five fifths; the shoulders' riseByStep untouched"). The rows above read the steps on which a share comes off;
// no row read the steps on which it goes on, before the grab. The case that asked for it: the page's night (film,
// the sound's list read, seed 2), Donnie's sip.2 begun at tick 12,288 while he looks at the player (the face's
// head yaw 0.70 rad): his head's step 0.2352 rad at tick 12,300 and 0.2223 at tick 12,304, of which the share's
// part is 0.2081 and 0.2088 (the look's own turn 0.0207 and 0.0080, the clip's own 0.0301 and 0.0188): his rise's
// list (SIP_RELEASE.Donnie's `riseByStep`, 0.1, 0.12, 0.28, 0.28, 0.22, bound by his wrists) takes 0.28 of the
// look off his head on each of the clip's steps 3 and 4.
// The row: on every drawn step of Donnie's on which the share the sip has taken off (the shoulders' or his head's
// own) is larger than on the drawn step before (the same walk, the same nights), the share's part of his head's step is at most 0.20 rad, read as
// the release's row reads it (`sharePartOf`: the face as drawn against that face scaled back to the shares of the
// step before). On a step that ends at a full share the face as drawn has no look left in it and cannot be scaled
// back: there the part read is the angle between the mount drawn with the face of the drawn step before handed in
// and the mount drawn with the face as drawn (`facePartOf`), which holds the share's part and the look's own turn
// of that step together (the look's own turn cannot be taken out of it there), and the same bar is held to the
// two together. After the two more drawings the step's own drawing is made again, so that the walk goes on from
// what the rows above read. The whole step is printed, and one over 0.20 rad is named with its tick and does not
// fail this row.
// MEASURED, this file alone: on 1bc25764 (the row over 0089def2, before the mend) 1 failed | 8 passed (9), 196 s:
// the share's part over 0.20 rad on 6 of 47 such steps (seed 2), 10 of 123 (seed 1987) and 6 of 107 (seed 3),
// largest 0.2281, 0.2281 and 0.2269 rad (sip.2 step 4 twice, sip.1 step 4); the whole step over it on 6, 13 and 9,
// largest 0.2534 rad; 9, 24 and 21 of the steps end at a full share. On 93d17924 (the head and neck's own rise,
// `headRise`, five equal fifths; src/scenes/men/sip.ts) 9 passed (9), 198 s: the share's part over on 0, largest
// 0.1725, 0.1725 and 0.1717 rad; the whole step over 0.20 rad on 0, 0 and 2 (seed 3 ticks 43,328 and 43,332,
// sip.2 steps 1 and 2: 0.2257 and 0.2304 rad, the share's part 0.1000 and 0.0648; the look had turned to Sal 20
// ticks before the sip). The page's night (a scratch probe, film, seed 2): the five steps of that rise are
// 0.1801, 0.1803, 0.1818, 0.1716 and 0.1665 rad whole (they were 0.1118, 0.1316, 0.2352, 0.2223 and 0.1792).
// A count of three nights and one, not a proof.
// WHAT THE MEND MOVED IN THE ROWS ABOVE, said as it is. The walk home after a cut at the clip's step 1 gives back
// 0.2 of the head's turn where it gave 0.1: seed 2 tick 31,040, the whole step 0.2154 -> 0.2391 rad (the 0.24 row
// has 0.0009 rad of room there), its share's part 0.0421 -> 0.0846 rad. No other number of the rows above moved.
// THE SUM ON THE STEPS OF A RISE (the lead's B4380 (1), B4402 (2), Dec 8, 2026: "the row first (Donnie's rise
// steps taken into the sum's row, bar 0.0001 rad)"; "the mend in the test alone, a second Donnie joined as the
// page joins him, the sum's row reading his head root from that one on its release and rise steps; headsum.ts and
// man.ts untouched"). world.men.Donnie.headDrawn is the page's sum, the face smooth (src/scenes/men/headsum.ts:
// "smooth, as the game's page draws it"), and the page joins Donnie smooth (src/scenes/donnie/built/index.ts,
// `let stepped = false`, handed to his load); `joinDonnie` alone, as this file joins the men for its other rows,
// joins him in steps. The sum's row now holds every drawn step of Donnie's on which a sip's share goes on too, and
// reads Donnie's head root, on its release and rise steps, from a second Donnie joined `stepped: false` and drawn
// on that tick; the angle from the join in steps is printed beside it with no bar. Vince's steps are read from
// the join in steps as before. Donnie's rise steps left the two no-bar lines for the row (his "partly on" line
// holds 0 steps on the three nights now).
// MEASURED, this file alone: on 25a9165e (the row, read from the join in steps, before the mend) 1 failed | 8
// passed (9), 197 s: the sum over 0.0001 rad on 0 of 47 rise steps (seed 2), 0 of 123 (seed 1987) and 8 of 107
// (seed 3), farthest 0.004076 rad (seed 3 tick 61,712, sip.3 step 2), all 8 in three sips of seed 3 begun 20 to 44
// ticks after the look changed (before the head's own rise it was 1 step, 0.000189 rad). On a146ef0a (the row
// read from the page's join) 9 passed (9), 221 s: over on 0 of the 277 rise steps, farthest 0.000022 rad on each
// night; on the release steps over on 0, farthest 0.000030, 0.000031 and 0.000030 rad (the same as from the join
// in steps); from the join in steps the rise's farthest stays 0.004076 rad (no bar). Read at seed 3 tick 61,708
// by a scratch probe (on 93d17924, rough, Node, `startNight` of night.first in capture with autoplay and no list
// read, Donnie drawn on every fourth tick; that tick is donnie.action.sip.3 step 1 there). MEASURED, each named by
// what it is (B4666 (1); an earlier wording of this line gave the first pair as the drawer's): the face Donnie's
// own `drawAt` returns reads the shoulders' yaw 0.045888 and the head's -0.105232 joined in steps, and 0.025648
// and -0.087397 joined smooth; the sum's face read `stepped: true` (a scratch copy of src/scenes/men/headsum.ts)
// reads 0.045881 and -0.105242. So the two joins split one look differently between head and shoulders there, and
// with the head's own share beside the shoulders' that split no longer falls out of the head root's turn. Where
// the two joins part there, MEASURED Dec 8, 2026 on 93d17924 (the same night, every tick drawn, a scratch copy of
// src/scenes/donnie/built/man.ts with hooks that only read): on tick 61,703, the tick before the sip's first, both
// joins draw the shoulders at 0.059713 (smooth: 0.037225 before the body's whole-step hold, held to 0.059713);
// `paceBeforeOf` reads the face of that tick without the hold (line 422 there) and answers 0.059713 joined in
// steps, 0.037225 joined smooth, and the drawn yaw differs on ticks 61,704 to 61,715 by at most 0.022489 rad.
// With that one read taken at the body's last whole step in the scratch copy, the two joins draw the same yaw on
// every tick of 60,000 to 64,000 and tick 61,708 reads 0.045888 and -0.105232 in both. Not mended here: the line
// is in Donnie's man.ts, not this builder's to write, and the ruling is the lead's (B4380 (1), B4666 (2)).
// A count of three nights, not a proof.
// NOT MET, by name, printed by the rows and not failed (B4380 (2), (3)): the whole step in the rise at seed 3
// ticks 43,328 and 43,332 (0.2257 and 0.2304 rad; the share's part 0.1000 and 0.0648, the look's own turn 0.1125
// and 0.1529). THIN: seed 2 tick 31,040 at 0.2391 rad against the 0.24, 0.0009 rad of room.
// The other list read once (0.1 then four of 0.225, a scratch tree): the share's part over on 0 of 277 (largest
// 0.1899), the whole step over 0.20 rad on 5 (largest 0.2555), tick 31,040 at 0.2154; by the lead's rule (no more
// than 2 whole steps over) the five fifths stay (B4402 (1)).
// THE NIGHTS ARE THE PAGE'S (the lead's B4861 (2), Dec 9, 2026: "the three files should read the nights the page
// plays"). The sound's list is read first (src/sound/testing/listread.ts), so a line lasts its voice file's
// length as on the page in a capture and the nights fall otherwise: every number above this paragraph is of
// nights with no list read, which the page does not play, and the ticks named above are those nights' ticks.
// No bar moved (0.24 for the release, 0.20 for the share's part; the rise's whole steps over 0.20 stay named
// NOT MET and not failed, and their count over the three nights is printed).
// MEASURED on d46192fa with the list read first (a scratch copy, rough, Node: 9 passed (9), 240 s; line for line
// what cf3cf59d read), against no list read (cf3cf59d, 9 passed (9)):
//   the release (bar 0.24): 0 steps not under it both ways; the largest whole step 0.2391 -> 0.1902 rad (seed 3
//     Donnie tick 76,420). Seed 2 tick 31,040 (0.2391, the thin one) is no release step of the list's night, and
//     no sip gives the look back at tick 111,320 of seed 1987 there (the named tick's line says so).
//   the rise: 277 -> 340 drawn steps; the share's part over 0.20 on 0 both ways (the largest 0.1725 both ways);
//     THE WHOLE STEP OVER 0.20, NOT MET: 2 steps -> 7: seed 1987 Donnie ticks 6,064 (0.2618 rad, the look's own
//     turn 0.1890), 93,548 (0.2166) and 93,552 (0.2336); seed 3 ticks 70,552 (0.2257), 70,556 (0.2304), 77,536
//     (0.2166) and 77,540 (0.2336). The largest whole step in the rise 0.2304 -> 0.2618 rad.
//   steps on which a sip gives the look back: Vince 48, 72, 6 -> 24, 48, 18 (seeds 2, 1987, 3); Donnie 50, 139,
//     122 -> 102, 148, 132. The sum against the head root as drawn: over 0.0001 rad on 0 steps both ways.
// READ AGAIN (the lead's B5749 (1); words only, no bar and no row moved). The numbers above are of d46192fa and
// of older trees. MEASURED Dec 10, 2026, 1:28 to 1:32 AM MT on c999a1d6 (the line scratch/men_builder-b5552-merge),
// this file alone, the list read first, rough, Node: 10 passed of 10, 197 s:
//   the release (bar 0.24): 0 steps not under it; the largest whole step 0.1858 rad (Donnie, sip.2 step 29:
//     seed 2 tick 12,404, seed 1987 tick 13,728, seed 3 tick 14,428); the largest share's part 0.1706 rad.
//   the rise: 365 drawn steps (95, 132 and 138 on seeds 2, 1987 and 3); the share's part over 0.20 on 0, the
//     largest 0.1847 rad (seed 1987 tick 94,636); THE WHOLE STEP OVER 0.20: 0 steps, the largest 0.1927 rad;
//     no NOT MET line is printed by the run. Of those steps 210 are of a sip begun inside a look's ease: the
//     whole step over 0.20 on 0 of them and on 0 of the other rises.
//   steps on which a sip gives the look back: Vince 24, 48, 36 (seeds 2, 1987, 3); Donnie 106, 148, 157. The
//     sum against the head root as drawn: over 0.0001 rad on 0 steps.
// So on that tree the seven whole steps named NOT MET above read 0. Which commit made it so: UNKNOWN by run.
// A count of three nights, not a proof; the rows' prints still say "NOT MET, each named above, not failed"
// beside the count, and name none.
import { readFileSync } from "node:fs";
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { lookFromNow } from "../src/faces/live";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { headReleaseOf, lookEased, lookOffAt, lookOffsAt, SIP_EASE_MINUS, SIP_EASE_PLUS, releaseFallOf, SIP_EASE_STEPS, SIP_RELEASE, sipShareAt, type SipRow } from "../src/scenes/men/sip";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [2, 1987, 3] as const;
type Man = "Vince" | "Donnie";
const MEN: readonly Man[] = ["Vince", "Donnie"];
/** The bar for both men (Vince: B2145 (3); Donnie: B2284 (3)), radians of the head's turn in one drawn step while a sip gives the look back. */
const UNDER_RAD = 0.24;
/** Donnie's own bar (the lead's B3804 (2), B3856 (2)): the share's part of his head's turn in one drawn step while a sip gives the look back is at most this. */
const DONNIE_AT_MOST_RAD = 0.2;
/** The lead's B4078 (1): on a drawn step on which a sip's share comes off, the head's sum's turn stands at most this from the head root as drawn, radians. */
const SUM_AT_MOST_RAD = 0.0001;
/** A print and no bar (the lead's B4380 (2)): a largest step with less than this of room under the 0.24 is named as thin, radians. */
const THIN_ROOM_RAD = 0.005;
/** The tick the ruling names. */
const NAMED = { seed: 1987, tick: 111320 } as const;

const k = config.clock.tickHz / config.clock.puppetStepHz;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

interface Turned { head: { yaw: number; pitch: number; roll: number }; shoulders: { yaw: number } }
interface Shown { now: { name: string; step: number; as: string }; drawn: { name: string; step: number }; face: Turned; sipOff: number }
interface Drawer { drawAt(world: World, tick: number, options?: { face: Turned }): Shown; root: THREE.Object3D; body: { mount: THREE.Object3D }; head: { root: THREE.Object3D } }
/** Donnie's sips as the made file of his body's clips has them (src/scenes/donnie/built/seconds.json). */
const DONNIE_SIPS = new Map(Object.entries((JSON.parse(readFileSync(new URL("../src/scenes/donnie/built/seconds.json", import.meta.url), "utf8")) as { sips: Record<string, SipRow> }).sips));
/** The share of the look's turn taken off Donnie's head and neck on a drawn step: his head's own where he has one, the shoulders' where not. */
const headShareOf = (shown: Shown): number => {
  const offs = lookOffsAt(DONNIE_SIPS, shown.now as never, undefined, undefined, SIP_RELEASE.Donnie) as { off: number; head?: number };
  if (offs.off !== shown.sipOff) throw new Error(`the made file's sips give ${offs.off} where the drawer took off ${shown.sipOff} (${shown.now.name} step ${shown.now.step})`);
  return offs.head ?? offs.off;
};
const _drawnFace = new THREE.Quaternion(), _held = new THREE.Quaternion(), _between = new THREE.Quaternion();
/**
 * The angle between two turns, radians, from the vector and the scalar part of the turn between them. (The acos of
 * their dot, three's `angleTo`, cannot tell an angle under about 0.0003 rad from the last digits of the numbers.
 * MEASURED on the sum's row: 0.000273 rad read by it on a step where the yaw, the pitch and the roll between the
 * two were each under 0.00003 rad.)
 */
const angleOf = (a: THREE.Quaternion, b: THREE.Quaternion): number => {
  _between.copy(a).invert().multiply(b);
  return 2 * Math.atan2(Math.hypot(_between.x, _between.y, _between.z), Math.abs(_between.w));
};
/**
 * The share's part of the step being drawn (B3856 (2)): the angle between the mount drawn with the face as drawn
 * and the mount drawn with that face scaled back to the shares of the drawn step before, radians; and how far
 * the first of the two stands from the mount as drawn (`asDrawn`).
 */
const sharePartOf = (man: Drawer, w: World, shown: Shown, was: { off: number; head: number }, now: { off: number; head: number }, asDrawn: THREE.Quaternion): { part: number; apart: number } => {
  if (!(now.off < 1) || !(now.head < 1)) throw new Error(`a share came off and stands at ${now.off} (the head's ${now.head}) on tick ${w.tick}`);
  const kh = (1 - was.head) / (1 - now.head), ks = (1 - was.off) / (1 - now.off);
  const f = shown.face;
  const held: Turned = { ...f, head: { yaw: f.head.yaw * kh, pitch: f.head.pitch * kh, roll: f.head.roll * kh }, shoulders: { yaw: f.shoulders.yaw * ks } };
  man.drawAt(w, w.tick, { face: f });
  man.root.updateMatrixWorld(true);
  man.body.mount.getWorldQuaternion(_drawnFace);
  man.drawAt(w, w.tick, { face: held });
  man.root.updateMatrixWorld(true);
  man.body.mount.getWorldQuaternion(_held);
  return { part: _drawnFace.angleTo(_held), apart: _drawnFace.angleTo(asDrawn) };
};
/**
 * The look's own turn of the step being drawn (B4380 (3)): the angle between the mount drawn with the face as drawn
 * scaled back to the shares of the drawn step before and the mount drawn with the face of the drawn step before
 * handed in, radians. The share's part and the clip's own turn of the mount are both out of it.
 */
const lookPartOf = (man: Drawer, w: World, shown: Shown, was: { off: number; head: number }, now: { off: number; head: number }, before: Turned): number => {
  const kh = (1 - was.head) / (1 - now.head), ks = (1 - was.off) / (1 - now.off);
  const f = shown.face;
  const held: Turned = { ...f, head: { yaw: f.head.yaw * kh, pitch: f.head.pitch * kh, roll: f.head.roll * kh }, shoulders: { yaw: f.shoulders.yaw * ks } };
  man.drawAt(w, w.tick, { face: held });
  man.root.updateMatrixWorld(true);
  man.body.mount.getWorldQuaternion(_held);
  man.drawAt(w, w.tick, { face: before });
  man.root.updateMatrixWorld(true);
  man.body.mount.getWorldQuaternion(_drawnFace);
  return _held.angleTo(_drawnFace);
};
/** A copy of a face's turns, kept for the drawn step after it. */
const faceOf = (f: Turned): Turned => ({ ...f, head: { ...f.head }, shoulders: { ...f.shoulders } });
/**
 * The face's part of the step being drawn, for a step that ends at a full share (B4332 (1)): the angle between the
 * mount drawn with the face of the drawn step before handed in and the mount drawn with the face as drawn, radians
 * (the share's part and the look's own turn of this step together; the clip's own turn of the mount is out of
 * it); and how far the second of the two stands from the mount as drawn (`asDrawn`).
 */
const facePartOf = (man: Drawer, w: World, shown: Shown, before: Turned, asDrawn: THREE.Quaternion): { part: number; apart: number } => {
  man.drawAt(w, w.tick, { face: before });
  man.root.updateMatrixWorld(true);
  man.body.mount.getWorldQuaternion(_held);
  man.drawAt(w, w.tick, { face: shown.face });
  man.root.updateMatrixWorld(true);
  man.body.mount.getWorldQuaternion(_drawnFace);
  return { part: _drawnFace.angleTo(_held), apart: _drawnFace.angleTo(asDrawn) };
};
const men = async (): Promise<{ drawn: Record<Man, Drawer>; pageDonnie: Drawer }> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  // Donnie once more, joined as the game's page joins him: the face smooth (src/scenes/donnie/built/index.ts,
  // `let stepped = false`, handed to his load; `joinDonnie` alone joins him in steps). world.men.Donnie.headDrawn is
  // the page's sum (src/scenes/men/headsum.ts: "smooth, as the game's page draws it"), so the sum's row reads his
  // head root from this one (the lead's B4380 (1), B4402 (2)). Every other row reads the join in steps, as before.
  const pb = await parseGlb(file("donnie", "body")), ph = await parseGlb(file("donnie", "head"));
  const page = joinDonnie({ config, body: pb.scene, animations: pb.animations, head: headOf("Donnie", "rough", ph.scene), lines, stepped: false } as never);
  seatDonnie(page, config);
  return { drawn: { Vince: vince as unknown as Drawer, Donnie: donnie as unknown as Drawer }, pageDonnie: page as unknown as Drawer };
};

/** How far the head's sum stands from the head root as drawn over some steps: the count, the steps with no sum, the farthest, the steps over the bar. */
interface SumRead { steps: number; none: number; far: number; at: string; over: string[]; inSteps: number; inStepsAt: string }
const noSum = (): SumRead => ({ steps: 0, none: 0, far: 0, at: "none", over: [], inSteps: 0, inStepsAt: "none" });
/** Donnie's steps on which a sip's share goes on: the count, those ending at a full share, the largest share's part, those over the bar, the whole steps over it, the reader's own check. */
interface RiseRead { steps: number; full: number; part: number; partAt: string; partOver: string[]; whole: number; wholeOver: string[]; apart: number; inEase: number; inEaseOver: string[]; inEaseWhole: number; otherOver: number }
/**
 * A RISE BEGUN INSIDE A LOOK'S EASE (the lead's B4922 (3)): true where the head's aim of his look, as the faces'
 * own `lookFromNow` gives it from his slice, was still on its way at `tick` (not yet where that same function
 * says it ends). No number of the faces' is read here: the aim on its way against the aim at the end.
 */
const headOnItsWay = (w: World, tick: number): boolean => {
  const at = lookFromNow(w as never, "Donnie", tick, config).head;
  const end = lookFromNow(w as never, "Donnie", Number.POSITIVE_INFINITY, config).head;
  return at[0] !== end[0] || at[1] !== end[1] || at[2] !== end[2];
};
interface Read { rise: RiseRead; steps: number; most: number; at: string; notUnder: string[]; over: string[]; named: string | null; part: number; partAt: string; partOver: string[]; apart: number; sum: SumRead; sumRise: SumRead; sumPartly: SumRead; sumRest: SumRead }
const night = (seed: number, drawn: Record<Man, Drawer>, pageDonnie: Drawer): Record<Man, Read> => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const q = new THREE.Quaternion(), drawnHead = new THREE.Quaternion(), summed = new THREE.Quaternion();
  const was = {} as Record<Man, { q: THREE.Quaternion; off: number; head: number; face: Turned } | null>;
  const read = {} as Record<Man, Read>;
  for (const m of MEN) { was[m] = null; read[m] = { rise: { steps: 0, full: 0, part: 0, partAt: "none", partOver: [], whole: 0, wholeOver: [], apart: 0, inEase: 0, inEaseOver: [], inEaseWhole: 0, otherOver: 0 }, steps: 0, most: 0, at: "none", notUnder: [], over: [], named: null, part: 0, partAt: "none", partOver: [], apart: 0, sum: noSum(), sumRise: noSum(), sumPartly: noSum(), sumRest: noSum() }; }
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick >= 200000) break;
    played.engine.step(1);
    if (w.tick % k !== 0) continue;
    for (const m of MEN) {
      const man = drawn[m];
      const shown = man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      man.body.mount.getWorldQuaternion(q);
      // The head's sum of this tick (world.men.<man>.headDrawn) against the head root as this step's own drawing left it.
      man.head.root.getWorldQuaternion(drawnHead);
      const sumQ = w.men[m].headDrawn?.q;
      let sumApart = sumQ ? angleOf(drawnHead, summed.set(sumQ[0], sumQ[1], sumQ[2], sumQ[3])) : null;
      const head = m === "Donnie" ? headShareOf(shown) : shown.sipOff;
      const before = was[m];
      if (before === null) { was[m] = { q: q.clone(), off: shown.sipOff, head, face: faceOf(shown.face) }; continue; }
      const rad = before.q.angleTo(q);
      const gaveBack = shown.sipOff < before.off;
      const shares = { off: before.off, head: before.head };
      const where = `seed ${seed} ${m} tick ${w.tick} (${shown.drawn.name} step ${shown.drawn.step}): the head's step ${rad.toFixed(4)} rad; the share taken off ${before.off.toFixed(3)} to ${shown.sipOff.toFixed(3)}`;
      const faceBefore = before.face;
      before.q.copy(q);
      before.off = shown.sipOff;
      before.head = head;
      before.face = faceOf(shown.face);
      const r = read[m];
      // A step of Donnie's on which a sip's share goes on (the rise, B4332 (1)).
      const rising = m === "Donnie" && (shown.sipOff > shares.off || head > shares.head);
      // The sum on this step: with the steps a share comes off (the row's), with Donnie's steps a share goes on (the row's too, B4380 (1)), with the others a share is partly on, or with the rest.
      const s = gaveBack ? r.sum : rising ? r.sumRise : shown.sipOff > 0 && shown.sipOff < 1 ? r.sumPartly : r.sumRest;
      // Donnie's steps of the sum's row: the head root is the page's join's (the face smooth), drawn on this tick
      // (B4380 (1), B4402 (2)); the angle from the join in steps is kept beside it, with no bar.
      const paged = m === "Donnie" && (gaveBack || rising);
      if (paged) {
        if (sumApart !== null && sumApart > s.inSteps) { s.inSteps = sumApart; s.inStepsAt = `tick ${w.tick} (${shown.drawn.name} step ${shown.drawn.step})`; }
        pageDonnie.drawAt(w, w.tick);
        pageDonnie.root.updateMatrixWorld(true);
        pageDonnie.head.root.getWorldQuaternion(drawnHead);
        sumApart = sumQ ? angleOf(drawnHead, summed.set(sumQ[0], sumQ[1], sumQ[2], sumQ[3])) : null;
      }
      s.steps++;
      if (sumApart === null) s.none++;
      else {
        const sumWhere = `seed ${seed} ${m} tick ${w.tick} (${shown.drawn.name} step ${shown.drawn.step}): the sum ${sumApart.toFixed(6)} rad from the head root as ${paged ? "the page's join draws it" : "drawn"}; the share taken off ${shares.off.toFixed(3)} to ${shown.sipOff.toFixed(3)}`;
        if (sumApart > s.far) { s.far = sumApart; s.at = sumWhere; }
        if ((gaveBack || rising) && !(sumApart <= SUM_AT_MOST_RAD)) s.over.push(sumWhere);
      }
      if (rising) {
        // The rise (B4332 (1)): two more drawings of this step, then the step's own drawing again.
        const g = r.rise;
        const full = !(shown.sipOff < 1) || !(head < 1);
        const { part, apart } = full ? facePartOf(man, w, shown, faceBefore, q) : sharePartOf(man, w, shown, shares, { off: shown.sipOff, head }, q);
        // Beside a whole step over the bar, the look's own turn of it (B4380 (3)); a step that ends at a full share has it in its part already.
        const look = !full && !(rad <= DONNIE_AT_MOST_RAD) ? lookPartOf(man, w, shown, shares, { off: shown.sipOff, head }, faceBefore) : null;
        man.drawAt(w, w.tick);
        const whereOf = `${where}; the head's share ${shares.head.toFixed(3)} to ${head.toFixed(3)}; ${full ? "the share's part and the look's own turn together (a full share)" : "the share's part"} ${part.toFixed(4)} rad`;
        g.steps++;
        if (full) g.full++;
        if (part > g.part) { g.part = part; g.partAt = whereOf; }
        if (!(part <= DONNIE_AT_MOST_RAD)) g.partOver.push(whereOf);
        g.whole = Math.max(g.whole, rad);
        if (!(rad <= DONNIE_AT_MOST_RAD)) g.wholeOver.push(look === null ? whereOf : `${whereOf}; the look's own turn ${look.toFixed(4)} rad`);
        // The rise of a sip begun inside a look's ease (B4922 (3)): the look changed on or before the sip's own
        // first tick, and the head's aim was still on its way at that tick.
        const st = w.men.Donnie;
        if (st.action === "sip" && st.lookSince <= st.actionSince && headOnItsWay(w, st.actionSince)) {
          g.inEase++;
          g.inEaseWhole = Math.max(g.inEaseWhole, rad);
          if (!(rad <= DONNIE_AT_MOST_RAD)) g.inEaseOver.push(`${where}; the look changed on tick ${st.lookSince}, the sip began on tick ${st.actionSince}${look === null ? "" : `; the look's own turn ${look.toFixed(4)} rad`}`);
        } else if (!(rad <= DONNIE_AT_MOST_RAD)) g.otherOver++;
        g.apart = Math.max(g.apart, apart);
      }
      if (!gaveBack) continue;
      r.steps++;
      if (rad > r.most) { r.most = rad; r.at = where; }
      if (!(rad < UNDER_RAD)) r.notUnder.push(where);
      if (m === "Donnie") {
        // The two more drawings of this step; the next step's own drawing poses him again.
        const { part, apart } = sharePartOf(man, w, shown, shares, { off: shown.sipOff, head }, q);
        const whereOf = `${where}; the head's share ${shares.head.toFixed(3)} to ${head.toFixed(3)}; the share's part ${part.toFixed(4)} rad`;
        if (!(rad <= DONNIE_AT_MOST_RAD)) r.over.push(whereOf);
        if (part > r.part) { r.part = part; r.partAt = whereOf; }
        if (!(part <= DONNIE_AT_MOST_RAD)) r.partOver.push(whereOf);
        r.apart = Math.max(r.apart, apart);
      }
      if (seed === NAMED.seed && w.tick === NAMED.tick) r.named = where;
    }
  }
  return read;
};
/** The three nights, walked once for the rows that read them. */
let walked: Promise<Record<number, Record<Man, Read>>> | null = null;
const nights = (): Promise<Record<number, Record<Man, Read>>> =>
  (walked ??= (async () => {
    const { drawn, pageDonnie } = await men();
    const all: Record<number, Record<Man, Read>> = {};
    for (const seed of SEEDS) all[seed] = night(seed, drawn, pageDonnie);
    return all;
  })());

// The page's nights (the lead's B4861 (2)): the sound's list is read before any night of this file is played.
beforeAll(async () => { const read = await readTheList(); console.log(`LISTREAD ${read.said}`); });

describe("the head's step while a sip gives the look back, over whole nights of seeds 2, 1987 and 3 (B2145 (3))", () => {
  it("a drawn step is 4 ticks", () => {
    expect(k).toBe(4);
  });

  // VINCE'S RELEASE IS EIGHT (the lead's B6036 (3), Dec 10, 2026: "for Vince's release after back the eight stands in
  // the place of the six. ... B706 (1) stands for every other release, Donnie's among them"). THE OLD PIN: "Vince's
  // own release is the six drawn steps after `back`, each giving back the same sixth" (six sixths, B706 (1)'s six),
  // which stood till b6d9ada6 wrote the eight for the clip of bb21df51 (B5762 (3)) and read red from then ("expected
  // 8 to be 6"). The 0.24 rad rows below are not touched by this.
  const VINCE_EIGHT = [0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748];
  it("Vince's own release is the eight drawn steps after `back` (B6036 (3); six sixths till b6d9ada6): 0.1959, 0.165, 0.1924, 0.1666, 0.0658, 0.064, 0.0755, 0.0748 of the turn, the largest 0.1959; all of the look is back at `back` + 8; nothing up to `back` is changed", () => {
    const row: SipRow = { grab: 12, back: 39, steps: 60, top: 25, lowers: 30 };
    const own = SIP_RELEASE.Vince!;
    expect(own.fall, "his release, entry by entry").toEqual(VINCE_EIGHT);
    expect(own.fall.length).toBe(8);
    expect(own.fall.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(Math.max(...own.fall), "the largest part of the turn given back in one drawn step").toBe(0.1959);
    for (let s = 0; s <= row.back; s++) expect(sipShareAt(row, s, own), `step ${s}`).toBe(sipShareAt(row, s));
    for (let s = row.back + 1; s < row.steps; s++) {
      const gaveBack = sipShareAt(row, s - 1, own) - sipShareAt(row, s, own);
      expect(gaveBack, `step ${s}`).toBeCloseTo(VINCE_EIGHT[s - row.back - 1] ?? 0, 12);
    }
    // What the eight costs the look: 0.1503 of the turn still off at `back` + 6 and 0.0748 at `back` + 7, where six
    // sixths left none; all of it is back from `back` + 8 on.
    expect(sipShareAt(row, row.back + 6, own), "still off at `back` + 6").toBeCloseTo(0.1503, 12);
    expect(sipShareAt(row, row.back + 7, own), "still off at `back` + 7").toBeCloseTo(0.0748, 12);
    for (let s = row.back + 8; s < row.steps; s++) expect(sipShareAt(row, s, own), `step ${s}: all back from \`back\` + 8`).toBe(0);
    // The common share's largest step after `back`, for the two to be read side by side.
    let common = 0;
    for (let s = row.back + 1; s < row.steps; s++) common = Math.max(common, sipShareAt(row, s - 1) - sipShareAt(row, s));
    console.log(`MEASURED the largest part of the look's turn given back in one drawn step: the common share ${common.toFixed(3)}, Vince's own ${Math.max(...own.fall).toFixed(4)}`);
    expect(common).toBeGreaterThan(Math.max(...own.fall));
    // A clip with fewer steps after `back` than his release has: the common share.
    const short: SipRow = { ...row, steps: row.back + 4 };
    for (let s = 0; s < short.steps; s++) expect(sipShareAt(short, s, own)).toBe(sipShareAt(short, s));
    // What the drawer takes: every share of his, the plus side's and the minus side's too, is his release after `back`.
    const rows = new Map([["sip", row]]);
    const plays = (step: number) => ({ as: "PLAYS", name: "sip", step }) as never;
    for (let s = row.back; s < row.steps; s++) {
      const share = sipShareAt(row, s, own);
      expect(lookOffAt(rows, plays(s), own)).toBe(share);
      expect(lookOffsAt(rows, plays(s), SIP_EASE_PLUS.Vince, SIP_EASE_MINUS.Vince, own)).toEqual({ off: share, plus: share, minus: share });
      expect(lookOffAt(rows, plays(s))).toBe(sipShareAt(row, s));
    }
  });

  // HIS LIST IS READ ONLY BY A CLIP LONG ENOUGH FOR IT (the lead's B6036 (4)(c), Dec 10, 2026: "each of Vince's two
  // sips has at least 8 drawn steps after back, so that a shorter clip turns red by name and does not fall to the
  // common share unseen"). `sipShareAt` gives a man's own release only to a clip with at least as many steps after
  // `back` as the list has entries; a shorter one takes the common share (largest step 0.241) and says nothing.
  // MEASURED Dec 10, 2026: both have exactly 8 (43 steps, `back` 34): no room.
  it("each of Vince's two sips has at least 8 drawn steps after `back`, as many as his release has entries: a shorter clip would fall to the common share unseen (B6036 (4)(c))", () => {
    const his = Object.entries((JSON.parse(readFileSync(new URL("../src/scenes/vince/built/seconds.json", import.meta.url), "utf8")) as { sips: Record<string, SipRow> }).sips);
    expect(his.map(([name]) => name)).toEqual(["vince.action.sip.1", "vince.action.sip.2"]);
    const need = 8;
    expect(SIP_RELEASE.Vince!.fall.length, "the entries of his release").toBe(need);
    for (const [name, row] of his) {
      const left = row.steps - 1 - row.back;
      console.log(`MEASURED ${name}: ${left} drawn steps after \`back\` (${row.steps} steps, back ${row.back}); his release has ${need} entries`);
      expect(left, `${name}: drawn steps after \`back\``).toBeGreaterThanOrEqual(need);
      expect(releaseFallOf(row, SIP_RELEASE.Vince!), `${name}: the list this clip reads`).toBe(SIP_RELEASE.Vince!.fall);
      // His list is the one read: one step after `back` the share is 1 less its first entry, not the common ease's.
      expect(sipShareAt(row, row.back + 1, SIP_RELEASE.Vince!), `${name}: the share one step after \`back\``).toBeCloseTo(1 - SIP_RELEASE.Vince!.fall[0]!, 12);
    }
  });

  it("Donnie's own release: a tenth each on a sip's last two fast steps, a list of its own for the sip that ends a step sooner; no fall over the common share's largest; nothing from the grab to `back` is changed", () => {
    const own = SIP_RELEASE.Donnie!;
    // His three sips as the made file of his body's clips has them (src/scenes/donnie/built/seconds.json).
    const his = Object.entries((JSON.parse(readFileSync(new URL("../src/scenes/donnie/built/seconds.json", import.meta.url), "utf8")) as { sips: Record<string, SipRow> }).sips);
    expect(his.map(([name, row]) => `${name} ${row.steps - 1 - row.back}`)).toEqual(["donnie.action.sip.1 6", "donnie.action.sip.2 5", "donnie.action.sip.3 6"]);
    expect(Object.keys(own.short ?? {})).toEqual(["5"]);
    let common = 0, largest = 0;
    for (const [name, row] of his) {
      const fall = releaseFallOf(row, own);
      const left = row.steps - 1 - row.back;
      // Every step the clip has after `back` is his release's (B706 (1): nothing again 6 steps after `back`).
      expect(fall.length, name).toBe(left);
      expect(fall.length).toBeLessThanOrEqual(SIP_EASE_STEPS);
      expect(fall).toBe(left === 5 ? own.short![5] : own.fall);
      expect(fall.reduce((a, b) => a + b, 0), name).toBeCloseTo(1, 12);
      // The two fast steps that end the clip: a tenth each (the wrist's steps there are the long ones).
      expect(fall.slice(-2), name).toEqual([0.1, 0.1]);
      // Before the grab the share is his own rise by the clip's step since the lead's B2853 (SIP_RELEASE.Donnie's
      // `riseByStep`; tests/men.farwrists.test.ts holds it): this loop began at step 0 before that.
      for (let s = row.grab; s <= row.back; s++) expect(sipShareAt(row, s, own), `${name} step ${s}`).toBe(sipShareAt(row, s));
      for (let s = row.back + 1; s < row.steps; s++) {
        expect(sipShareAt(row, s - 1, own) - sipShareAt(row, s, own), `${name} step ${s}`).toBeCloseTo(fall[s - row.back - 1]!, 12);
        common = Math.max(common, sipShareAt(row, s - 1) - sipShareAt(row, s));
      }
      expect(sipShareAt(row, row.steps - 1, own)).toBe(0);
      largest = Math.max(largest, ...fall);
      const rows = new Map([["sip", row]]);
      for (let s = row.back; s < row.steps; s++) expect(lookOffAt(rows, { as: "PLAYS", name: "sip", step: s } as never, own)).toBe(sipShareAt(row, s, own));
    }
    console.log(`MEASURED the largest part of the look's turn given back in one drawn step in Donnie's sips: the common share ${common.toFixed(3)}, his own ${largest.toFixed(3)}`);
    expect(largest).toBeLessThan(common);
    // A sip with fewer steps after `back` than a list has keeps the common share (as Vince's does).
    const tight: SipRow = { grab: 6, back: 29, steps: 34, top: 15, lowers: 20 };
    for (let s = tight.grab; s < tight.steps; s++) expect(sipShareAt(tight, s, own)).toBe(sipShareAt(tight, s));
  });

  it("Donnie's head and neck give the look back by a list of their own, five equal fifths after `back`, and take it off by five equal fifths before the grab; his shoulders' shares are not changed by either; Vince has none (B3804 (2), B4332 (1))", () => {
    const own = SIP_RELEASE.Donnie!;
    expect(own.headFall).toEqual([0.2, 0.2, 0.2, 0.2, 0.2]);
    expect(own.headRise).toEqual([0.2, 0.2, 0.2, 0.2, 0.2]);
    // The shoulders' rise is the wrists' (tests/men.farwrists.test.ts) and is not the head's to move (B4332 (1)).
    expect(own.riseByStep).toEqual([0.1, 0.12, 0.28, 0.28, 0.22]);
    expect(SIP_RELEASE.Vince!.headRise).toBeUndefined();
    expect(SIP_RELEASE.Vince!.headFall).toBeUndefined();
    expect(headReleaseOf(SIP_RELEASE.Vince)).toBeNull();
    const headOwn = headReleaseOf(own)!;
    expect(headReleaseOf(own)).toBe(headOwn);
    // Until B4332 (1) this read `toBe(own.riseByStep)`: the head and neck rose by the shoulders' list.
    expect(headOwn.riseByStep).toBe(own.headRise);
    expect(headReleaseOf({ fall: [1], headFall: [1], riseByStep: own.riseByStep! })!.riseByStep).toBe(own.riseByStep);
    const his = Object.entries((JSON.parse(readFileSync(new URL("../src/scenes/donnie/built/seconds.json", import.meta.url), "utf8")) as { sips: Record<string, SipRow> }).sips);
    expect(his.length).toBe(3);
    for (const [name, row] of his) {
      const rows = new Map([["sip", row]]);
      for (let s = 0; s < row.steps; s++) {
        const d = { as: "PLAYS", name: "sip", step: s } as never;
        const both = lookOffsAt(rows, d, undefined, undefined, own);
        // The shoulders' share is the one it was, on every step.
        expect(both.off, `${name} step ${s}`).toBe(lookOffAt(rows, d, own));
        expect(both.plus).toBe(both.off);
        expect(both.minus).toBeUndefined();
        // The head and neck's: a fifth more on each of the clip's first five steps (every sip of his grabs at
        // step 5 or later), all off from there to `back`, then a fifth less on each of five steps, then none.
        // (Until B4332 (1): "the same up to `back`", `toBe(both.off)` on every step up to it.)
        const after = s - row.back;
        expect(row.grab).toBeGreaterThanOrEqual(5);
        if (s < row.grab) expect(both.head, `${name} step ${s}`).toBeCloseTo(Math.min(1, 0.2 * s), 12);
        else if (after <= 0) expect(both.head, `${name} step ${s}`).toBe(both.off);
        else expect(both.head, `${name} step ${s}`).toBeCloseTo(Math.max(0, 1 - 0.2 * after), 12);
        if (s > 0) expect(lookOffsAt(rows, { as: "PLAYS", name: "sip", step: s - 1 } as never, undefined, undefined, own).head! - both.head!, `${name} step ${s}`).toBeLessThanOrEqual(0.2 + 1e-12 + (s <= row.grab ? 1 : 0));
        if (s > 0) expect(both.head! - lookOffsAt(rows, { as: "PLAYS", name: "sip", step: s - 1 } as never, undefined, undefined, own).head!, `${name} step ${s}, the rise`).toBeLessThanOrEqual(0.2 + 1e-12);
      }
      expect(lookOffsAt(rows, { as: "PLAYS", name: "sip", step: row.steps - 1 } as never, undefined, undefined, own).head).toBe(0);
    }
    // What the face takes: the head by its own share, the shoulders by theirs; with no `head` both by the one.
    const face = { head: { yaw: 0.5, pitch: 0.2, roll: 0.1 }, shoulders: { yaw: 0.3 } } as never;
    const got = lookEased(face, { off: 0.46, plus: 0.46, head: 0.6 }) as unknown as { head: { yaw: number; pitch: number; roll: number }; shoulders: { yaw: number } };
    expect(got.shoulders.yaw).toBeCloseTo(0.3 * 0.54, 12);
    expect(got.head.yaw).toBeCloseTo(0.5 * 0.4, 12);
    expect(got.head.pitch).toBeCloseTo(0.2 * 0.4, 12);
    expect(got.head.roll).toBeCloseTo(0.1 * 0.4, 12);
    expect(lookEased(face, { off: 0.46, plus: 0.46 })).toEqual(lookEased(face, 0.46));
    expect(lookEased(face, { off: 0, plus: 0, head: 0 })).toBe(face);
    const headOnly = lookEased(face, { off: 0, plus: 0, head: 0.2 }) as unknown as { head: { yaw: number }; shoulders: { yaw: number } };
    expect(headOnly.shoulders.yaw).toBe(0.3);
    expect(headOnly.head.yaw).toBeCloseTo(0.5 * 0.8, 12);
  });

  it("Vince's head and Donnie's turn under 0.24 rad in every drawn step on which a sip's share comes off (Donnie's bar: the lead's B2284 (3))", async () => {
    const all = await nights();
    const notUnder: string[] = [];
    for (const seed of SEEDS) {
      const read = all[seed]!;
      for (const m of MEN) {
        const r = read[m];
        console.log(`MEASURED seed ${seed} ${m}: ${r.steps} drawn steps on which a sip gives the look back; ${r.notUnder.length} not under ${UNDER_RAD.toFixed(2)} rad; largest: ${r.at}`);
        if (seed === NAMED.seed && m === "Vince") console.log(`MEASURED the named tick: ${r.named ?? `no sip gives the look back at tick ${NAMED.tick} of seed ${NAMED.seed} in this night`}`);
        for (const o of r.notUnder) console.log(`NOT UNDER ${o}`);
        if (r.most < UNDER_RAD && UNDER_RAD - r.most < THIN_ROOM_RAD) console.log(`THIN, named and not failed here (B4380 (2)): ${(UNDER_RAD - r.most).toFixed(4)} rad of room under ${UNDER_RAD.toFixed(2)}: ${r.at}`);
        expect(r.steps).toBeGreaterThan(0);
        notUnder.push(...r.notUnder);
      }
    }
    expect(notUnder).toEqual([]);
  }, 900_000);

  it("the share's part of Donnie's head's step (the look's own turn and the clip's own turn of the mount both out of it) is at most 0.20 rad on every drawn step on which a sip's share comes off, the walk home after a cut too, over the three nights; a whole step over 0.20 rad is named with its tick and does not fail here (the lead's B3804 (2), B3856 (2), B3878)", async () => {
    const all = await nights();
    const over: string[] = [];
    let most = 0, whole = 0, apart = 0;
    for (const seed of SEEDS) {
      const r = all[seed]!.Donnie;
      console.log(`MEASURED seed ${seed} Donnie: ${r.steps} drawn steps on which a sip gives the look back; the share's part over ${DONNIE_AT_MOST_RAD.toFixed(2)} rad on ${r.partOver.length}; the whole step over it on ${r.over.length}; the largest share's part: ${r.partAt}`);
      for (const o of r.partOver) console.log(`OVER ${o}`);
      for (const o of r.over) console.log(`THE WHOLE STEP OVER ${DONNIE_AT_MOST_RAD.toFixed(2)} rad, named for the faces' owner and not failed here (B3856 (2)): ${o}`);
      expect(r.steps).toBeGreaterThan(0);
      over.push(...r.partOver);
      most = Math.max(most, r.part);
      whole = Math.max(whole, r.most);
      apart = Math.max(apart, r.apart);
    }
    console.log(`MEASURED Donnie over the three nights, in a sip's release and its walk home: the largest share's part ${most.toFixed(4)} rad against ${DONNIE_AT_MOST_RAD.toFixed(2)}; the largest whole step ${whole.toFixed(4)} rad`);
    console.log(`MEASURED the reader's own check: the mount drawn with the drawn face handed in stands at most ${apart.toFixed(6)} rad from the mount as drawn`);
    expect(over).toEqual([]);
  }, 900_000);

  it("the share's part of Donnie's head's step is at most 0.20 rad on every drawn step on which a sip's share goes on (the rise before the grab), over the three nights; on a step that ends at a full share the look's own turn is read with it; a whole step over 0.20 rad is named with its tick and does not fail here (the lead's B4332 (1))", async () => {
    const all = await nights();
    const over: string[] = [];
    let steps = 0, most = 0, whole = 0, apart = 0, wholeOver = 0;
    for (const seed of SEEDS) {
      const g = all[seed]!.Donnie.rise;
      wholeOver += g.wholeOver.length;
      console.log(`MEASURED seed ${seed} Donnie: ${g.steps} drawn steps on which a sip's share goes on (${g.full} of them end at a full share); the share's part over ${DONNIE_AT_MOST_RAD.toFixed(2)} rad on ${g.partOver.length}; the whole step over it on ${g.wholeOver.length}; the largest share's part: ${g.partAt}`);
      for (const o of g.partOver) console.log(`OVER IN THE RISE ${o}`);
      for (const o of g.wholeOver) console.log(`NOT MET, named and not failed here (B4332 (1), B4380 (3)): THE WHOLE STEP OVER ${DONNIE_AT_MOST_RAD.toFixed(2)} rad in the rise: ${o}`);
      expect(g.steps).toBeGreaterThan(0);
      over.push(...g.partOver);
      steps += g.steps;
      most = Math.max(most, g.part);
      whole = Math.max(whole, g.whole);
      apart = Math.max(apart, g.apart);
    }
    console.log(`MEASURED Donnie over the three nights, in a sip's rise: ${steps} drawn steps; the share's part over ${DONNIE_AT_MOST_RAD.toFixed(2)} rad on ${over.length}, the largest ${most.toFixed(4)} rad; the largest whole step ${whole.toFixed(4)} rad; the whole step over ${DONNIE_AT_MOST_RAD.toFixed(2)} rad on ${wholeOver} (NOT MET, each named above, not failed)`);
    console.log(`MEASURED the reader's own check in the rise: the mount drawn with the drawn face handed in stands at most ${apart.toFixed(6)} rad from the mount as drawn`);
    expect(over).toEqual([]);
  }, 900_000);

  it("Donnie's head's whole step is at most 0.20 rad on every drawn step of a rise whose sip began inside a look's ease: the look changed on or before the sip's first tick and the head's aim (the faces' lookFromNow) was still on its way at it (the lead's B4922 (3)), over the three nights", async () => {
    const all = await nights();
    const over: string[] = [];
    let steps = 0, most = 0, other = 0;
    for (const seed of SEEDS) {
      const g = all[seed]!.Donnie.rise;
      console.log(`MEASURED seed ${seed} Donnie: ${g.inEase} of the ${g.steps} drawn steps of a rise are of a sip begun inside a look's ease; the whole step over ${DONNIE_AT_MOST_RAD.toFixed(2)} rad on ${g.inEaseOver.length} of them, the largest ${g.inEaseWhole.toFixed(4)} rad; over it on ${g.otherOver} steps of the other rises (NOT MET there, named by the row above, not failed)`);
      for (const o of g.inEaseOver) console.log(`OVER IN A RISE BEGUN INSIDE A LOOK'S EASE ${o}`);
      over.push(...g.inEaseOver);
      steps += g.inEase;
      most = Math.max(most, g.inEaseWhole);
      other += g.otherOver;
    }
    console.log(`MEASURED Donnie over the three nights, the rises of sips begun inside a look's ease: ${steps} drawn steps; the whole step over ${DONNIE_AT_MOST_RAD.toFixed(2)} rad on ${over.length}, the largest ${most.toFixed(4)} rad; over it on ${other} steps of the other rises`);
    expect(steps).toBeGreaterThan(0);
    expect(over).toEqual([]);
  }, 900_000);

  it("the head's sum (world.men.<man>.headDrawn's q) stands at most 0.0001 rad from the head root as drawn (Donnie's as the page's join draws it, the face smooth) on every drawn step on which a sip's share comes off, Vince's and Donnie's, and on every drawn step on which Donnie's goes on (the rise), over the three nights (the lead's B4078 (1), (3), B4380 (1))", async () => {
    const all = await nights();
    const over: string[] = [];
    let none = 0;
    for (const seed of SEEDS) {
      for (const m of MEN) {
        const r = all[seed]![m];
        console.log(`MEASURED seed ${seed} ${m}: the sum against the head root as drawn on the ${r.sum.steps} drawn steps on which a sip gives the look back: over ${SUM_AT_MOST_RAD.toFixed(4)} rad on ${r.sum.over.length}, no sum on ${r.sum.none}; farthest: ${r.sum.at}`);
        console.log(`MEASURED seed ${seed} ${m}, no bar: on the ${r.sumPartly.steps} other drawn steps a sip's share is partly on, farthest: ${r.sumPartly.at}; on the ${r.sumRest.steps} drawn steps left, farthest: ${r.sumRest.at}`);
        if (m === "Donnie") console.log(`MEASURED seed ${seed} ${m}, no bar: on the same ${r.sum.steps} steps the sum stands at most ${r.sum.inSteps.toFixed(6)} rad from the head root of the join in steps (${r.sum.inStepsAt})`);
        for (const o of r.sum.over.slice(0, 12)) console.log(`THE SUM OVER ${o}`);
        if (r.sum.over.length > 12) console.log(`THE SUM OVER on ${r.sum.over.length - 12} more steps of seed ${seed} ${m}`);
        expect(r.sum.steps).toBeGreaterThan(0);
        none += r.sum.none;
        over.push(...r.sum.over);
        if (m !== "Donnie") continue;
        const g = r.sumRise;
        console.log(`MEASURED seed ${seed} ${m}: the sum against the head root as drawn on the ${g.steps} drawn steps on which a sip's share goes on: over ${SUM_AT_MOST_RAD.toFixed(4)} rad on ${g.over.length}, no sum on ${g.none}; farthest: ${g.at}`);
        console.log(`MEASURED seed ${seed} ${m}, no bar: on the same ${g.steps} steps the sum stands at most ${g.inSteps.toFixed(6)} rad from the head root of the join in steps (${g.inStepsAt})`);
        for (const o of g.over.slice(0, 12)) console.log(`THE SUM OVER IN THE RISE ${o}`);
        if (g.over.length > 12) console.log(`THE SUM OVER IN THE RISE on ${g.over.length - 12} more steps of seed ${seed} ${m}`);
        expect(g.steps).toBeGreaterThan(0);
        none += g.none;
        over.push(...g.over);
      }
    }
    expect(none).toBe(0);
    expect(over).toEqual([]);
  }, 900_000);
});

// THE WRISTS' STEPS AFTER `back` (the lead's B2182 (5), Dec 7, 2026: Donnie's far wrists; the seam with the men's
// builder: before the grab his, after `back` the holds' builder's). The file is the tool's reading of every sip
// whole and cut after each step at 15 asked turns of the look's shoulders on both tiers (9 different yaws a man; 13
// asked and 8 yaws, 52 rows, until the lead's B2979 (2) added Vince's -17 and Donnie's 19), held to the tree by
// `npx tsx src/scenes/men/sipyaw.tool.ts --check`; this row reads the file and walks nothing. Each wrist's steps
// stand in it by where in the sip they are drawn. The bar is the file's own, 60 mm in one drawn step.
// MEASURED before Donnie's own release (SIP_RELEASE.Donnie in src/scenes/men/sip.ts), rough, the look's shoulders'
// yaw at rest 20.0 degrees: his right wrist 66.2 mm on step 34 of sip.1, 72.9 on step 32 of sip.2, 66.2 on step
// 36 of sip.3, with the common share. The steps before the grab are the men's builder's half: printed here by
// name as NOT MET, a count and not a proof, and they do not fail this row.
describe("the wrists' steps after `back` at every turn of the look (src/scenes/men/sipyaw.rows.json)", () => {
  interface Over { stepsOver: number; longestMm: number }
  type Wrist = Over & { beforeGrab?: Over; between?: Over; afterBack?: Over; rest?: Over };
  interface YawRow { man: string; tier: string; yawAtRest: number; R: Wrist; L: Wrist }
  const file = JSON.parse(readFileSync(new URL("../src/scenes/men/sipyaw.rows.json", import.meta.url), "utf8")) as { barMm: number; rows: YawRow[] };
  it("no step of a wrist of Vince's or Donnie's is over 60 mm after `back` or at rest after a sip, on either tier, at any turn of the look", () => {
    expect(file.barMm).toBe(60);
    expect(file.rows.length).toBe(60);
    const over: string[] = [];
    for (const r of file.rows) for (const side of ["R", "L"] as const) {
      const w = r[side];
      expect(w.afterBack && w.rest && w.beforeGrab && w.between, `${r.man} ${r.tier} ${r.yawAtRest} ${side}: the file gives the steps by where in the sip they are drawn`).toBeTruthy();
      for (const [place, o] of [["after back", w.afterBack!], ["at rest", w.rest!]] as const) {
        if (o.stepsOver > 0 || o.longestMm > file.barMm) over.push(`${r.man} ${r.tier} ${r.yawAtRest} ${side} ${place}: ${o.stepsOver} steps over ${file.barMm} mm, the longest ${o.longestMm} mm`);
      }
      for (const [place, o] of [["before the grab", w.beforeGrab!], ["between the grab and back", w.between!]] as const) {
        if (o.stepsOver > 0) console.log(`NOT MET, a count and not a proof (B2182 (5), B1582 (2)): ${r.man} ${r.tier} ${r.yawAtRest} ${side} ${place}: ${o.stepsOver} steps over ${file.barMm} mm, the longest ${o.longestMm} mm`);
      }
      expect(w.beforeGrab!.stepsOver + w.between!.stepsOver + w.afterBack!.stepsOver + w.rest!.stepsOver, `${r.man} ${r.tier} ${r.yawAtRest} ${side}: the four places hold every step over the bar`).toBe(w.stepsOver);
    }
    const far = file.rows.filter((r) => r.man === "Donnie" && r.yawAtRest >= 19.9).map((r) => `${r.tier}: ${r.R.afterBack?.longestMm} mm`);
    console.log(`MEASURED Donnie's right wrist after \`back\` at the farthest turn of the look in the file, the longest step: ${far.join("; ")}`);
    expect(over).toEqual([]);
  });
});
