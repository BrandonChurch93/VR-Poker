# B6267 (1)(d): the run that prints d and the grasp's height, seeds 1987, 2, 5, 9. THE READ, 08:29 MT Dec 11
Scratch 74dfc5986fd0f9e832d6ddf71262b9d6a4cf8a56 (one tool file over ad2d9f1e, pipeline/look/bench/hands_tools/
way_d_print.ts; no line of src, no test). Forecast: WAY_D_RUN_FORECAST.md (e6eee2f2), pushed before the run.
One run: the night hand.whole played by the made-up player's hands, 9,300 ticks a seed, four seeds, one after
another, each exit 0. Nothing is judged by it.

## MISSES FIRST
- MEASURED: 0 takes of the keys and 0 takes of the roll on all four seeds. I forecast 1 to 4 and 1 to 6.
  So the run printed NO d and NO grasp height: the two numbers the run was for are still UNKNOWN on a run.
  Forecast lines 2 to 6 are neither held nor fallen; line 7 did not arise.
- I asked for this run without first reading by file whether the made-up player takes either thing on these
  nights. That read was mine to make and would have cost nothing.
- The tool has no control line: it prints only takes of the keys or the roll, so its 0 is not told from a tool
  that sees no take at all. What it does show it reads of the hands' slice: knocks set down in the night 2, 2,
  0, 1 (seeds 1987, 2, 5, 9). I did not run it again; a second run is not in the lead's word.

## What the 0 means, BY FILE (not MEASURED)
- src/hands/player-script.ts line 144: the made-up player takes the keys only on the move stake_keys, which
  the game asks when the player is out of money and Sal offers the hand for the keys. Line 124: the roll is
  taken only when a bet's picks hold the roll. On hand.whole neither comes in 9,300 ticks on these seeds, if
  the tool's 0 is true.
- src/capture/presets.ts: the presets that are played by hands are hand.whole and review.hand; keys.offer is
  not played by hands and keys.hand starts when the keys are already staked. tests/hands.playthrough stakes the
  keys by the MOUSE's hands. So I know no standing night in which the SCRIPTED hand takes the keys.
- What follows for the from-over page, if the 0 is true: on the four seeds of the line ticks a scripted
  from-over widened to the roll and the keys would take no step at all; B1105's lines would not move there, and
  neither the speed nor the knock question of my 08:08 and 08:10 mails arises on those nights. They arise only
  where the roll or the keys are taken by the script: which nights those are, UNKNOWN to me.

## The shop's stand-in f0aca6de, READ BY FILE (the lead's B6267 (3)); not built on
- One file, src/hands/sources/scripted.ts, 5 lines added and 1 taken out over 1c6baf8b: fromOver's test gains
  "or the kind is one of bottle_rocket, die, dart, quarters, flare"; the height (2 half heights and 40 mm), the
  roll's and the keys' exclusion and every other line stand. It is today's from-over take as it is: three
  reaches, 6 more numbers, 34 ticks or more, for those five kinds only.
- His base 1c6baf8b is not my tree: its scripted.ts is 716 lines against 853 on ad2d9f1e (151 diff lines).
- BY FILE it touches no night without one of the five bought kinds: on the four line-tick seeds of hand.whole,
  no change, if none is bought there (not read).
- The ms row: his change is in the scripted source, whose step tests/hands.stroke-calls does not time. BY FILE
  his one line cannot move a timed step of that row. If that row changed state on his tree, the cause BY FILE
  is his base or his machine's load, not the stand-in's line. UNKNOWN until his numbers come.
