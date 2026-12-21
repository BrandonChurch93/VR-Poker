# B15120 — five recovered clipper gestures, one remaining red

Base 71f08f409e4df784489c4a0c598efeb86a097649 (B15108 on F). Product only: 231795200bea2b335e45e3ff3c3d76cd3282345d. New tests only: 4a1b696e1865902c12d8370a065e650b9ce6e3c3. No original test edits or other product files. K 12ae87145f6eddabe405728a8561f56d80172ce5 has the same two source blobs as F before this change; K was not run.

Only an earned G5.03 or G5.07 still unstarted during its own matching speech can get a later opening. The passive receipt is not a queued hand action. It expires at a hand change, replacement, interrupted speech, 96 puppet steps after the words, or 192 steps after the cut, whichever applies first. The ordinary booking must fit. No change to speech, the hand poses, normal expiry or game timing.

## Paid route and outcomes

Same physical checkout, tracked finger grip, close contact, switch, payout and second deal as B15108; only its six reds selected in tests/B15120/earned.test.ts. B120-R-Sal and B120-R-Donnie logs retain stdout and failures. Each case ran once on the fix. No extra image renders: measured the drawn rough right wrist in world space at the puppet cadence and the per-hand shares of the live target pose. Movement is maximum displacement from first sample, not distance to skin.

| Man | Stage | Cut | Gesture start | Samples | Right wrist | Actual pose | End / next turn |
|---|---|---:|---:|---:|---:|---|---|
| Sal | deal | 1785 | 2272 | 36 | 248 mm | right, left holds cards | 5816 / 7072 |
| Sal | before_draw | 1786 | 2272 | 36 | 248 mm | right, left holds cards | 5816 / 7072 |
| Donnie | deal | 1785 | 2292 | 46 | 500 mm | right, left holds cards | 5968 / 7226 |
| Donnie | before_draw | 1786 | 2292 | 46 | 500 mm | right, left holds cards | 5968 / 7226 |
| Donnie | after_draw | 3629 | none | 0 | — | **failed** | 6260 / 7518 |
| Donnie | showdown | 4542 | 5036 | 46 | 524 mm | both, cards shown | 6372 / 7692 |

All five starts reached full share. Donnie had 29 samples above half share on both hands at showdown; he used just the free right hand on the two earlier starts. The left target never took over held cards. Each row matched its B15108 baseline exactly for cue tick, words, speech counts, acceptance, dispatch, balances, winners, end tick, next turn tick, pot, cut flags and changed vertex count. Each paid $160 to You and reached the next deal. No claim of a general poker regression sweep.

Donnie after_draw: first words 3739–3990. His wager intervenes, and from 4184 the known opening is 120 ticks against 184 required. The first later observed full opening at 4500 is 871 ticks after contact, beyond the 768-tick cap. No stale reach at Sal's joke, no retry, no relaxed assertion.

Booking tuples: tick, action, cards, line ID, gesture ID, since, receipt speech end, gesture free, known span fits, held business, showdown loss, handback, homing, carried, serving, action in inbox, pending kind, pending actor, known free ticks (null for infinity).

B120-G: 17 isolated guards passed. The first TypeScript check rejected a partial synthetic view cast. Replaced only the fixture initialization with the same fields via Object.assign; the second tsc --noEmit exited 0 with no output. Guard gameplay was not repeated. No timeouts changed.
