# B6021 (3): THE WORDS, written 8:55 PM MT, Dec 10, 2026, pushed BEFORE the numbers
Sal's scene's second builder. Trial 494f1fb5 is closed NOT MET; nothing is committed to its branch. No table file, no test, no bar.

## (3)(a) THE RECKONING, how it is made (from the trial's prints alone; nothing run for it)
- Prints read: kit/notes/sal2/prints/b6020/wholestep.seed3.txt and wholestep.seed7.txt (each whole step of 494f1fb5, no rise on the
  reach), and the scratch read of the same tree with the 40 mm rise on the reach, seed 3 (NOTE.md there; its steps are added to the prints).
- For each of the three (left hold, right hold, right elbow) and each part of the action (the reach, the carry, the way home):
  the printed steps are summed into a way against the part's time; that way is read again at N even shares of the part's time
  (straight between the printed steps), and the largest share is the reckoned largest whole step at N. The least N at or under
  55.0 mm is printed. This is a RECKONING: it takes each printed step as moved evenly inside itself. A step that is a jump of the
  arm's rig does not shrink with N; where the largest step stands alone between small ones I say so, and it is UNKNOWN till read.
- The right hold with the rise back in is reckoned twice: (i) by the scratch read with the rise as it was built (its unevenness in);
  (ii) by the sum of the way itself, even, the straight way and the 40 mm arc, from the places measured.
- WHAT ELSE THE COUNT MOVES, read by the file and named with its owner: the touch's tick and the let go's tick (keys.ts KEYS_TICKS,
  mine); the puppet's marks grab at 0.4 and release at 0.8 of 72 ticks (src/scenes/sal/puppet/actions.ts; the grab mark is ruled to
  stay); keys-part (a), the touch within 4 ticks of the grab mark and the let go within 4 of the release mark (the row's bar); the
  table's keysend.ts (the keys' way begins two ticks before the grab mark; not mine); the action's 72 ticks and the part's rest at 84;
  the line (src/talk/adapter.ts, kind keys.lost, on the event keys_lost) and the sounds (src/sound).

## (3)(b) PARTING (i), in the working tree alone on 494f1fb5 (detached), no commit
- One edit of keys.ts in the working tree, read by a word of the run's own (env KEYS_TRY), taken out after: "markoff" sets the plan's
  mark carrying to false on every tick (all else the trial's); "oldlean" gives the lean the old sum (the need of the tick's own place
  times the old weight, 10 ticks in and 10 out), the mark and all else the trial's. Run three times: as the trial, markoff, oldlean.
- Read: tests/scene.sal.keys-part.test.ts, the rows of his right elbow alone (-t "right elbow"), seeds 3 and 7, film and rough: (i)'s
  ticks under the felt, and (h) beside it. Disk before each run. Which of the two brings the 8 ticks is printed.
