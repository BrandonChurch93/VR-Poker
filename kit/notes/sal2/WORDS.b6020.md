# B6020 (3), (4): THE WORDS, written 8:22 PM MT, Dec 10, 2026, pushed BEFORE the build and before any run of it

Sal's scene's second builder. One trial build, ONE commit over a484f8f5, new scratch branch agent/sal2-keys-even-trial, named to no one.
No file of the table's, no test, no bar. Both bars stand: 60 mm for the largest whole step of each of the three (left hold, right
hold, right elbow), and (c)'s 30 mm. The ruling that left the lean's change unbuilt stands for every named branch; this is scratch.

## (4) THE MARK, read by the file (STATED from reading; nothing run)
- src/scenes/sal/built/man.ts (MINE), the line after keysHandOver:
  "if (!isTakeOffPlan && !servePlan.underTable && (!servePlan.carrying || (servePlan.grip && servePlan.grip.weight < 0.99))) liftBlendClearance(servePlan.side);"
  So the lift of the serving hand over the felt is left out with the plan's mark CARRYING (and no grip), or with UNDER THE TABLE.
- The mark is set in src/scenes/sal/built/keys.ts keysPlanAt (MINE): today "carrying: false, underTable: false". It rides in this build:
  carrying TRUE from one whole step before the touch to the let go, false on the way in before that and on the way home.
- What else CARRYING changes in this action, in src/scenes/sal/built/serve.ts applyArm (NOT MINE; owner: Sal's scene's first builder
  as far as I know, UNKNOWN by name; I change nothing there): (i) while the arm's weight is under 1 the lift of the rig's place
  over his glass is left out (line 2239); (ii) the rig's first stage aims the hand's hold-line from the elbow toward the place
  (line 2277); (iii) the palm's and the thumb base's skin is checked against the solid top and lifted (line 2342, when nothing is
  kept); (iv) his finger bones are read against the felt's floor (line 2415), lifted only with a grip (there is none here).
  keysHandOver then levels the hand and puts the hold on the place again, as today.
- UNDER THE TABLE is not taken: it turns the elbow's side under (solveTwoBone, baseY -0.55) and leaves out the shoulder's reach forward.
- SAID BEFORE THE RUN, a risk and no forecast of a number: with the hold 8 mm over the keys and the hand level, the build a484f8f5
  printed the lowest bone of the hand 10 mm under the hold's height (27.1 mm over the felt with the hold 37.2 mm over). The row prints
  the lowest bone over the felt; it is read and said.

## (3) WHAT CHANGES, by line, each file MINE (Sal's scene's): keys.ts, man.ts. handsteps.ts is not changed (its holdAt reads keysHoldAt).
keys.ts:
1. KEYS_TICKS: touch 28 -> 32, letGo 56 -> 60 (the grab mark at 29 and the release mark at 58 are the puppet's and are not moved;
   each is 3 and 2 ticks off, inside keys-part (a)'s 4). 9 whole steps of reach (ages 0 to 32), 7 of carry, 6 home.
2. keysHoldAt and its way: THE RIGHT HOLD MOVES EVENLY (the ease "smooth" taken out of the way; the rise's arc kept), and the reach
   has its first move on the action's own first tick: the way in reads (age + 4) / (touch + 4), 4 the ticks of a whole step.
3. keysPlanAt: the part begins at age 0 (was: after 0). THE LEAN COMES IN OVER THE WHOLE REACH: the take-off's own sum is read once
   for the place over the keys and once for the place over the landing; the lean goes evenly from 0 to the first over the reach,
   evenly to the second over the carry, evenly to 0 on the way home (was: the sum of the place of the tick, times the weight).
   The arm's weight goes evenly from 1/9 to 1 over the reach, 1 on the carry, evenly to 0 on the way home (was: 10 ticks in, 10 out).
   carrying as in (4).
4. keysHandOver: THE ELBOW COMES IN BY THE WEIGHT: one new argument, the clip's elbow from the clip's shoulder; as it is entered the
   whole arm is turned about the line shoulder to wrist from the rig's side toward the clip's side by (1 - weight) of the angle
   between them; the rest as today (hand levelled, wrist's guard, the arm alone onto the place).
5. KEYS_WAY_RISE_M and KEYS_CARRY_RISE_M may be lowered (not raised) if a read on scratch before the commit shows the arc alone puts
   a step over 60 mm; the values are said with the reads. They are measures of the part, not bars.
man.ts:
6. the place handed to keysHandOver is the plan's place itself (was: brought in by the weight from the clip's hold; the way now
   begins at the clip's hold already), and the clip's elbow is read before the arm's rig and handed on.

## THE READS (5), in this order, disk before each
tsc; the B6013 probe (seed 3, the three ways, each whole step); the B6017 touch probe (seeds 3 and 7); tests/scene.sal.keys-part;
tests/scene.sal.body-wholestep; tests/world.sal.bodymask (the pin stays red by name; the tool not run). The six counts and the touch's
distance are mailed red first. If any of the three crosses 60 mm or the touch is outside (c), I say which and by how much and build no more.
Row 3, the won-stacks row, (f) and (g) stay red by name until the table's landing place moves (B6017 (5)).
