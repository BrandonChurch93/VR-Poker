# Which line gives "take the keys" 28 ticks, and the forms on the 28 lost nights of seeds 25 to 96: words and forecast (B6353 (5))

Written before the run. Read-only: no line of theirs or mine changed, nothing mended. Headset: UNKNOWN.
The folder src/scenes/sal/puppet is the same on my scratch e6404835 and on the joined line 0743e0b4 (MEASURED:
`git diff --stat 0743e0b4 e6404835 -- src/scenes/sal/puppet` prints nothing), so the lines below are the joined line's too.

## The line, by file (STATED by reading; one reckoning beside it)

The 28 is a LENGTH SET, not a cut by what follows. It is reckoned on the puppet step the game asks him for two
actions at once, and written at the action's start.

1. src/scenes/sal/puppet/respond.ts line 95: `pot_pushed` gives the man the pot goes to "pull in the pot", must.
   Line 104: `keys_lost` gives the dealer "take the keys", must. Where the pot is the dealer's, both fall on one step.
2. src/scenes/sal/puppet/system.ts lines 734 to 739, the run of two musts on one step:
   line 738 `const squeeze = totalSeconds > 0 ? runMostSeconds(seconds) / totalSeconds : 1;`
   line 739 `... ticks: ticksOf(seconds[i] * squeeze, ctx)`.
3. src/scenes/sal/puppet/actions.ts line 82: `runMostSeconds` is the seconds of the LAST action of the run (its
   head, lines 76 to 81: "the game's pace runs on from the last thing it asked and gives no more time for the
   ones before. The run is squeezed to fit, each action by its share").
4. system.ts line 749 keeps "take the keys" in his queue with its ticks; line 757 starts it with them when
   "pull in the pot" has run out; line 525 floors the ticks to a puppet step (4 ticks); line 530 writes
   `actionUntil`. Line 865 begins "idle" when it has run out.

Reckoned: "pull in the pot" is 2 x 0.9 = 1.8 s (actions.ts line 540, src/game/gaps.ts line 41), "take the keys"
1.2 s (actions.ts line 337); the run 3.0 s, squeezed to the last one's 1.2 s, share 0.4. So "pull in the pot"
1.8 x 0.4 x 60 = 43.2, rounded 43, floored to 40 ticks; "take the keys" 1.2 x 0.4 x 60 = 28.8, rounded 29,
floored to 28 ticks. MEASURED before on seed 14 (keysaction log): 40 ticks and 28 ticks. Both agree.

Whose: src/scenes/sal/puppet, the puppet's owner's. Sal's part (src/scenes/sal/built/keys.ts line 22) names the
touch 29 ticks after the action began, whatever its length: Sal's builder's.

## The run: the 28 lost nights of seeds 25 to 96

The same probe as seeds 1 to 24 (zz_keysdrawn, its sums unchanged), on e6404835, rough, with one print added: the
dealer's action and what waits in his queue at each change from the kept tick to the keys' rest. One run, nothing beside.
Seeds: 26, 27, 28, 29, 31, 34, 35, 36, 37, 43, 49, 52, 53, 54, 57, 60, 62, 69, 72, 75, 78, 79, 82, 83, 87, 91, 92, 96.

FORECAST
1. Every night: the keys drawn by the move on 38 ticks, apart from the world on 37.
2. Second form on 4 nights, seeds 27, 36, 82, 96 (the nights the place is kept 51 or 52 ticks): stands 19, goes 15,
   landed 4; most apart 287.9 mm standing; "pull in the pot" 40 ticks first with "take the keys 29" waiting in his
   queue; then "take the keys" 28 ticks.
3. First form on the other 24: stands 1, rides 30, landed 7; most apart 92.1 mm riding; "take the keys" 72 ticks,
   nothing waiting in his queue.
4. No third form. So of the 36 lost nights: 29 in the first form, 7 in the second.
5. Time 10 min 16 s, give or take 2 min (22 s a night).
