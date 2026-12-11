# B6070: THE TAKE'S LENGTH MENDED. WORDS AND FORECAST BEFORE THE WORK. sal2, Dec 10, 2026, 11:46 PM MT.
## The bar, as the lead wrote it (B6070 (6)); I move no word of it
On all four nights (3, 7, 11, 12) the take plays its whole written 72 ticks when it starts behind another action, the scratch row
reads 4 green, and nothing cuts the take before its end.
## Where the cause lies (BY FILES, 6a6963ec)
src/scenes/sal/puppet/system.ts, lines 736 to 739: when the game asks one man for several actions on one step, each gets its
seconds x squeeze, squeeze = the last one's seconds / the sum. keys_lost and pot_pushed fall on one tick (src/game/game.ts 897, 905);
when Sal wins the keys' hand he is asked "pull in the pot" (1.8 s) and "take the keys" (1.2 s): 0.72 s and 0.48 s, 40 and 28 ticks.
## Whose file, and the default I take where two words meet
The file is under src/scenes/sal/, so by B6070 (5) the mend is mine to make now. B6053 said I change no line under
src/scenes/sal/puppet/, and kit/PROGRESS.md line 810 STATES the puppet is the engine's owner's (B191). I take the later word and
make the mend, and I put it on a branch whose name ends NOT-TO-LAY (agent/sal2-take-length-NOT-TO-LAY), on the rows' commit
6a6963ec, so that neither word is broken: the mend exists, is read, and is laid nowhere before the lead rules. Named to no one.
## The mend, in words (one line of system.ts changed, a comment beside it)
An action that is not of kind "game" keeps its own seconds in such a run; the actions of the game in the run are squeezed exactly as
today (the same squeeze, the same sum). So the pull stays 40 ticks (4 to 44 after keys_lost) and the take plays 72 (44 to 116).
Why by kind and not by name: the squeeze stands on "the game's pace runs on from the last thing it asked" (actions.ts 76 to 82),
and the game waits on actions of kind game alone (busyUntil, system.ts 547). The musts of another kind are two: "take the keys"
(keys_lost, respond.ts 104) and "good night" (night_ended, respond.ts 36).
What it does not do: the pull's own 40 of 108 written ticks is not touched (not in the bar); "take the keys" stays kind react and
holds no gather; hand_ended still gives Sal the must "gather the cards" (B6070 (8): written as found, not mended).
## MY FORECAST, by name
tests/men.test.ts (the puppet's; nights config.seed, 2, 3, the puppet alone), NO row turns:
- "every action of the game ends before the game asks the same man for the next one": stays green. It reads kind game alone, and no
  game action's length changes. (My 11:19 PM word named this row for mend S1, which lengthens the pull; this mend does not.)
- "every action of the game a happening asks for starts on the next puppet step": stays green; the take's first tick does not move.
- "the marks of an action ... fall inside the action": stays green.
- "the dealer's long actions end inside the time the game's pace gives them": stays green (not read to the end: UNKNOWN whether it
  reads the take; if it does, this is the row I would see turn).
- "put into the engine's own list of systems in place of the stand-in men, they do not move one happening of a night by a tick": green.
My own: tests/scene.sal.ended-pace.test.ts 5 of 5, tests/men.squeeze.test.ts 3 of 3, tests/scene.sal.plainchange.test.ts 4 of 4: all
stay green. The scratch row: 4 green; night 11 turns: the take 44 to 116, marks at ages 29 and 58.
Night 11 after the mend, RECKONED: the take ends 116 ticks after keys_lost; Sal's line B12.15 begins at +127 and hand_ended comes at
+447 as now; no action of his begins between +72 and +116 today (the end_hand print), so nothing cuts the take. A may can begin over
a react action by the file (system.ts line 716, "free"); none is forecast on these four nights.
Nights 3, 7, 12: not one tick changes (one must on the step: squeeze 1).
The nine ways after it: on night 11 the marks fall at ages 29 and 58 like the others, so the halves of row (a) read as on nights
3, 7 and 12; the hold's steps do not change (the part's ages are written). So the table of 14.3 stands on all four nights and
STILL no row of nine holds: the reach stays red. That is my forecast of the read, said before it.
WHAT WOULD CHANGE MY WORD: any row of the files above turning; the take cut on any night; a tick of nights 3, 7 or 12 moving.
## Order (B6070 (7))
These words pushed; the mend, npx tsc --noEmit; the three files each alone; the scratch row on four nights; the end_hand read on four
nights (it also reads the 7 and 13 ticks again, no draw); the places read on four nights; tests/men.test.ts alone. One process at a
time; disk before and after each; floor 1,400 MB. Nothing named, offered or laid.
