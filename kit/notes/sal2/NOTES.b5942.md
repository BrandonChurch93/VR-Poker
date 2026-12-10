# B5942 (2), (3), (4): three reads, no build (sal2; written 11:29 AM MT, Dec 10, 2026)

Labels: MEASURED (I ran it; the command stands by it), STATED (another's word, or my read of a file with no run), UNKNOWN.

## Short result

- Disk: 1,735 MB before each of the three runs and after the last (floor 1,200; stop under 1,400). MEASURED: df -m /, written by the runner into prints/b5942/chain.state.txt.
- (3) The swap is ONE point in both commits, the same one: vertex 2325 of the mesh "sal_jacket" (his right sleeve), carried by forearm_R 0.96 + upper_arm_R 0.04, 80.4 mm along the forearm from the elbow and 57.4 mm off the bone's line. On every tick of 101164 to 101250, on either commit, at most 1 point is inside such a stack and its leading bone is forearm_R: no point led by his hand's bone or a finger's.
- On 675acb13 at tick 101194 it stands at 797.2 mm high, 2.76 mm under the top of stack.You.12 (top 800.0). On 45814ad0 at tick 101191 it stands at 809.0 mm, 2.99 mm over the foot of stack.Sal.3 (top 812.0). The two stacks' middles lie 0.3 mm apart in x, 6.1 mm in z and 12.0 mm in height (each read on its own commit): one over the other with one stack's height between, as in one pile; the pile itself was not printed. The build's sleeve is 12.3 mm lower at that point (tick 101194: 809.5 against 797.2), so the same point stands 12 mm, two stacks' heights, further down at the same place.
- The stack's box is 6.0 mm high (134.0 x 6.0 x 63.0 mm), so the row's number cannot be over 3.0 mm from a top or a foot: 2.76 and 2.99 say where in a 6 mm layer the point is, not how far inside the pile it is.
- Control: the print twice on 675acb13, 94 lines each, the same byte for byte. The probe agrees with the file on both numbers it had to (2.76 in stack.You.12 at 101194; 2.99 in stack.Sal.3 at 101191) and on the six red ticks.
- My forecast (the cuff near the wrist on the build, a curled finger's tip on 45814ad0) was wrong on both.
- (4) (h): the rule is src/scenes/sal/built/serve.ts lines 2660 to 2664 on 45814ad0; Sal's scene's file; the three slerp lines in it are mine (b29d3963, B3600 (2)).
- (2) tests/scene.sal.lip-rim and tests/scene.sal.rough-lid-dots-and-crease both stand on the joiner's print, rows 1 to 3, under Sal's head's builder.

## (2) The joiner's print

Read: `git show d7c71bbc:kit/notes/whole_game_join_tools/red_rows.3d532969.print.txt`. Rows 1 (lip-rim film, 3.19 mm against 3), 2 and 3 (rough-lid-dots-and-crease (a) 1 dark dot px against 0, (b) rim p10 129.6586 against 98), 6 (lid-rim.browser 189.5 > 174.2 + 15), 7 (lower-lip-step.browser 12 against 7.9), 8 and 9 (b2701 film both eyes, rough eyeR): the same rows and numbers as my reads on 675acb13 and 45814ad0. Owner there: Sal's head's builder. Rows 32 to 35 carry my name: row 1 of tests/scene.sal.idle-sipcut in its four parts, 78.8, 102.9, 76.8, 104.5 mm: the same as my read. The film Lab record row of tests/world.sal.bodymask is not on that print; on my two scratch commits it is red because man.ts differs from the record (STATED by the row's own words).

## (3) The swap, which part

Probe: scratch/b5942.zz.bwpart.test.ts.txt, runner scratch/b5942.run.sh, chain scratch/b5942.chain.sh; words before the run: PLAN.b5942.md (ec4cde65). Night.first seed 3, rough, every tick drawn from the night's start; the file's own measure copied. Prints: prints/b5942/part.build.a.txt, part.build.b.txt, part.base.a.txt (the BWPART lines).

| | 675acb13, tick 101194 | 45814ad0, tick 101191 |
|---|---|---|
| the row it is red in | the stack he has won, drawn standing in his place | a stack of his standing on the table |
| deepest | 2.76 mm in stack.You.12, from its top | 2.99 mm in stack.Sal.3, from its foot |
| points inside any such stack | 1 | 1 |
| the point | sal_jacket (sal_cloth_pinstripe), vertex 2325; forearm_R 0.96 + upper_arm_R 0.04 | the same vertex, the same weights |
| where on the arm | 80.4 mm from the elbow along the forearm (250.0 mm long), 57.4 mm off its line | the same |
| the point's place, mm | (-179.9, 797.2, -274.7) | (-178.7, 809.0, -275.1) |
| the stack's middle, top | (-228.9, 797.0, -263.7), 800.0 | (-229.2, 809.0, -257.6), 812.0 |
| what he is doing | "take the keys" since 101164, age 30: one tick after the touch (age 29), the first tick of the carry; 2 after his body's step | age 27: coming down to the keys, two ticks before the touch; 3 after his body's step |
| his right hold | (-15.6, 760.5, -92.4) | (-15.2, 781.3, -90.7) |
| his right elbow | (-188.0, 862.5, -348.4) | (-188.5, 872.6, -350.1) |

What he is doing by age: src/scenes/sal/built/keys.ts, KEYS_TICKS = touch 29, letGo 58, end 72, rest 84.

The ticks with a point inside, tick by tick (1 point on each, its leading bone forearm_R on each; the vertex itself is printed on ticks 101191 and 101194 alone):
- 675acb13, won stacks: ages 25 to 31 in stack.You.12 (2.67, 2.63, 1.61, 2.67, 2.06, 2.76, 1.67 mm), ages 32, 33 in stack.Vince.6 (2.45, 1.96 mm). Stacks of his: no point inside on any tick of 101164 to 101250.
- 45814ad0, stacks of his: ages 26 to 31 in stack.Sal.3 (0.81, 2.99, 2.63, 1.78, 2.46, 2.01 mm). Won stacks: age 25, 0.81 mm in stack.Donnie.4; none after.

On both the elbow goes up from age 23 (817.6 mm) to age 25 (866.6 on the build, 872.9 on 45814ad0) and stays there to age 33 while the hold is low over the keys; from age 34 it comes down again. With the elbow up and the hold down the forearm slants down toward the keys and the sleeve's point passes through the pile.

UNKNOWN: how far inside the pile the point is seen from above (the probe prints the nearest face, which is a top or a foot on every tick; from the middles above, about 18 mm in from the pile's nearer long side if the stacks lie square to the room, their turn not printed); which stack lies between stack.You.12 and stack.Sal.3; whether the drawn sleeve is seen in the pile from the seat (no picture drawn of these ticks).

## (4) (h), the largest leftover of the keys' file: 98.1 mm (night 3) and 106.4 mm (night 7), bar 60

By prints already pushed (prints/b5906/print.build.ages0-30.nights7-3.txt, print.build2.keyspart.whole.txt); no run here.

The row's own print on 675acb13: night 3 over 60 mm on 2 ticks (ages 2, 83); night 7 on 4 ticks (ages 2, 3, 9, 83).

The cause in words: the keys' part hands his right arm from the clip's pose to the rig's solved pose by a weight that rises smoothly over its first ten ticks (src/scenes/sal/built/keys.ts line 102, `armWeight = Math.min(smooth(age / KEYS_BLEND_TICKS), smooth((KEYS_TICKS.rest - age) / KEYS_BLEND_TICKS))`, KEYS_BLEND_TICKS = 10 at line 29). The rig does not use that weight as the share of the bones' turn. It lays the whole solved arm and then, only while the weight is under 0.15, mixes the three bones back toward the pose they had by the share weight / 0.15. The keys' weight is 0.028, 0.104, 0.216 at ages 1, 2, 3, so the shares are 0.19, 0.69, 1.00: the elbow goes its whole way from the clip's place to the rig's place in three ticks, half of it in the one tick of age 2. The same at the part's end, mirrored (age 83). MEASURED numbers that agree: 106.4 / 210.0 = 0.51 and 98.1 / 186.9 = 0.52 against the whole step at age 3 on bb5e3602.

The rule's file and lines (on 45814ad0, the same on 675acb13): src/scenes/sal/built/serve.ts, the end of solveArm, lines 2660 to 2664:

    if (w < 0.15) {
      const qBlend = clamp(w / 0.15, 0, 1);
      arm.upper.quaternion.slerpQuaternions(_savedUpper, arm.upper.quaternion.clone(), qBlend);
      arm.fore.quaternion.slerpQuaternions(_savedFore, arm.fore.quaternion.clone(), qBlend);
      arm.hand.quaternion.slerpQuaternions(_savedHand, arm.hand.quaternion.clone(), qBlend);

Whose file: Sal's scene's (src/scenes/sal/built/). MEASURED by git blame on 45814ad0: lines 2660, 2661 came with f53e69ba (Dec 5, "Sal: WIP serve", the first builder of Sal's scene); lines 2662 to 2664 with b29d3963 (Dec 8, "Sal: the arm's first ticks keep the solved turn (B3600 (2))"), which is MINE (kit/notes/sal2/NOTES.sal2.md line 81: agent/sal2-arm-first-ticks). Before b29d3963 the three lines gave back the saved pose at every share under 1, so the whole way came in one tick (the 210.0 and 186.9 mm above); b29d3963 was made for the take-off's row and halved it here.

Not named: age 9 on night 7 (76.8 mm; weight 0.896 to 0.972): UNKNOWN; a candidate read but not followed to its end is the pole's lift in solveTwoBone (the same file, from line 1302), which is the rig's too. Ages 31 to 82: not printed age by age, UNKNOWN.

A mend of the named cause alone was forecast in PLAN.b5906.md to leave night 7 red (about 83 mm at age 9): NOT BUILT, by my default and B5942's "no build".
