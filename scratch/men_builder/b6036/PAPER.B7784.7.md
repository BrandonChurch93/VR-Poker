PAPER.B7784.7, the men's builder, 9:42 AM MT, Dec 14. For B7784 (4). On paper: no start, no typecheck, no build, no line typed, no fetch, no head's file written or copied. BY FILE, MEASURED on my two kept rough stills, or a SUM. It calls nothing MET.

MISSES, MINE, FIRST
1. C86, the worst: PAPER.B7775.4 and PAPER.B7775.8 left out a THIRD thing that acts on the hands. src/world/lights.ts l.868 to 881 and l.1731 to 1765 (MEN_HAND_SPECS) multiply the light on named hand materials while the lamp is on: donnie_painted (rough) times 0.760, 0.675, 0.605 by a mask on the graded colour; donnie.built.clay and donnie_clay_skin (film) times 0.760, 0.645, 0.525 with no mask; Vince's too. I had read l.1596 to 1682 and stopped there. So:
   - PAPER.B7775.8's plain line, "on film the hand's colour A after its grade has the neck's hue to within 1 percent; what is left is the lift and colour B", is WRONG as drawn. By file the film hand, before any lift, is redder than the neck: green over red x0.852, blue over red x0.684; with the lift whole x0.516 and x0.519.
   - PAPER.B7775.4's shares on rough left this hook out. Its mask comes to 0.01 on the hands' 438-corner colour and 0.96 on the 153-corner colour (a sum on the graded colours); at mask 1 it is x0.888 on green and x0.796 on blue. The 26 percent of the blue gap I called not accounted lies inside what it can do. The shares are NOT re-done here.
   - The six forecasts of PAPER.B7775.4 under single changes stand only as made without this hook.
2. (ii) is NOT DONE in its core: Donnie's hands' WORLD z is NOT READ. I pushed five widenings toward it and called the fourth, then the fifth, the last; the fifth found that the seat's place is seatPlace in src/scenes/sal/puppet/picture.ts l.51 (fromPictureT(HEAD_CIRCLE_PX[seat])), a file I had not named. I kept the word "last". What I have is the hands in the file's own space, below. I name the one read left in my mail and make it after the mail, forecast pushed first.
3. Two reads printed waste: 60 lines of arms.json that tell nothing of the seat; and a cut that dropped the first digit of line numbers (read again right).
4. Forecasts (FORECAST.B7784.1 to .6, each pushed and read back before its read; .2 to .6 are widenings): X2 and X3 FELL (no collar in my box); A1 FELL (Donnie is in the hands hook); Z1 FELL in part (the head's hook carries a tier for Vince's felt strength and a rough-only lid clamp; the grade itself has none); C1 in part. X1, X4, Y2, Z2 STOOD; Z3 STOOD for the lift. Y1, A2's second half, B2, C2, D1, D2: NOT READ, neither stood nor fell.
5. Guard: the lead's box [1082, 321, 1111, 336] at 1280 wide is my box N to within 1 px (times 2.125: 2299.2, 682.1, 2360.9, 714.0; mine 2300, 682, 2360, 714). Nothing else in B7784 differs from my papers.

(i) MY LIT NECK BOX, BY ITS OWN CORNERS (MEASURED, both kept stills, rough, seat, seed 1987, tick 68,404, 2,720 by 1,530, software GL)
- N (2300, 682) to (2360, 714): 1,920 px. Collar 0 px, throat 1,920 px. Every px has green over red between 0.689 and 0.761; the tee's collar on this still is 255, 232, 224 (0.910).
- The collar's edge lies 2 to 7 px LEFT of the box's left side (x 2293 at y 682 to x 2298 at y 710). So on my still the box is clean, by 2 px at its closest.
- The throat's mean is the box's mean: 231.0, 169.7, 136.3, the same at sheen 1 and at 0.28.
- NS, the jaw's shade, (2300, 660) to (2340, 678): 720 px, collar 0; 174.7, 108.9, 78.2 on both.
| reading | sheen 1 | sheen 0.28 |
|---|---|---|
| lit hand minus neck (throat alone) | +6.4, -36.0, -33.3 | +7.2, -35.5, -32.9 |
| far hand minus the jaw's shade | -16.3, -14.8, -12.7 | -20.9, -21.2, -18.8 |
- Unchanged from Dec 13. The light's still is film, of 07307998, and not mine: the same numbers there land 19.1 percent on collar (STATED by the lead from the light); on my rough still they land 0. The box's place does decide, and the same corners are not the same place on two stills.

