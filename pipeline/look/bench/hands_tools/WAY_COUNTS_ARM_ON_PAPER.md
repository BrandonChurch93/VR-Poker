# The smallest change to the script's way: count the arm, come from over, say so. ON PAPER. 1:54 PM MT Dec 11

The hands' builder, by the lead's B6477 (3). ON PAPER ONLY: no src line, no build, no run, no draw; nothing named,
offered or laid. BY FILE at ad2d9f1e and BY RECORD from my earlier reads (named in each line; no number read
again). Every forecast below is a forecast, not MEASURED. The lead rules a scratch trial on this paper.

## Misses first
1. THE CHANGE DOES NOT TAKE THE CLOTH OUT OF THE GLASS, and I forecast so. BY RECORD (SLEEVE_UNDER_CLOTH_READ.md)
   the right cloth is inside glass.You to the read's LAST tick in 41 of 41: two seconds after the hold, when the
   way is over and the hand stands at the grasp. No way to the same grasp moves the arm at the grasp. The way can
   change the ticks before the hold; the grasp's place and turn it does not change. So the change's worth is
   mostly that the script SAYS where it is not clear. The list's order on the table is closed NOT MET, no place
   moves (B6477 (5)); a turn of the grasp for these kinds is NOT in this paper (it would be a second change).
2. The arm the script can count is the SOLVED line (elbowFor), not the drawn cloth. MEASURED earlier
   (SLEEVE_CLOTH_READ.md): the right cloth's ring lay up to 83.28 mm from the solved line at 200 mm from the
   wrist on some ticks of one night. The balls below are "at most" widths on a line that is not always where
   the cloth is drawn: the count can say "not clear" where the cloth is clear, and the reverse.
3. Two of the four finds are NOT covered: (b) and (c), the left cloth in the ashtray's outline and in his roll,
   are on the discard's PUT (keptOff, layDown), which this change does not touch.
4. A tracked hand and the mouse's hand are not the script: UNKNOWN, and untouched.
5. My forecasts F4, F5 and F6 are guesses and are named so. No run stands behind any row of the forecast.
6. The first trial (1708c54c, 48 lines added) chose from over only where the named hand read clear and gave its
   drawn numbers back otherwise. This paper goes from over ALWAYS for those kinds, as B6477 (3) words it. BY
   FILE that draws more numbers from the stream on the 61 starts that kept today's way: every line of that
   night after the take moves (the file's own warning, 391 to 393, ruling B1105). The made-up player's own four
   nights buy nothing, so BY FILE their lines do not move; a night with a buy does.

## The change, in three parts (src/hands/sources/scripted.ts alone; about 40 lines added, 3 changed; a sum by eye)
A. COUNT THE ARM. A new sum beside solidClear, after line 610; solidClear itself (592 to 610) is NOT changed.
   - armClear(world, hand, pose, but): balls on the line from the wrist to elbowFor(hand, pose, c).elbow (the
     import of line 16, used as lines 420, 633 and 671 use it), at 40, 80, 120, 160, 200 and 240 mm from the
     wrist; each as wide as the rough cloth's ring was MEASURED at most (SLEEVE_CLOTH_READ.md: 46.35 to 53.57
     mm to 200 mm; 64 mm at 280 mm): 54 mm to 200 mm, 64 mm at 240 mm. Against each thing that is not flat, is
     on the table and is not `but`, by solidClear's own form (lines 602 to 608: across less the radius, over
     the top, less the ball).
   - WHY NOT INSIDE solidClear: keptOff (612 on), takenOff (666 on) and overWhatStands (701 to 720) all stand
     on it; with the arm inside it every put and every stack's take of every night would be reckoned anew and
     BY FILE the nights' lines could move. Kept apart, only the take below reads the arm.
B. FROM OVER AT PLACE 1. Lines 396 to 397, fromOver: one case more, as the first trial's words had it: a thing
   whose id begins "bought", on the table, not flat, of the kinds bottle_rocket, die, dart, quarters, flare,
   gets [0, 2 * halfHeight + TAKE_OVER_CLEAR_M, 0]. take (462 to 471) then already builds the two reaches (to
   over it, then straight down, line 471). The table's own dice (dice.0 and so on) keep today's way.
