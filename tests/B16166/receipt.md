# B16166 — failed observer, do not merge

Base 383d0a97c55e203bc0a2e32bc3a48b0f3b3db794. Probe 0eef32018b1a6641cbe255fd9e7a312cd20386a9.
Three starts, no retry. Free bytes before each:

1. Prep (90/180 s), 13063413760. External copies checked 15/15. Elapsed not retained.
2. npm test -- tests/B16166/replacement-beer.test.ts (90/180 s), 12985155584. Failed 1/1 in 9.514 s wall.
3. npm run typecheck (30/60 s), 12985147392. Passed in 8.963 s wall.

Live night.later seed 1987, scripted finger poses. First beer charged one stack at 31, Sal collected at 156, delivery tick 850, bought.1 held in right hand with fill 1. During the intended toss the observer at line 52 treated every beer.* activity as a drink, including beer.smash on floor for bought.1. This is a test error, not evidence of a gameplay fault. A correct observer would require the separate first-bottle smash before checking the second-bottle drink. Replacement purchase, grip and drinking were never reached. No production edits.
