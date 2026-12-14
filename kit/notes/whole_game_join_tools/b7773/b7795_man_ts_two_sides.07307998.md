# B7795 (5), next open thing of my notes: src/scenes/sal/built/man.ts, changed on both sides — where each side's blocks sit

On 07307998cb2eca1b0b812caa47e09c7a6c1c002a against Sal's scene's scratch top ff16c96a485b0334fda4c5d30cebbd7f64983f07. PAPER ONLY, by `git diff`, `git show`, `git ls-tree` and `grep` on objects already held (the top's in /dev/shm/b7211/objects, read as an alternate). No fetch, no checkout, no merge, no lay, no type check, no test; the tip not moved. No object written.

## What it closes

My Dec 12 paper (b6986/next_line_order.b7211.md) says of this file: "changed on both sides since its base… git joined the two with no conflict; that is a reading of text, not of rows." It did not say how near the two sides' changes stand. This paper says it. It is still a reading of text.

## MEASURED

- Common commit: 47016648d340fbd4333409e8fef1294207bc02a2 (`git merge-base`). man.ts there: 2,720 lines. On the line: 2,736. On the top: 2,839. In the joined tree of B7795 (4) (ii), e3f7bc7db04bd1808a0e0e6bbe49c10c56fca263 (blob 90bb33e24ed00e5ca0b848c7793083b832e081fd): 2,855 = 2,720 + 119 + 16.
- The joined file against the top: 18 in, 2 out (the line's side, whole). Against the line: 143 in, 24 out (the top's side, whole). Neither side lost a line in the join.
- The top's side: 24 blocks (`git diff -U0 47016648 ff16c96a | grep -c '^@@'`), 143 in, 24 out. 22 of the 24 carry git's heading `joinSal`; the other 2 are import lines (base lines 16 and 34).
- The line's side: 3 blocks, 18 in, 2 out, from 2 commits that are not merges (083bcf863, 9d1505de7, both Dec 10, the faces' cigar ease):
  1. after base line 236: 11 lines in, a new function `mouthExtraWeight` (heading `mouthLiftWeight`, outside `joinSal`);
  2. after base line 2258: 3 lines in (sets `own.mouthExtraClipWeight` from `mouthExtraWeight`);
  3. base lines 2261 to 2262: 2 out, 4 in (the rest pose of the cigar's node put under `if (!own.mouthExtraTurnZRad)`).
- Least distance in base lines between a block of one side and a block of the other:
  - line's block 1 (236): the top's nearest are at 34 (202 lines above) and 480 (244 lines below).
  - line's block 2 (2258): the top's nearest above is base lines 2207 to 2213, 45 lines above. That block takes `lookOf` out of this place (7 lines out, 1 comment line in) and sets it higher in the same function.
  - line's block 3 (2261 to 2262): the top's nearest below is after base line 2411, 149 lines below.
  - The least of all: 45 lines. Blocks 2 and 3 of the line's and 22 of the top's stand in the one function `joinSal` (by git's heading, which is rough for this language: STATED by git).
- Names. Changed lines of the top that name `mouthExtra`, `rideM`, `restTurn`, `own.rest` or `own.node` (what the line's side writes): 0 of 167. Changed lines of the line's side that name `lookOf`, `mixPoses`, `wristGuard`, `clearStandingGlass`, `reachWrist`, `blendChain` or `makeWristGuard` (what the top's side moves or changes): 0 of 20.
- In the joined file, by `grep -n`: `const lookOf` once, line 1582, and its 6 uses at 1930, 1931, 2345, 2358, 2361, 2365, all below it. `export const mouthExtraWeight` once, line 239, used once at 2388. `const mixPoses` once, line 1798. `wristGuard.apply` 21 times (21 on the line, 21 on the top).
- wrist.ts: no change on the line's side since the common commit; the joined blob is the top's own (08f5e2a6023c131bdae46821d4349a11ce1ed2ae in both).

## UNKNOWN, and what this is not

- Whether the joined file passes the type check: not run (not granted).
- Whether the two changes read right together in any row: no row read. Both sides work in the same function on the same man in the same tick: the line's on the cigar's node, the top's on the wrists, the glass and the order of the mix. Text standing 45 lines apart says nothing of that.
- I judge nothing of what either draws. Nothing named, offered or laid. No bar MET.
