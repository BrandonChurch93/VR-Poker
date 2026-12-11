// THE BUILT HEAD'S LARGEST TURN BETWEEN TWO DRAWN STEPS (the lead's ruling B667 (b), Dec 5, 2026: "the largest
// turn of each built head (Sal, Vince, Donnie) between two drawn steps, in radians, with its seed and tick,
// and which test holds it today. If no test holds it, write one; propose the bar with today's number beside
// it").
//
// Before this file nothing held it: tests/faces.look.night.test.ts holds the look's own share of the head's
// turn per tick, and tests/men.lookstand.test.ts counts the stand-in's large head steps; neither reads the
// built man's head as it is drawn. Here the three built men (rough tier, the files in public/assets/men/) are
// drawn on every puppet step of three whole nights, and the head is the body's mount node after `drawAt`: the
// action's pose, the going-over at a change of action, the faces' turn of the neck and head and the
// shoulders' share, all together. The turn is the angle between the mount's facing on one drawn step and on
// the next.
//
// THE BARS (the lead's ruling B698 (3), Dec 5, 2026): Vince's and Donnie's built heads are held at 0.30 rad
// a drawn step and fail over it; Sal's number is reported and does not fail (his largest are his sips cut to
// the idle by a line, his scene's own to mend). A drawn step is 4 ticks (60 ticks a second, 15 drawn steps).
// MEASURED, seeds 2 / 1987 / 3, radians: on the commit that added this file (8d322b05) Sal 0.3650 / 0.5457 /
// 0.5381, Vince 0.2548 / 0.2516 / 0.2518, Donnie 0.2461 / 0.2480 / 0.2629. The merge commit 0c520711 (the
// join's tip 5a52e082 into agent/rough-bodies) moved Donnie's seed 1987 from 0.2480 to 0.2581 and Sal's seed
// 3 to 0.3650: the join's laugh rows are said through the talk now, so the men's picks of the night fall
// on other ticks; nothing in the men's files moved it. The commit of the sips' ease (the look eased out
// over the reach, B706 (1)) moved Vince's seeds 2 and 1987 to 0.2658, on a sip's reach. The commit of the
// going-over that lays the gap of the change on the new clip's steps (src/scenes/men/mix.ts, B843 (2) and
// B867 (1), said to the lead at 10:13 AM MT before it was written) moved them back to 0.2548 (tick 65,728)
// and 0.2516 (tick 37,608), the numbers of 8d322b05; the other four did not move. The commit of Vince's
// re-posed sips (sip.1 51 drawn steps where it was 36, sip.2 54 where it was 40; the lead's B1147 (3) and
// B1196 (3)) moved three, all downward, old -> new: Vince seed 1987 0.2516 -> 0.2369 (tick 27,896, on a sip:
// the old largest is no longer drawn, and the largest now falls in a clip that commit re-posed), Vince seed 3
// 0.2518 -> 0.2439 (tick 96,412, idle), Donnie seed 3 0.2629 -> 0.2619 (tick 5,944, fix his hair); the last
// two because the men's action starts fall on other ticks. Vince's seed 2 and Donnie's seeds 2 and 1987 did
// not move. TODAY pins the two held men (the lead's ruling B734 (2)); the bar stays 0.30 rad.
//
// THE PINS' WIDTH (the lead's ruling B1213 (2), Dec 5, 2026): the bar 0.30 rad is asserted first and stays as it
// is; each pin was "within 0.002 rad of the pinned number" (0.005 now, below), so that a head's file does not fail
// a pin and a pose does. Both measures, MEASURED: a head's file moves the largest turn by under 0.001 rad
// (Donnie's head of the
// heads' branch d892edf0, made from Brandon's file, against the head before it on ac647ab8, the same men's files
// 4682421d: +0.0008 / +0.0003 / +0.0007 rad on seeds 2 / 1987 / 3; Vince's and Sal's 0.0000); a pose moves it by
// 0.01 rad and more (4682421d's re-posed sips: Vince seed 1987 -0.0147, seed 3 -0.0079; the sips' ease before it
// +0.0110 and +0.0142). The pins are taken on the heads' newest tip of that minute, d892edf0 merged with these
// men's files (silent lengths; the test reads no list), old -> new: Vince seed 2 0.2548 -> 0.2548, seed 1987
// 0.2369 -> 0.2369 (tick 27,896; pinned by 4682421d, where his largest turn now falls on a sip), seed 3 0.2439 ->
// 0.2439; Donnie seed 2 0.2461 -> 0.2469 (tick 44,756), seed 1987 0.2581 -> 0.2584 (tick 37,152), seed 3 0.2619
// -> 0.2626 (tick 5,944). With the heads before (the old heads on fd6285a4; ac647ab8) Donnie reads the old three,
// inside the width.
//
// THE PINS ON THE JOINED TREE, AND THE WIDTH 0.005 (the lead's rulings B1268 (3) and B1276 (1) and (3), Dec 5,
// 2026). The six are read again on a scratch merge, never pushed, of the joiner's 54efb254 (merge 5's heads, Sal's
// newest scene) with the pins' commit ea0dbaac and these men's files (aceca511), 8:51 to 8:55 PM MT, silent
// lengths (the test reads no list), old pin -> read: Vince seed 2 0.2548 -> 0.2518 (tick 65,728, idle), seed 1987
// 0.2369 -> 0.2341 (tick 104,140, idle), seed 3 0.2439 -> 0.2411 (tick 96,412, idle); Donnie seed 2 0.2469 ->
// 0.2460 (tick 44,756, lean back, a cut), seed 1987 0.2584 -> 0.2557 (tick 37,152, idle), seed 3 0.2626 -> 0.2597
// (tick 5,944, fix his hair). WHAT MOVED THEM, MEASURED on 54efb254 by putting one file back at a time: Sal's
// pinned eye point in src/scenes/sal/built/places.json ([-0.0014, 1.2809, -0.6562] -> [-0.0013, 1.2779, -0.6395],
// 17.0 mm; the two men look at it) moves Vince's three by -0.0028 / -0.0027 / -0.0028 rad and Donnie's by -0.0010
// / -0.0028 / -0.0029; a man's own head file moves his by 0.0002 to 0.0009 (the look is aimed from his eyes'
// midpoint). The width is 0.005 rad for that: between the most a tree's heads and Sal's point have moved a largest
// turn with no pose changed, 0.0031 rad (MEASURED on merge 4 against the pins before it), and the least a changed
// pose has moved one, 0.0079 rad (MEASURED on the men's 4682421d, above). On agent/rough-bodies alone
// (the heads and Sal's places before them) the six read the old pins, 0.0009 to 0.0030 rad from these: inside the
// width. The pins of ea0dbaac (Vince 0.2518 / 0.2487 / 0.2487, Donnie 0.2460 / 0.2557 / 0.2607) are the joined
// tree's with these men's files only up to 2d0589f9; with aceca511's they read the six below, so in a merge of the
// two this file is taken whole.
//
// THE PINS ON THE BATCH'S TREE b73fe7e3 (the lead's ruling B1369 (2), Dec 6, 2026). MEASURED on the joiner's
// agent/whole-game-scratch-next6 b73fe7e3 with the pins above it, 1:15 to 1:19 AM MT, silent lengths (the test reads
// no list): four of the six read their pins to four places (Vince 0.2518 / 0.2341 / 0.2411, Donnie seed 3 0.2597,
// same ticks, same actions); two of Donnie's moved, old pin -> read: seed 2 0.2460 (tick 44,756, lean back, a cut)
// -> 0.2657 (tick 54,028, show his cards, line A9.11), seed 1987 0.2557 (tick 37,152, idle) -> 0.2658 (tick 62,244,
// show his cards, line A9.11). At tick 54,028 of seed 2 his head's mount goes from yaw -107.10 pitch 19.45 to yaw
// -100.85 pitch 33.56 degrees in the one drawn step, on the look "cards" (MEASURED, one walk of the night to that
// tick). WHAT MOVED THEM: UNKNOWN when this was written; the joiner reads it among the heads' merges 9 to 11, the
// table's a5054a17 and the light's 69c071a8. The bar 0.30 rad is asserted first and does not move; the width stays
// 0.005 rad.
//
// THE PINS ON THE NEXT TREE 1a2f2a5c (the lead's ruling B1426 (1) and (2), Dec 6, 2026). MEASURED on the joiner's
// agent/whole-game-scratch-next9 1a2f2a5c with the pins above it, 3:54 to 3:57 AM MT, silent lengths (the test reads
// no list): five of the six moved down past the width, old pin -> read: Vince seed 2 0.2518 -> 0.2431 (tick 65,728,
// idle), seed 3 0.2411 -> 0.2325 (tick 96,408, idle); Donnie seed 2 0.2657 -> 0.2599 (tick 54,028, show his cards,
// line A9.11), seed 1987 0.2658 -> 0.2600 (tick 62,244, show his cards, line A9.11), seed 3 0.2597 -> 0.2510 (tick
// 5,944, fix his hair). The sixth, Vince seed 1987, reads 0.2307 (tick 104,140, idle), 0.0034 from its pin 0.2341,
// inside the width: its pin is not set again. WHAT MOVED THEM, MEASURED by the joiner: the join's merge 8d9c9367 of
// Sal's scene's seat 1f60350f (Sal's head 51.87 mm forward on its mount, B1327 (1)); on its parent c3dfc800 the six
// read their pins, on 8d9c9367 alone the same five numbers as on the whole tree. It is a meant move of where Sal's
// head stands, which the two men look at. No head turns over 0.30; the bar 0.30 rad is asserted first and does not
// move; the width stays 0.005 rad.
import * as THREE from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { headOf } from "../src/faces/head";
import { joinDonnie, seatDonnie } from "../src/scenes/donnie/built/man";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk, lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { readTheList } from "../src/sound/testing/listread";

