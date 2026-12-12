# FORECAST.B7087.1 — tests/scene.vince.body-wholestep.test.ts on f7018a58, one start, read only

Written 10:25:30 AM MT, Dec 12. Root free 1793M. Checkout f7018a58be2ca9d6548c5baf4c1cb15bb38b03db, tree clean. No start made yet under B7087. No line of that file changes.

## What the file reads (by file, MEASURED)
- Three nights (seeds 2, 1987, 3), Vince alone, rough files, drawn on every tick; each night read once for its three rows; 9 rows.
- Line 136: `share = shown.reached ? shown.reached.share : null`. Row 2 of each night counts the ticks on which that share differs from the tick before's: on whole-step ticks (must be over 0) and on off-step ticks (must be 0).
- Row 3 of each night is marked it.fails (the talk's row, NOT MET of record) and counts as passed while it fails.

## What I expect at line 136
- Where the rise acts (the top up's steps with a pad under the top, the way home's steps with a pad under the top) the share is now the number 0 where null stood. null to 0 and 0 to null are counted as changes.
- The pose changes with the clip's step, on whole-step ticks. So the new changes fall on whole-step ticks: the counts "changes on N whole-step ticks" go up from the file's own header numbers (232, 462, 439 on cf3cf59d); off-step stays 0.
- His holds: the rise is the same on every tick of a step, so no hold moves off its step by it.

## Forecast
One start, `NO_COLOR=1 timeout 600 npx vitest run tests/scene.vince.body-wholestep.test.ts`, print to /dev/shm. 250 s (150 to 420). Root: a dip to about 1,779 MB, 1,793 after.
9 passed, 6 in 10.
Reds possible, by name:
- Row 2 of a night, "off-step ticks his reach's share changes on" not 0, by the rise: a tick on which the pose moves off its step (the talk's ticks: 8, 5 and 11 a night by the file's header, 0.2 to 0.9 mm) flips a pad across the top. 2 in 10.
- The same row red from under the rise: this file was never run by me on this line of hashes (held payments, the lift, the gate). 1 in 10. ONE start cannot tell this from the rise; telling them apart would need the same file on 8e8ca908, not granted.
- Row 1, his right hold over 0.01 mm on an off-step tick and not told apart. 1 in 10.

## Stops
- Red: stop. Mailed first with the failing line and number and whose file it is by the log; (2) is not begun. Proposal on paper only.
- A start ended by its bound alone is not repeated; said NOT DONE by name.
- No start under 1,640 MB; stop at 1,600 MB.

## Reads beside the run (named before it)
git status, df, date; grep and diff of my own prints; reading by file for B7087 (2): tests/men.wrists60.test.ts, tests/men.heldpush.test.ts, tests/men.padsin.test.ts and its helpers, src/scenes/men/nightwrists.tool.ts; git log of the test's file; writing the paper under out/work.
