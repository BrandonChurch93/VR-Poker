# B15084 · J91 joined regression

20 Dec 2026 MT. Clean 838a3ca04d0202fe9c2c33f2beed99a8b69bc0de, tree 03f06b9683a903a83240a68d7078e1c93dba0838. Typecheck and 35/35 joined tests passed. The six original control files are **partial**: job 78645 reached the external cap at 18:46:54 (124), 25 individual checks reported green. No retry. These are simulation and rig checks, not renders or headset proof.

## Overlap

J91-inventory.log against F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0: 31 changed paths (16 src, 15 tests including helpers). All 31 have an exact contributor blob match. DIFF compares a prior revision, not an unmatched final path.

- Sal B15063/73/79/85/95: e12e8be includes the updated man and hit test, payment and proxy helpers, and newer recoil than de40296 and 1c28b3e.
- B15068/80: 21a07c5 supersedes 1311ce3 wagerhit, with the two 1311ce3 dice checks retained.
- B15076/96: d7115c4 tests plus 63bc261 rear path including the superseding queries.ts.

## Test boundaries

All commands, IDs of tested commits, disk checks and UTC times are in the matching J91 logs. Reference copy tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. No edits to product, scripts, tests, timing or expectations.

| Log / job | Result | Scope |
|---|---|---|
| type 90120 | pass | tsc --noEmit |
| actors 88230 | 18/18 | Sal paired dice (8), Vince/Donnie paid dice (4), ball during Sal payment (4) and Vince/Donnie wager ball (2). B15073's lighter press times the payment; the impact is a ball. |
| geometry 90924 | 8/8 | Rough/film occupied ball head classification (4), pickup receipt comparisons (4). Head-rule acceptance is not a visible skin contact claim. |
| guards 76496 | 9/9 | Three synthetic dice/ball guards, not repeated physical contacts. Card cases: split fan, four guard/packet tests and continuous rear return. |
| men 78645 | partial | bodyanswers 5, handanswers 4, salanswerwaits 9, salanswercut 2, salslidehead 2, headdrawn 3 reported checks. The last includes a 71,057-tick rough seed 2 capture autoplay position/pose check, not byHands. No credit for unfinished checks or existing expected failures. |

No repeated live impacts inferred from paired controls. No shaders, unrelated prior reds or exhausted cases rerun here.

## Capture and independent replay

Stock 86409: J91-phase7.night.capture.json is byte-identical to F, SHA-256 d5e7d6090523e2f234af5aaa9c2cab9e6aa0435400c5caa3a71506ed0c94d470. Scripted 1987 ended by leaving: 23 hands, 121132 ticks, 1729 happenings, longest silence 779 ticks, 645 lines, no duplicates flagged. The stock report checks cards and ending player dollars, not a complete money ledger.

Separate observer 13549: J91-balance.log records the full inline reader and the hand ends. Same preset and inputs, moves stand-in, no hands source. All JSON rows agree with F. Every tick had 52 unique rank/suit pairs and nonnegative seats and pot; seats + pot + spend matched total and opening + top-ups. Zero faults; peak pot $360. Opening $800 + $1000 top-ups = $1800; closing You $840, Donnie $590, Vince $80, Sal $290, pot/spend zero. No physical payment or shop coverage inferred from this night.
