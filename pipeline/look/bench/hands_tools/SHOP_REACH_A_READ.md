# The shop's trial aa4fa84f in src/hands/sources/scripted.ts: a reading BY FILE

Written 05:51 MT Dec 11 by the hands' builder, on the lead's B6195 (1). BY FILE alone: no test run, the tree not
switched, nothing mended, nothing laid. BY FILE and BY SUM are not MEASURED. The shop's numbers are STATED by him.
What a tracked hand does stays UNKNOWN: the change is in the scripted source alone.

## 0. What was read
- The diff 1c6baf8b -> aa4fa84f: scripted.ts alone, 45 lines in, 4 out (MEASURED, git diff --stat).
- aa4fa84f's scripted.ts (757 lines), system.ts, grips.ts, reach.ts, tuning.ts; the standing tree's (ad2d9f1e) same files.
- NOT the standing file: his base 1c6baf8b and my standing ad2d9f1e are neither an ancestor of the other (MEASURED,
  merge-base), their scripted.ts differ by 151 diff lines, and a dry run of his diff on a /tmp copy of the standing
  file lays 3 of 4 hunks and FAILS 1 (MEASURED, patch --dry-run; no file of the tree touched).
- The branch has gone on since (a49b0b50 road (a) taken out, d6e4e1a5 road (b), d82ec8e5 both): NOT read here.

## 1. What the change does, by the source's own rules
1. `Phase` gains `aims {thing, at}` and `again`. In `take()` the close is marked `again: true, aims` ONLY where the
   take is made by one reach (`over` is null). A take that comes from over (a thing not flat, not a roll, not the keys,
   whose gripFor name is "fist") is not marked and is not changed.
2. In `stepOnce`, as the marked close begins (phaseTick 0, nothing held): it asks `port.shape` where the thing lies,
   and takes `away = dist(pinch point in the room, thing's place) - max(radius, halfHeight)`. If `away` is over
   `handsTuning.grabReachM` (0.042) it lays three phases before the close, each `ticks(0.28)`: up by
   `2 * halfHeight + TAKE_OVER_CLEAR_M` (0.04), across at that height, down; and moves `to.p` of EVERY phase left of
   that script line by the step the thing made. BY SUM at 60 ticks a second: 3 x 17 = 51 ticks, his "51 ticks late".
3. A second block: as any phase that carries `aims` (the across, the down, the close after) begins, it asks the place
   again and moves every phase left by the new step.
4. No draw from the stream in the added lines. The rest pose, the hands' rest and every take from over are not in the
   changed lines. `s.phases` holds one script line's phases, so no later line's place is moved; later lines begin later.