const SEEDS = [2, 1987, 3] as const;
type Man = "Sal" | "Vince" | "Donnie";
const MEN: readonly Man[] = ["Sal", "Vince", "Donnie"];
/** The bar for each head, radians a drawn step (B698 (3)). Sal's is reported against 0.60 and does not fail. */
const MOST_RAD: Record<Man, number> = { Sal: 0.6, Vince: 0.3, Donnie: 0.3 };
const HELD: readonly Man[] = ["Vince", "Donnie"];
/** How far from its pin a held man's largest turn may read, radians (B1213 (2); 0.005 by B1268 (3)). */
const PIN_WIDTH_RAD = 0.005;
/** What the two held men read today, radians, seeds 2 / 1987 / 3 (B734 (2)). */
// Three pins counted again by the joiner on batch (a)'s last tree (the lead's B1651 (2), B1657 (1)), the bar's
// line above untouched (0.30 rad; the width 0.005 rad):
//   seed 3 Vince 0.2325 -> 0.2400 (tick 92,852, idle); seed 1987 Donnie 0.26 -> 0.2396 (tick 109,720, idle);
//   seed 3 Donnie 0.251 -> 0.2321 (tick 5,940, fix his hair).
// Movers, from the joiner's readings along the batch: seed 3 Vince first read 0.2207 at tick 67,972 on 18b03ffa,
// moved by the shop's 5e2c4150 (seed 3's night ends on 96,388 where 96,524 stood); then the heads' 07542430 (the
// own-line look, B1580 (5)) moved four of the six on f60485f0 (seed 1987 Vince 0.2284, seed 1987 Donnie 0.2307,
// seed 3 Vince 0.2400, seed 3 Donnie 0.2401 on c20dfe08), and its mend 3868d8ba (that look held 1.2 s at the
// least) with merge 26's heads gives the three above; seed 1987 Vince reads 0.2331, inside its pin's width again.
// One pin counted again by the joiner on the sequence after batch (a) (next18; the lead's B1791 (2), B1822), the
// bar's line above untouched (0.30 rad; the width 0.005 rad):
//   seed 2 Donnie 0.2599 -> 0.2425 (tick 44,756, lean back, a cut).
// Mover: the faces' merge 29 d6f74a66 (the upward head of d51b6f16 and the downward head's cap of 580c97f2 and
// d6f74a66), MEASURED by the faces' owner on merge 29 + 83d52402 and by the joiner on the sequence's tip.
// One pin counted again by the joiner on next19 (the lead's B1947 (2)), the bar's line above untouched (0.30 rad;
// the width 0.005 rad):
//   seed 2 Donnie 0.2425 (tick 44,756, lean back, a cut) -> 0.2342 (tick 44,752, lean back).
// Mover: the faces' merge 31 b09bcdfe (the seat's 55 degree head-turn cap of 084d951a), MEASURED by the joiner by
// halving, the file alone each time: f69fedc0 (before merge 31) reads 0.2425 at tick 44,756; 42f57091 (merge 31)
// reads 0.2342 at tick 44,752; the faces' mend 097850ad (the cap eased from 48 to 68 degrees) leaves it at 0.2342
// (f93c361c). The other five read their pins there (Vince 0.2437 / 0.2331 / 0.2400, Donnie 0.2396 / 0.2321).
// One pin counted again by the men's builder on the merge of next19 ac150967 into agent/rough-bodies (b777b5cc; the
// lead's B2010 (1)), the bar's line above untouched (0.30 rad; the width 0.005 rad):
//   seed 1987 Donnie 0.2396 (tick 109,720, idle) -> 0.2246 (tick 19,756, idle, line D1.99).
// MEASURED on b777b5cc's files, silent lengths, heads public/assets/men/<man>-head.<rough|film>.glb Vince 9d975468 /
// b695b9d3, Sal 9a9ba351 / c3ea75cb, Donnie f0d99bea / 38f35269. Mover: MEASURED by halving on
// b8af1f4f (the lead's B2065 (6), B2092 (4)), silent lengths: hunk 8 of src/scenes/sal/puppet/system.ts against next19's
// (blob 986522ef against 5e3a942f), the block "ONE LOOK WHILE A MAN'S OWN ROW SOUNDS", its branch
// `if (saidTo !== null)`: the men's `saidToOf` says whom a man's own row is said to, where next19 held the heads'
// listener rule. It stands in this form since the merge 2fbdb30f (the men's e099d8e3 and the heads' 07542430 written
// as one). With that hunk alone as next19 wrote it the night reads 0.2396 at tick 109,720 again. Tried alone and not
// the mover: the held look's bound, the body's laugh by the row's beats, "himself -> cards" with the coming row,
// Donnie's drawer (src/scenes/donnie/built/man.ts and played.ts as next19 wrote them). UNKNOWN: whether e099d8e3
// alone moves it or the writing as one. The other five read inside their pins' width there (Vince 0.2431 / 0.2341 /
// 0.2400 pinned; Donnie seed 2 0.2342, seed 3 0.2288 against 0.2321).
// ONE READING HELD OUT OF THE PINS AS AN EXPECTED FAILURE (the lead's B2145 (2), B2153 (1), Dec 6, 2026). On the
// merge of the join's next21 013c84c5 into agent/rough-bodies the night of seed 3 reads Vince 0.2798 rad at tick
// 81,228 (idle) where the pin is 0.2400 (tick 92,852, idle); the join's own tree pins 0.2220 (tick 48,624) for the
// same night. The lead: "0.020 under the bar is a step a player sees"; it is NOT pinned. Its pin below stays 0.24
// and the row of its own at the end of this file (`it.fails`) holds the reading against that pin: it is reported
// as an expected failure while the reading is off the pin, and it FAILS the day the reading comes back inside the
// pin's width, so that the mark is taken out then. The bar of 0.30 rad is held on that reading as on every other.
// The step is being traced by the holds' builder (the look, the hold, the clip, the cap); the mark comes out with
// his trace. MEASURED on the merge's files, silent lengths, heads public/assets/men/<man>-head.<rough|film>.glb
// Vince 68d887f7 / 224ba001, Sal 9a9ba351 / c3ea75cb, Donnie f0d99bea / 38f35269: at tick 81,228 the game has Vince
// idle (since 80,876), in a look at Sal begun on tick 81,204 from a look at the player, while Sal's line A3.10
// (from 81,155) ends. Mover of the night's length: the talk's 26f44378 (the join's merge a7c24d7b; MEASURED by the
// joiner by halving, the night ends on tick 96,413 where 96,388 stood). UNKNOWN: which of the men's commits makes
// the turn at 81,228 larger than the join's tree draws it; it was not halved. The other five read inside their
// pins' width there (Vince 0.2431 / 0.2331; Donnie 0.2342 / 0.2246 / 0.2288).
// ALL SIX PINS SET ANEW AND STALE MARK TAKEN OUT (the lead's B2265 (6), Dec 7, 2026).
// MEASURED on a scratch merge (never pushed) of agent/faces-without-cap fcd7ef3a6 with the holds' 152dc62f
// (agent/men-glass-holds-lookheld), silent lengths, bar 0.30 rad untouched, width 0.005 rad untouched:
//   Vince:  seed 2 0.2431 -> 0.1681 (tick 5,872, idle); seed 1987 0.2341 -> 0.1811 (tick 27,904, sip);
//           seed 3 0.2400 (stale EXPECTED FAILURE 0.2798 at tick 81,228 taken out) -> 0.1727 (tick 86,192, show his cards).
//   Donnie: seed 2 0.2342 -> 0.1912 (tick 58,392, show his cards, line A9.11);
//           seed 1987 0.2246 -> 0.1903 (tick 79,936, show his cards, line A9.11);
//           seed 3 0.2321 -> 0.2055 (tick 77,316, idle).
//   Sal (reported against 0.60, not pinned): seed 2 0.2236 (tick 47,264), seed 1987 0.2434 (tick 107,540), seed 3 0.2604 (tick 78,464).
// Mover: the faces' B2177 (1) look-ease lengthening (agent/faces-without-cap) combined with the holds' 152dc62f.
// B2369 (2) (Dec 7, 2026): seat-yaw bound in src/faces/live.ts changed from quotient scaling to difference shares
// summing to 1 (neither part moves by more than |bounded - total|). Bar 0.30 rad and width 0.005 rad untouched.
// MEASURED on agent/faces-without-cap (with B2369 (2) src/faces/live.ts, silent lengths):
//   Moved pins (4 of 6):
//     seed 2 Vince:    0.1681 -> 0.2073 (tick 18,484, sip)
//     seed 1987 Vince: 0.1811 -> 0.2144 (tick 68,188, idle)
//     seed 1987 Donnie: 0.1903 -> 0.1833 (tick 93,656, idle)
//     seed 3 Donnie:   0.2055 -> 0.1838 (tick 35,700, sip)
//   Unmoved pins (within 0.005 rad):
//     seed 3 Vince:    0.1727 (measured 0.1763, tick 15,304, show his cards)
//     seed 2 Donnie:   0.1912 (measured 0.1912, tick 58,392, show his cards, line A9.11)
//   Sal (reported against 0.60, not pinned): seed 2 0.2334 (tick 17,668), seed 1987 0.2236 (tick 54,972), seed 3 0.2236 (tick 94,468).
// B3234 (3) & B3278 (1) (Dec 7, 2026): smooth spatial player-look head-yaw share (YOU_LOOK_HEAD_SHARE = 0.96,
// YOU_LOOK_EYE_COMFORT_YAW_DEG = 2) in src/faces/live.ts eliminates the 8-15 deg sidelong eye turn on "You" looks.
// Bar 0.30 rad and width 0.005 rad untouched (all six measured <= 0.2860 rad < 0.30 rad).
// MEASURED on agent/faces-without-cap (silent lengths):
//   Vince:  seed 2 0.1681 -> 0.2220 (tick 59,484, idle); seed 1987 0.1811 -> 0.2860 (tick 27,900, sip);
//           seed 3 0.1727 -> 0.2398 (tick 95,972, smooth his jacket).
//   Donnie: seed 2 0.1912 -> 0.2479 (tick 11,744, sip); seed 1987 0.1903 -> 0.2495 (tick 94,732, sip);
//           seed 3 0.2055 -> 0.2560 (tick 77,316, idle).
//   Sal (reported against 0.60, not pinned): seed 2 0.2236 (tick 47,264), seed 1987 0.2434 (tick 107,540), seed 3 0.2604 (tick 78,464).
// B3577 (1) (Dec 8, 2026): smooth 16-tick ease of the extra You head-yaw share to 0.5 during a sip in
// src/faces/live.ts keeps every sip-release step < 0.24 rad (tests/men.siprelease.test.ts 0 failed, largest 0.2306 rad)
// and lowers Vince seed 1987's largest step from 0.2860 (tick 27,900, sip) to 0.2376 (tick 18,100, sip).
// Bar 0.30 rad and width 0.005 rad untouched; the other five pins stay within 0.005 rad
// (MEASURED: Vince s2 0.2202, s3 0.2398; Donnie s2 0.2450, s1987 0.2462, s3 0.2552).
// B4332 (1) (Dec 8, 2026): Donnie's head and neck take the look off before the grab by a rise of their own, five
// equal fifths (SIP_RELEASE.Donnie's `headRise`, src/scenes/men/sip.ts, commit 93d17924; the shoulders' list is
// untouched). Seed 1987 Donnie's largest step was on that rise: tick 94,732, sip.3 step 3 (the head's share 0.220
// to 0.500 by the shoulders' list), 0.2462 rad MEASURED on 0089def2 against the pin 0.2495. With the fifths that
// step is no longer the night's largest: MEASURED on 03ebab73, 0.2214 rad at tick 79,936 (show his cards, line
// A9.11). The pin moves 0.2495 -> 0.2214, downward. The other five stay within the width (MEASURED on 03ebab73:
// Vince s2 0.2202, s1987 0.2376, s3 0.2398; Donnie s2 0.2450, s3 0.2552). Bar 0.30 rad and width 0.005 rad
// untouched.
//
// THE NIGHTS ARE THE PAGE'S (the lead's B4861 (2), Dec 9, 2026: "the three files should read the nights the page
// plays ... headturn's pins set to the list's nights"). The sound's list is read first
// (src/sound/testing/listread.ts): a line lasts its voice file's length, as on the page in a capture, so the
// nights fall otherwise and every number above is of nights the page does not play. SEEN RED first (a scratch
// copy with the list read, on cf3cf59d and again on d46192fa, line for line the same: 1 failed | 1 passed (2)):
// the bar 0.30 held on all six, five pins further off than the width. MEASURED (rough, Node), no list read
// (cf3cf59d) -> the list read first (d46192fa):
//   Vince:  seed 2 0.2202 (tick 59,484, idle) -> 0.2388 (tick 5,036, lean in); seed 1987 0.2376 (tick 18,100,
//           sip) -> 0.2597 (tick 96,348, idle); seed 3 0.2398 (tick 95,972, smooth his jacket) -> 0.2389 (tick
//           15,028, idle).
//   Donnie: seed 2 0.2450 (tick 44,756, lean back, a cut) -> 0.2163 (tick 47,984, laugh, line F1.34); seed 1987
//           0.2214 (tick 79,936, show his cards, line A9.11) -> 0.2618 (tick 6,064, sip); seed 3 0.2552 (tick
//           77,316, idle) -> 0.2377 (tick 20,188, idle).
//   Sal with the list read (reported against 0.60, not pinned): seed 2 0.3030 (tick 57,712), seed 1987 0.4256
//           (tick 40,956), seed 3 0.4255 (tick 47,764).
// The six pins are set to the list's nights: 0.2220 -> 0.2388, 0.2376 -> 0.2597, 0.2398 -> 0.2389; 0.2479 ->
// 0.2163, 0.2214 -> 0.2618, 0.2560 -> 0.2377. Bar 0.30 rad and width 0.005 rad untouched. Donnie's 0.2618 at
// tick 6,064 is a sip's rise begun inside the ease of a look's turn (traced: the lead's B4861 (3)); it is
// pinned as it reads and stands on the list to mend (B4922), not held to be right.
//
// DONNIE'S SEED 1987 PIN RETAKEN, 0.2618 -> 0.2331 (the lead's B4933 (3), Dec 9, 2026: "ONE TEST commit of its own
// that retakes Donnie's seed 1987 pin from 0.2618 to 0.2331, naming this ruling and both ticks. The bar 0.30 is not
// moved. No other pin is touched"). The cause: the head and neck's turn of the look stands through the rise of a
// sip begun inside a look's ease (src/scenes/men/lookhold.ts, `riseInsideEase`; B4922 (3)). The 0.2618 was the
// step at tick 6,064 (sip.3 step 1 of the sip begun on tick 6,060, the look changed on tick 6,036); his largest
// step of that night is now 0.2331 rad at tick 49,652 (idle). SEEN RED on the scratch commit with the hunk
// (1 failed | 1 passed (2): "seed 1987 Donnie: 0.2331 rad at tick 49652, pinned 0.2618"); the other five pins and
// Sal's three read as before.
//
// VINCE'S SEED 1987 PIN RETAKEN, 0.2597 -> 0.2241 (the lead's B6036 (5), Dec 10, 2026, scratch: a row that moved inside
// its bar, "rewritten to the read now"; "the old pin and its commit stay in the row's own words"). THE MOVER:
// bb21df51, his sips on an 18-step way home (B5749 (2)); the pin was not what that commit was made for, and why
// his largest step moved is NOT TRACED. The 0.2597 was the step at tick 96,348 (idle); his largest step of that
// night is now 0.2241 rad at tick 19,984 (pull in the pot). SEEN RED from bb21df51 on (1 failed | 1 passed (2):
// "seed 1987 Vince: 0.2241 rad at tick 19984, pinned 0.2597"). The bar 0.30 rad and the width 0.005 rad are not
// moved; the other five pins and Sal's three read as before.
const TODAY: Record<"Vince" | "Donnie", Record<number, number>> = {
  Vince: { 2: 0.2388, 1987: 0.2241, 3: 0.2389 },
  Donnie: { 2: 0.2304, 1987: 0.2331, 3: 0.2377 },
};

