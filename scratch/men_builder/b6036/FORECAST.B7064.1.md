# FORECAST.B7064.1 — the four starts of B7064 (3) on 6f4e741c (scratch), pushed before the first

Written 9:36:29 AM MT, Dec 12. Root free 1793M. Checkout 6f4e741c83df2d6e27dd3dccda3d0767a63099f7, tree clean. No start made yet under B7064.

## Corrections to the pushed paper RUN.B7056.2 (abd05094), which is not rewritten
- C7. Where it says the 4.11 s print of tests/men.reach-aftertopup.test.ts is "earlier trial 0c1b8ec2's line", read: on d4656fd4 (my FORECAST.B6778).
- C8. Its (3) forecast for tests/men.reach-aftertopup.test.ts ("2 passed 6 in 10; a red by name possible; Vince's cases now start from the risen wrist") is wrong, and so is my mail's line that this test "would read a push cut in over a risen step". Read by file at 9:35 AM (MEASURED, the file's own lines): the row reads `reach.drawnOf` (the clip's step drawn, lines 79 to 92) and the wrist of a second man with no reach (lines 47 to 60). `drawnOf` counts the way from the file's pose (`afterTopUp`, `wristOfFile`); it calls neither `apply` nor `cameAt`. The rise of 6f4e741c is only in those two. So the test cannot see the rise.
- What follows: none of the four starts reads a push cut in over a risen step. On the three nights each of Vince's three top ups is cut into after its step 5, where there is no rise (my probes). It stays NOT DONE by name after the four.

## The four starts, one at a time, in this order, each `NO_COLOR=1 timeout <bound> npx vitest run <file>`, prints to /dev/shm
| # | file | bound s | forecast s | forecast |
|---|---|---|---|---|
| 1 | tests/men.reach-aftertopup.test.ts | 30 | 4 to 8 | 2 passed. Both MEASURED lines letter for letter as on d4656fd4: Vince 234 cases, 179 late, 0 not home, 0 back, 0 over, longest 57.8 mm; Donnie 189, 181, 0, 0, 0, 51.4 mm. |
| 2 | tests/men.reach.test.ts | 420 | 328 (310 to 360) | 10 passed. Lines as the 8:13 AM print on 8e8ca908 but for time lines: Vince's longest step through push clips 57.1 mm; ways in 131, wrist steps 619, over 60 mm 0, longest 53.9 mm; Donnie 54.4 and 54.5. |
| 3 | tests/men.rowswhole.test.ts | 200 | 157 (145 to 175) | 3 passed. MEASURED lines as the 8:08 AM print on 8e8ca908. |
| 4 | tests/men.padsin.test.ts (the rail count) | 360 | 272 to 290 | 2 passed. Lines as the 7:42 AM print on 8e8ca908: Vince pushes drawn 131; rail's drawn face before the first touch 0; at any time of the push clip rough 19 (held 0 of 3), film 41 (held 1 of 3). Its TOP UPS lines read "top ups drawn 0" on this line of hashes, so it does not read the rise either. |

About 765 s in all. Root: a dip to about 1,779 MB in each, 1,793 after. No start under 1,640 MB; stop at 1,600 MB.
Reds forecast by name: none.

## Stops
- Any red: the list stops; it is mailed first with its line and number, not mended.
- A line over 60 mm: said first, stop.
- A line that reads worse than the earlier print (a count under the felt or the rail goes up, a longest step goes up): stop and mail.
- A line that differs on the better side or neither side: printed as a miss, the list goes on.
- A start ended by its bound alone is not repeated (B7064: each inside its bound, no fifth start); it is said NOT DONE by name and the list goes on.

## Reads beside the runs (named before them)
git status, df, date; grep, awk and diff of my own prints under /dev/shm against the earlier ones; reading src/scenes/men/reach.ts, the tests and my prints by file for B7064 (4); `git show FETCH_HEAD:` of the first table's builder's prints (no fetch); writing the paper under out/work.
