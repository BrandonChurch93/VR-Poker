# READ.B6235.road: the one scratch build of B6235 (4), as read. men_builder, 7:17 AM MT, Dec 11, 2026

Build: scratch/men_builder-b6235-road, feff06f0c357b00aaceb4623856853e7650053dc, off f0ce806f. Six files:
src/scenes/men/drawn.ts (+70, `joinBandAt`), src/scenes/men/headsum.ts, src/scenes/vince/built/man.ts,
src/scenes/vince/built/played.ts, src/scenes/donnie/built/man.ts, src/scenes/donnie/built/played.ts (one line
and one import each; a giver of 2 lines in each played.ts). No clip, no test file, no row's bar, no pin.
Named to no one, offered to no one, nothing to the joiner. Bars pushed first (holds d023fdd4, 7:13 AM MT).

MEASURED by Node alone, on the commit: 7:16:53 to 7:16:58 AM MT, 5 s, 1 passed, 33 skipped, git status 0 lines,
no copy left, disk 1,876 MB (lowest sampled 1,876). The same read on the working tree before the commit,
7:16:15 to 7:16:20 AM, printed the same 22 lines (diff empty). Vince, rough, yaw 0, sip.2 cut after 41 by call.

| drawn step | on f0ce806f | on feff06f0 | bar | |
|---|---|---|---|---|
| uncut sip, ten steps | 47.97 48.11 48.10 0.11 0.14 0.17 0.21 0.24 0.26 0.29 | the same ten | (a) no number changes | MET |
| cut: sip 40, 41, step 1, step 2 | 47.97 48.11 51.20 27.41 | the same four | (b) no number changes | MET |
| cut step 3 (call.3 step 1) | 61.19 | 59.91 | (c) no more than 60.00 | MET by 0.09 mm |
| cut step 4 (call.3 step 2) | 72.37 | 71.55 | (d) no more than 72.57 | MET by 1.02 mm |
| cut step 5 (call.3 step 3) | 42.36 | 43.77 | (e) no more than 60.00 | MET |
| cut step 6 (call.3 step 4) | 10.95 | 11.59 | (e) | MET |
| cut steps 7, 8 | 0.26 0.29 | 0.26 0.29 | (e) | MET |

(f) MET: what the drawn layer says of each of the 20 steps is as before. (g) MET: tsc --noEmit 0 errors, 5 s,
the six files in its list; git status --short references/approved printed nothing before the commit.
Every forecast right but the build's time (said 20 to 40 min; it took 4).
The shoulders' turn on the cut's steps 1 to 5, MEASURED 7:16:59 to 7:17:03 AM: -0.656, -0.406, -0.406, -0.406,
-0.156 degrees, as forecast. On step 4 it reads -0.007078782616989366 rad against ...367 on step 3: it stands
to 1e-18 rad, not to the bit.

(c) is MET by a hair, 0.09 mm, as the paper said it would be if met at all: the clip's own step is 59.92 mm.

NOT READ on feff06f0, by name: tests/men.pacestep, men.pacebefore, men.pacejoin, men.secondturn, men.sipcuts,
men.joinread, men.wrists60, men.facereads, men.moneyfar's own rows, scene.men.heads, and two the paper did not
name: tests/men.walk and tests/men.startcost (the build walks no start by its design; whether their counts
hold is UNKNOWN). Donnie and the sum are built and NOT READ. No other look, no other cut of the 468 is read.
What it costs in time a sum is UNKNOWN. Headset: UNKNOWN; in the game's own frame: UNKNOWN. No drawing made.
