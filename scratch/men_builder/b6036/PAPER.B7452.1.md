# PAPER.B7452.1: the top up's 24 as a sum, and a start on paper only (men's builder)

Clock 10:46 PM Mountain Time, Dec 12 (by script). Root 1725 MB free, memory 6938 MB available (by script). By file, zero starts, no line changed. Checkout de06a74e, git status 0 lines. Nothing named, offered or laid; nothing called MET. Counts are ticks from the top up's first tick.

## Misses first
1. C40, against RUN.B7443.2 lines L and my mail of 10:35 PM: I gave all eighteen push clips "after a top up drawn 24 counts". By the sum below a top up before a RAISE has 28 counts, not 24. So the six raise lines stand for a top up the game does not give. The twelve call and push-a-bet lines stand.
2. For those six, RECKONED from the print's own lists "late by top up step", read at step 6 and not 5: Vince raise.1 and raise.2 late 2 (not 1), touch on count 48; Vince raise.3 late 0, touch on count 64; Donnie raise.1 and raise.2 late 4, raise.3 late 5, touch on count 64. Their let go counts under 28: NOT READ.
3. The tool's words for the start of (b) are not written. This paper says what they would change; you asked for paper only.

## (3)(a) The share for the top up, as a sum (READ, then RECKONED)
READ:
- An action's seconds: top up, call, push a bet are the low of manMove times 0.9; ante is beforeShuffle times 0.9; raise is the low of manMove times 0.95 (src/scenes/sal/puppet/actions.ts l.379 to l.386).
- manMove is 1 to 3.5 and beforeShuffle is 1 (src/game/gaps.ts l.27, l.20). So 0.9 s each, and 0.95 s for a raise.
- The run's squeeze is the last action's seconds over the sum of all (actions.ts l.82; system.ts l.737, l.738). Each action gets its seconds times the squeeze, as ticks (l.739).
- Ticks are seconds times 60, rounded (system.ts l.141 to l.143; config/showcase.json l.640). An action ends on a puppet step: the ticks are cut down to a whole 4 (system.ts l.526; showcase.json l.642).
- The next of the run starts when the game's end of the first has come (system.ts l.346, l.347, l.754). orderedRowsWhole is false and only Sal is in ROWS_WHOLE_MEN (showcase.json l.617; world.ts l.244), so the built row does not lengthen that end.
RECKONED:
| Run | Squeeze | Top up's share | As ticks | Cut to a whole 4 |
|---|---|---|---|---|
| top up, then call, ante or push a bet | 0.9 / 1.8 = 0.5 | 0.45 s | 27 | 24 |
| top up, then raise | 0.95 / 1.85 = 0.5135 | 0.4622 s | 27.73, rounded 28 | 28 |
- So the 24 is RECKONED as well as MEASURED for Donnie's call and Vince's ante.
- The push that follows gets the same 24 ticks as its end for the game's orders, and is drawn to its clip's end (system.ts l.548 to l.551).
- The 28 before a raise is RECKONED only. It agrees with a note in actions.ts l.89 ("squeezed with a top up to 28 ticks"). Not MEASURED by me.

## (3)(b) ON PAPER ONLY, NOT RUN: the one start
What it is: the tool of 4f1942ea with two changes, on de06a74e, rough, seed 1987, no line under src changed.
- Change 1: Vince is drawn and read on every tick to 68,460, not 68,420. Line E stays as a check.
- Change 2: after the night's last read, four clips are drawn from a made slice. The slice is the night's own with only the variant changed, laid on a copy of the world; the night's world is not written. The things of each tick are kept as copies during the night for it.
What it gives:
- Vince's hand on counts 109 to 147 as the night draws it: wrist, pads' middle, pads' lowest point, hold_R, every tick. This is the sure part.
- Of the sixteen pushes not drawn, four at most, and those from a made slice, not from the night: Vince push-a-bet.1 and push-a-bet.2 (his ante's other two variants), Donnie call.2 and call.3 (his call's other two). For each: which step stands on which count, and the hand on its touch and let go counts.
What it cannot give:
- The other twelve (Vince call.1 to .3 and raise.1 to .3; Donnie push-a-bet.1 to .3 and raise.1 to .3). They are another action of the game: other stacks, another count of stacks, other stamps. A raise also needs a top up of 28 counts, which this night does not hold.
- The stack travelling with a made clip. The table moved the night's stack by the night's variant; only the hand is read.
- A made draw as proof of the night. It is the drawer's answer to a slice I made.
- An eye that leans, film, a headset.
Named risks, NOT READ:
- Whether a copy of the world's things can be kept by tick. If not, the four print "NOT READ: threw" and the sure part still stands.
- Whether the reach's own memory (reach.ts l.565, l.899, l.1126) lets a made variant read what the night's variant left. The made draws come after the night's last read so that the night's lines cannot be moved by them.
- Whether any top up falls after tick 68,460 on this night.
Forecast, if you rule it:
- Command: run.sh 82.5 hand.b7452.txt npx vitest run tests/zz_men.b7452.test.ts. One process tree, nothing beside it. A check of the words alone before it, bound 5 s, as in B7443.
- Low 41 s, high 66 s, bound 82.5 s (25 percent over the high). The last start took 48.72 s; about 580 more draws at about 1 ms each.
- Root at or over 1,640 MB before it, stop under 1,600 MB; memory the same. Forecast lowest root 1,700 MB or more, lowest memory 6,200 MB or more. The print under 0.5 MB in /dev/shm.
- Reds forecast: none; exit 0, 1 of 1 green. Its only bar is the night's own ticks.
- Forecast readings: Vince's lines to count 108 the same as the kept print; line E count 148 as before; his hand at the pot's side on count 108 and in a home pose by count 147 (loose). For the four made clips: touch on count 40 (Vince) and 60 (Donnie), let go as in lines L (Vince 64 and 84; Donnie 76 and 84).
- The throwaway copy tests/zz_men.b7452.test.ts is removed at once after.

## Guard
No hash, count or name in B7452 differs from my paper.

## NOT DONE by name
Any start; the tool's words for (b); the 28 as MEASURED; the let go counts of the six raises under 28; the twelve pushes of another action as drawn; Vince's hand on counts 109 to 147.

Next correction is C41.
