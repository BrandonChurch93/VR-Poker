# FORECAST.B7142.1 — the probe on a way home not after a top up (B7142 (2)) and the thirteen other tests on beff21c1 (B7142 (1))

Written 12:11:35 PM MT, Dec 12, before any start. Root free 1793M; floor 1,640 MB, stop at 1,600 MB; root is read before each start. One process of the tree at a time. Checkout scratch/men_builder-b7104-hand at beff21c1, tree clean; no line changed. Nothing offered, joined or laid; nothing called MET; no clip or body file changed.

## Order, decided by me
B7142 does not put (2) after (1). The probe of (2) goes first: about 32 s, and its reading (the rise on a way home on beff21c1) is the one that has no reading at all. Then (1), shortest first.

## (2) By file, then one start
- By file (my prints, MEASURED at 11:50 and 11:58 AM on beff21c1): tests/men.wrists60's print, seed 2: Vince R 57.8 mm at tick 34,068, ante, vince.action.push-a-bet.2 step 20 to 21. tests/men.moneyhand's print, Vince, rough, seed 2, unlaid: 27 pushes, "the start before them: idle 27": no push of his on seed 2 starts from a top up. So this ante does not follow a top up, by those two lines.
- By sum: on seed 3 the same step 20 to 21 fell 88 ticks after the push's cut (28,648 to 28,736), so this push is cut in at about 33,980 and the window that was 28,700 to 28,760 there is 34,032 to 34,092 here (61 ticks).
- The start: /dev/shm/men_builder-b6106/b7142/probe.sh 60: a throwaway copy tests/zz_men_b7142_home2.test.ts of my scratch row as on f7018a58 (film body, film head; SEED 2; FROM, TO, PADS_FROM, PADS_TO and the title changed), removed at once, git status 0 lines after. About 32 s (the night runs to 34,092 where it ran to 28,760 in 26.6 s); bound 60 s. 0 MB kept; a dip of about 14 MB.
- Forecast: exit 0, 1 passed, no OVER line: 8 in 10. Longest Vince R step in the window 57.8 mm at 34,068: 8 in 10. A risen mark (share 0) on at least one step after the push's last let go: 5 in 10; I do not know that his pads stand short of the rail's height on a way home that begins from idle, and with none short there is no rise and no mark. Pad points under the rail's drawn face 0 of 61 on both rails: 7 in 10.
- Worse side, which stops me there: an OVER line; a tick with pad points under the rail's drawn face. Red by name: a wrist step over 60 mm where the first risen step follows the 57.8 mm step. No risen mark is not a red: it is said as "the rise is not reached here" and the list goes on.

## (1) Thirteen tests on beff21c1, one at a time, shortest first
Seconds are from my older prints under /dev/shm (three each, other hashes, not re-read which) plus about 5 s of start; bound is seconds plus 60 s. Stop at the first red and mail.
| # | file | seconds | bound s | forecast all passed | red by name |
|---|---|---|---|---|---|
| 1 | tests/men.reach-aftertopup.test.ts | 5 | 65 | 9 in 10 | a push clip cut in from a risen step of the top up reading over 60 mm (by my C8 it does not see the rise) |
| 2 | tests/men.laughover.test.ts | 13 | 73 | 9 in 10 | a row by the reach's helpers reading his wrist on a risen step |
| 3 | tests/men.reachjoins.test.ts | 30 | 90 | 8 in 10 | a join where the share now comes back risen (share 0) where nothing came back before |
| 4 | tests/men.walk.test.ts | 67 | 127 | 8 in 10 | a walked step read by the helpers on a top up or a way home |
| 5 | tests/men.pacejoin.test.ts | 68 | 128 | 8 in 10 | a paced step joined after a push's last let go |
| 6 | tests/men.actlaugh.test.ts | 76 | 136 | 8 in 10 | a laugh over an action's way home |
| 7 | tests/men.breathact.test.ts | 76 | 136 | 8 in 10 | the breath's share on a step the rise re-solves |
| 8 | tests/men.laughbuild.test.ts | 144 | 204 | 8 in 10 | a build read by the helpers on a risen step |
| 9 | tests/men.rowswhole.test.ts | 160 | 224 | 9 in 10 | none named: on 47016648 it reads Sal's puppet alone |
| 10 | tests/men.sipcuts.test.ts | 267 | 327 | 8 in 10 | a push cut over a sip where the hand's step is read on a way home |
| 11 | tests/men.pacebefore.test.ts | 310 | 370 | 7 in 10 | a row before a paced step: the piece "if (shares.abs <= 0 && !paced) return risenHome" gives a share where none was given |
| 12 | tests/men.headdrawn.test.ts | 941 | 1,001 | 7 in 10 | a tick where his body's draw and his sum differ because the rise re-solves his arm |
| 13 | tests/men.joinread.test.ts | 1,002 | 1,062 | 8 in 10 | the body's asks and the sum's asks differ on a tick of a risen step |
Cost about 3,160 s of starts (53 minutes) and the probe's 32 s. Root: 0 MB kept; a dip of about 14 MB in a run; no forecast puts root under 1,640 MB. The list will not have ended by 12:45 PM: the mail of that hour carries what has ended, and the list goes on after it. A start that ends by its bound alone may go once more at 1.5 times the bound (B6937 (6)); said if so.

## Reads beside a running start, named before it
My own prints under /dev/shm/men_builder-b6106 and my own papers under out/work/men, for B7142 (5); the clock and root. No git grep, no git show, no second process of the tree beside a run.