## 2. What is against, or not checked by, the hands' own rules (worst first)
(A) THE THREE NEW LEGS PASS NO KEEP-OFF. Every reach to a grip in this file is made by `reach()` and passed through
    `overWhatStands` (line 148-150, and the lead's B1658 (4) quoted at line 565: "an empty hand on its way to rest or
    to a grip keeps its solid 10 mm clear of every standing thing it does not reach for, or waits above it"). The three legs are raw phases: no
    `overWhatStands`, no `solidClear`. The across leg rides 2 x halfHeight + 40 mm over the grasp: for a thing of
    half height 19 mm (his flare) that is 78 mm BY SUM; how high a glass or a bottle stands beside it is not read here. Whether a standing thing is
    met: UNKNOWN (no row reads it). tests/hands.keepoff.test.ts, bar 10 mm, is the row it could move.
(B) NO BOUND. B1319 (2 c): "the hand never goes past its leaned reach". The added lines move `to.p` by the thing's
    step with no test against BOUND (reach 0.71 + lean 0.08 from the shoulder). A thing pushed away from the player
    can ask the wrist past it. With the bound's flag on, system.ts (line 472) gives the hold of a stack, a card or the
    keys lying past the reach FROM WHERE THE HAND WAITS (the stroke in reverse, B1347; the slide back, B1366): those are
    one-reach takes, so the marked close would read `away` over 0.042 there and send the hand out to the thing. Whether
    it does: UNKNOWN, read no further than those lines; the flag is off in his runs as far as his mail says.
(C) THE TEST IS NOT THE SYSTEM'S TEST. system.ts line 456-465: a thing gripOf names "fist" is reached from the PALM
    point, not the pinch point; a FLAT thing is reached in its own frame,
    max(hypot(x, z) - radius, |y| - halfHeight). The added line uses the pinch point and the round form for all.
    One-reach takes are exactly the flat things, the roll, the keys and the pinched things, so for cards, stacks, the
    roll and the keys the two tests differ. BY SUM, a flat thing radius 0.020, half height 0.002: pinch point 0.060
    out and 0.030 up reads 0.040 by the system (hold given) and 0.047 by the added line (a second way made where none
    was needed); 0.050 straight up reads 0.048 by the system (no hold) and 0.030 by the added line (no second way).
    The system also tests from the wrist it shows (`st.wrist`), the added line from the source's own pose.
(D) IT FOLLOWS THE THING WHEREVER IT IS. No test of `lies.where` and none of the height: a thing knocked off the
    table, taken into another hand or lying under the felt's top moves `to.p` by the whole step, y too. UNKNOWN in play.
(E) THE CLOSE MAY SLIDE. The close after a second way carries `aims` with `again: false`, so the second block moves it
    by whatever the open hand pushed the thing on the way down, and the hand crosses that in the close's own
    ticks(0.1) (6 ticks) with no further test of reach: no hold if it is still over 0.042, as now.
(F) THE GRASP IS NOT MADE AGAIN. Only the place moves. The wrist's turn stays the one `graspPose` and `takenOff` made
    for where the thing lay: the turn that kept the grasp off a stack's neighbours is not asked again at the new
    place, and a flat thing the push turned is closed on with the old turn.
(G) `s.turned[hand]` (line 355, set on exactly these one-reach takes) keeps `at` where the take would have ended. After
    a second way the next reach starts elsewhere, takes its time from the plain distance, and the stale entry stays.
(H) LATER LINES COME 51 TICKS LATE on any take that makes the second way. B1105/B1116: line ticks, seeds 1987, 2, 5, 9.
    His print is byte-same on hand.whole, where by his own word nothing is bought and the second way never begins: it
    does not read this. A night with a thing bought: UNKNOWN.
(I) WHERE IT LIVES. Every other way of a take is made in `take()` / `expand` as the line is laid out; this one is made
    inside the stepper, a second place where a reach is written. By the source's own order that is new.
(J) The saved state: the two new fields ride in `save()` as plain values; an older saved state loads. No row reads a
    save and load in the middle of a second way: UNKNOWN.

## 3. What of mine it could move
The keep-off rows (A); the bound's rows with the flag on (B); line ticks on a night with a buy (H); the take rows of
cards, stacks, the roll and the keys if the pinch-point test differs from the system's on them (C); nothing at rest,
nothing of the hands' model, cuffs or light (not in the changed lines). The fold rows, the hem and the row are not
touched by it BY FILE.

## 4. What I would have read before any offer (each red first on my side, B3584)
1. Cut from the standing file: it does not lay on ad2d9f1e as it is (section 0).
2. A thing pushed past 0.042 before the close is held: red on the standing tree (his 35, 12, 5 of 180), then the mend.
3. The three legs keep 10 mm clear of every standing thing, at starts where a standing thing lies between.
4. With the bound's flag on: the wrist never past the leaned reach, and no second way where the system gives the hold
   from where the hand waits.
5. One test, not two: the reach test given out by system.ts (or grips.ts) and called by both, with a row that the
   second way is made if and only if the system would refuse the hold; cards, stacks, roll, keys by name.
6. No chase of a thing not on the table or under the felt's top.
7. The hand's speed on the close after a second way, printed; whether a standing row bounds it is UNKNOWN to me.
8. Line ticks, seeds 1987, 2, 5, 9, byte-same (he has it), and the lines' ticks on a night with a buy printed beside.
9. Save and load in the middle of a second way gives the same ticks to the end.
10. The whole hands suite: his count has one failed row, hands.stroke-calls, on both his trees; on ad2d9f1e that row is
    UNKNOWN to me at this hour (not run for this reading). It is named before anything is offered.
11. What a tracked hand does: UNKNOWN and said so; the change does not reach it.

## 5. His question: a second way, or aim at the thing as the close begins
BY FILE the second block alone (aim again as the close begins, no new legs) changes no tick count and so no line's
tick, and is free of (A) and (H); it keeps (B), (C), (D), (E), (F) and it lets the closing hand slide after the thing
it pushed. The second way holds more by his count and costs (A) and (H). Neither is a mend of the cause he names (the
open reaching hand pushes the thing before the close): the standing answer to that cause in this file is the way from
over (TAKE_OVER_CLEAR_M), which changes every such take's ticks. Which is taken is the lead's to rule. B6143 (2)
stands for me: I mend nothing in the scripted way and add no from-over reach.

## 6. The two grip words, one line
gripFor does not read the table's grip word (ThingShape carries none, and no file of src/hands names the flare, the
firecrackers, the darts or the rocket: 0 lines, MEASURED by search on ad2d9f1e); the flare is "pinch" and the
firecrackers "fist" by one line of size alone (grips.ts gripNameFor: "fist" if the kind is on the list of nine or the
thing is not flat and its radius is over 0.024, else "pinch"), a marked stand-in, so neither word is meant by anyone;
BY FILE the firecrackers, fist and not flat, are taken from over and are outside road (a), the flare is inside it.