const k = config.clock.tickHz / config.clock.puppetStepHz;
const file = (man: string, part: string): string => repoPath("public", "assets", "men", `${man}-${part}.rough.glb`);

interface Drawn { drawAt(world: World, tick: number): unknown; root: THREE.Object3D; body: { mount: THREE.Object3D } }
const men = async (): Promise<Record<Man, Drawn>> => {
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const sal = await joinFromDisk("rough");
  seatSal(sal, config);
  const vb = await parseGlb(file("vince", "body")), vh = await parseGlb(file("vince", "head"));
  const vince = joinVince({ config, body: vb.scene, animations: vb.animations, tier: "rough", head: headOf("Vince", "rough", vh.scene), lines } as never);
  seatVince(vince, config);
  const db = await parseGlb(file("donnie", "body")), dh = await parseGlb(file("donnie", "head"));
  const donnie = joinDonnie({ config, body: db.scene, animations: db.animations, head: headOf("Donnie", "rough", dh.scene), lines } as never);
  seatDonnie(donnie, config);
  return { Sal: sal as unknown as Drawn, Vince: vince as unknown as Drawn, Donnie: donnie as unknown as Drawn };
};

interface Most { rad: number; tick: number; action: string; cut: boolean; line: string | null }
const night = (seed: number, drawn: Record<Man, Drawn>): Record<Man, Most> => {
  const played = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const q = new THREE.Quaternion();
  const prev = {} as Record<Man, THREE.Quaternion | null>;
  const most = {} as Record<Man, Most>;
  for (const m of MEN) { prev[m] = null; most[m] = { rad: 0, tick: -1, action: "", cut: false, line: null }; }
  for (;;) {
    const w = played.engine.world as World;
    if (w.game.over || w.tick >= 200000) break;
    played.engine.step(1);
    if (w.tick % k !== 0) continue;
    for (const m of MEN) {
      const man = drawn[m];
      man.drawAt(w, w.tick);
      man.root.updateMatrixWorld(true);
      man.body.mount.getWorldQuaternion(q);
      const p = prev[m];
      if (p === null) { prev[m] = q.clone(); continue; }
      const rad = p.angleTo(q);
      if (rad > most[m].rad) { const s = w.men[m]; most[m] = { rad, tick: w.tick, action: s.action, cut: s.cut, line: s.lineId ?? null }; }
      p.copy(q);
    }
  }
  return most;
};