C. READ BOTH REACHES WITH THE ARM, AND SAY SO. Lines 193 to 196 (the case "take"):
   - today line 195 gives phases[1] alone to overWhatStands. For a from-over take of part B both reaches are
     read ahead tick by tick as 705 to 716 read them, with the least of solidClear and armClear; the first
     reach's arc is raised by the least of REST_OVER_LIFTS_M that gives 14 mm (as 718 to 719).
   - where no raise gives 14 mm, line 720's silent `return ph` is kept for the way, and ONE line is pushed to a
     NEW list, notClear: the tick, the hand, the thing asked, the thing it is not clear of, the least in mm,
     and whether the hand's balls or the arm's read it.
   - the new list stands beside `skipped` (lines 144, 170, 825: three lines). It is NOT `skipped`: BY FILE
     tests/hands.moves.test.ts 65 expects skipped to be empty and tests/emulator.hands.test.ts 65 expects 0.

## The rows that read the way (BY FILE by search; not read through unless said)
- BY RECORD (FROM_OVER_TRIAL_READ.md): tests/shop.by-hands.test.ts, tests/hands.grips.test.ts and
  tests/table.peanutreach.test.ts: 104 rows, 100 passed and 4 expected fails on ad2d9f1e and on the first
  trial alike.
- tests/hands.keepoff.test.ts (the ashtray and the roll on his own nights; 0 lines with sleeve, cuff, forearm,
  elbow or cloth).
- By name alone, not opened for this paper: tests/hands.take-standing.test.ts, tests/hands.reach.test.ts,
  tests/hands.skip.test.ts, tests/hands.moves.test.ts, tests/hands.playthrough.test.ts,
  tests/shop.touch-again.test.ts. What each pins is NOT READ.
- No row today reads the arm or the cloth against a thing. A trial would need its own row, red first on the
  tip: by my tools that is the cloth's read (undercloth.print.mts) and the script's own new list.

## Forecast for a trial of this paper (no run behind it)
| row | what                                                                     | today (BY RECORD)   | forecast             |
|-----|--------------------------------------------------------------------------|---------------------|----------------------|
| F1  | right-hand starts with the right cloth in glass.You on some tick, of 50  | 41                  | 36 to 41             |
| F2  | of the 50 right-hand starts, said by the script (a line in notClear)     | 0                   | 41 to 50             |
| F3  | of 100 starts at place 1, from over                                      | 39 (first trial)    | 100                  |
| F3b | of 100, today's way kept and nothing said (the 61 of 100)                | 61 (first trial)    | 0                    |
| F3c | of 100, said not clear                                                   | 0                   | 61 to 100            |
| F4  | the asked thing moved before the hold, of 100 (a guess)                  | 63 (first trial)    | 0 to 30              |
| F5  | glass.You moved, of 50 right-hand starts (a guess)                       | 9                   | 0 to 9               |
| F6  | of the 104 rows, marks that change (a guess; which, I cannot say)        | 0 (first trial)     | 0 to 6               |
| F7  | his own four nights' lines (seeds 1987, 2, 5, 9)                         | as pinned           | no line moves        |
| F8  | the left cloth in dice.0 on the 10 left "dice" starts                    | 10                  | 0 to 10; said in 10  |
Why F1 stays high: miss 1. Why F2 can pass 41: the balls are "at most" widths, 14 mm is asked, and the 9 starts
where the glass moved read no cloth only because a moved thing is no longer read. Why F3c starts at 61: BY RECORD
the hand's balls alone read not clear in 61; with the arm it cannot be fewer, and the dice by the right hand
(from over in 10 of 10 in the first trial) had the cloth in the glass in 10 of 10. F8: from over the left hem may
miss dice.0 before the hold; I cannot say, so the row is as wide as it can be.

## What a trial of this paper would NOT settle
The arm through the glass at the grasp (miss 1); the discard's put (miss 3); the film tier; a hand that does
not start from rest; a night with an earlier order lying at place 1 (ONE SEED IS ONE SEED); a tracked hand.

## Under this paper, by the lead's B6508 (2), 2:33 PM MT Dec 11
The read of 2:18 PM (ARM_WIDTHS_READ.md, sleeve_line/armwide.ad2d9f1e.txt; 100 starts, 17,230 ticks): this
paper's widths as written catch the cloth's 6,273 ticks, 0 missed, and say too much on 2,852 ticks in 60 starts;
the ring's own widths catch 6,273, 0 missed, and say too much on 1,245 ticks in 43 starts, 1,206 of them dice.0
at the standing grasp; a ball at the hem's end over-says dice.1; one width of 34 mm misses 6. The widths above
stay as written.