(ii) DONNIE'S HANDS, BY FILE (public/assets/men/donnie-body.rough.glb, bones only, no skinning, in the file's own space: x to his left, z forward)
| clip | hand_L (wrist) | its middle fingertip bone | hand_R (wrist) | its middle fingertip bone |
|---|---|---|---|---|
| idle-at-the-table.1, every key | 0.195, 0.835, 0.299 | 0.087, 0.815, 0.394 | -0.147, 0.812, 0.260 | -0.029, 0.789, 0.342 |
| push-a-bet.1, call.1, raise.1 at their far point | 0.195 to 0.205, 0.825 to 0.835, 0.264 to 0.284 | 0.089 to 0.100, 0.80 to 0.82, 0.363 to 0.382 | -0.037 to -0.042, 0.797 to 0.843, 0.418 to 0.434 | 0.036 to 0.052, 0.729 to 0.784, 0.524 to 0.540 |
- At a bet his right wrist goes 0.16 to 0.17 m forward and 0.11 m toward his left; his left wrist moves under 0.04 m.
- Height: bsNearFelt is smoothstep(1.02, 0.94, world y) (l.1683): 1 on both hands on every key above.
- The lift's share is 0 at world z 0.04 or under, half at 0.14, whole at 0.24 or over (l.1643, l.1652). Each hand is 0.145 m from wrist to fingertip bone, so one hand can span most of the band.
- World z = seat z times (1 - file z / D) + file x times seat x / D, D the seat's distance from the table's middle (man.ts l.726 to 729; pose.ts l.31 to 35: he faces the middle). The seat's two numbers: NOT READ. So how much of the lift each hand takes: NOT READ.
- The game's bet is solved by reachDonnie (man.ts l.735), not the clip alone: NOT READ.

(iii) SAL AND VINCE, BOTH TIERS, BY FILE (lights.ts blob 100e9233; Donnie beside them)
| man | head's grade (no tier in it) | head roughness floor | hands' grade, rough | hands' grade, film | the lift | the hands hook on the light |
|---|---|---|---|---|---|---|
| Sal | 1.56, 1.82, 1.72 | 0.96 | 1.58, 2.170, 2.375 | 1.58, 2.26, 2.50 | none | none |
| Vince | 0.38, 0.84, 1.11 | 0.95 | 0.738, 0.758, 0.945 | 0.71, 0.79, 1.05 | none | rough 0.790, 0.670, 0.520 by a mask; film 0.720, 0.525, 0.325 |
| Donnie | 1.92, 2.48, 2.28 | 0.91 | 0.754, 0.734, 0.775 below y 0.94 | 0.65, 0.72, 0.76 | up to 2.08, 1.26, 1.58 | rough 0.760, 0.675, 0.605 by a mask; film 0.760, 0.645, 0.525 |
- Lines: heads l.127 to 170; hands l.193 to 223 and l.1607 to 1612; the lift l.1650 to 1652 (Donnie by name); the hands hook l.868 to 881. Hands' roughness floor 0.94 for all three.
- Rough grade = film grade times roughComp (Sal 1.0, 0.96, 0.95; Vince 1.04, 0.96, 0.90); Donnie's painted takes the 1.16, 1.02, 1.02 mix instead.
- What the hands wear: Sal sal_clay_skin on both tiers (rough: 7,601 corners with stored colour and a picture, masked by colour, l.1636; film: 2,293 corners, factor 0.694, 0.352, 0.270). Vince vince_painted on rough (masked by corner colour), vince_clay_skin on film, swapped for the world's clay (vince wear.ts l.16).
- In place of a lift Sal and Vince have a shadow bounce and a cap by the surface's up-ness (l.1644): bounce Sal 0.52, 0.72, 1.15, Vince 0.92, 0.78, 0.88, Donnie 0.45, 0.30, 0.36; cap Vince from 0.120, Donnie from 0.04, Sal none.
- Tier in the head's hook: Vince's felt strength 0.419 rough, 0.533 film (l.145 to 146, l.1358); a rough-only lid clamp for Vince (l.1355). Nothing by tier for Sal or Donnie in the lines I printed.
- A Sal hand tint is set at l.1692; no other line of lights.ts names it; its use: NOT READ.

PROCESSES, BY NAME
- git (ls-remote, hash-object, read-tree, update-index, write-tree, commit-tree, push, show, grep, ls-tree, rev-parse, status), ls, wc, head, sed, awk, cut, df, free, pgrep.
- python3 five times: the two stills twice (in place, nothing written); the four body files of Sal and Vince, JSON only; Donnie's rough body's bones; one sum on typed numbers.
- No node, no vitest, no typecheck, no build. No file written but papers. No throwaway file.

STATE (MEASURED 9:42 AM): checkout de06a74e, git status 0 lines, references/approved 0 lines, root 1,695 MB free (lowest read this order), memory 6,795 MB available, pgrep 0.

NOT DONE, BY NAME
- Donnie's hands' world z and each hand's share of the lift; the solved reach at a bet; the shares of PAPER.B7775.4 re-done with the hands hook; which stored colour the lit hand box shows; the use of the Sal hand tint; Sal's and Vince's heads' own lines beyond the grade; anything drawn on film; a headset.

STANDING
- Nothing named, offered, laid or joined. No bar MET. A read on scratch or by file calls nothing MET. No way chosen.
- The sheen's mend NOT CHOSEN; T5, T7 and the rail on the held payments NOT MET by name; the words of tests/men.test.ts 418 stay; U1 NOT TYPED; the 60 mm bar STATED.
- 47016648 stays the named hash; de06a74e closed and scratch; every scratch hash stays scratch. FOUND, NOT MENDED as worded before.
- Headset: UNKNOWN by name; the emulator is not a headset. Film drawn, an eye that leans, Vince's lean back after his raise, the drawn look of the ride and the landing's sound: NOT READ by name.
- The browser files beyond tests/table.wholehand.browser and tests/scene.sal.collar.browser stay UNKNOWN by name until the third reader's next whole read after a laying; the tree is not read.
- I sent nothing to any builder, owner, joiner, reader or the clerk.