// The page's nights (the lead's B4861 (2)): the sound's list is read before any night of this file is played.
beforeAll(async () => { const read = await readTheList(); console.log(`LISTREAD ${read.said}`); });

describe("the built heads: the largest turn between two drawn steps over whole nights of seeds 2, 1987 and 3 (B667 (b))", () => {
  it("a drawn step is 4 ticks", () => {
    expect(k).toBe(4);
  });

  it("Vince's and Donnie's built heads turn no further than 0.30 rad in one drawn step; Sal's largest is reported against 0.60 and does not fail", async () => {
    const drawn = await men();
    const over: string[] = [];
    const moved: string[] = [];
    for (const seed of SEEDS) {
      const most = night(seed, drawn);
      for (const m of MEN) {
        const r = most[m];
        const held = HELD.includes(m);
        console.log(`MEASURED seed ${seed} ${m}: largest head turn in one drawn step ${r.rad.toFixed(4)} rad at tick ${r.tick} (${r.action}${r.cut ? ", a cut" : ""}${r.line ? `, line ${r.line}` : ""}); ${held ? "bar" : "reported against"} ${MOST_RAD[m]}`);
        if (held && r.rad > MOST_RAD[m]) over.push(`seed ${seed} ${m}: ${r.rad.toFixed(4)} rad at tick ${r.tick}`);
        if (held && Math.abs(r.rad - TODAY[m as "Vince" | "Donnie"][seed]!) > PIN_WIDTH_RAD) moved.push(`seed ${seed} ${m}: ${r.rad.toFixed(4)} rad at tick ${r.tick}, pinned ${TODAY[m as "Vince" | "Donnie"][seed]}`);
      }
    }
    expect(over).toEqual([]);
    expect(moved).toEqual([]);
  }, 900_000);
});
