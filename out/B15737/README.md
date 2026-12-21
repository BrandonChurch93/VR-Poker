# B15737 · Standalone reactions during siren quiet

The [siren rule](https://github.com/BrandonChurch93/VR-Poker/blob/7b05617449fe932ad87214e0bcdebcb0828ade9a/kit/addenda/014-the-siren-and-the-table.md#L54-L64) explicitly names level 3 and 4 speech. This change interprets the same quiet as also excluding new discretionary standalone reactions. It does not assign them a speech priority.

| Start | Commit | Numeric RC | Wall | Vitest | Cases |
|---|---|---:|---:|---:|---|
| [1](B15737-1.log) | [Fixture](https://github.com/BrandonChurch93/VR-Poker/commit/63afc0d2f6ee97c5be27e45d7a35e41a28e96168) | 1 | 5.31 s | 2.92 s | 2 failed, 3 passed |
| [2](B15737-2.log) | [New-start guard](https://github.com/BrandonChurch93/VR-Poker/commit/6cf47b8229171a37245ea944032205d64e3581d0) | 0 | 5.11 s | 2.85 s | 5 passed |

The [fixture](https://github.com/BrandonChurch93/VR-Poker/blob/63afc0d2f6ee97c5be27e45d7a35e41a28e96168/tests/B15737/quiet.test.ts) feeds constructed early-hand events into the joined talk clock, with the siren span and line lengths from the shipped manifest. In quiet without D1.m15, Vince's F1.23 incorrectly had one mouth row, one play and one log entry. The expiry case likewise found an unwanted play. Both failed before the change and passed after. The normal 51-tick settle, an already-running reaction and the requested A4.07 line passed on both starts. After the fix a fresh refusal after quiet plays without a spacing penalty from the expired one.

Only admission to a new reaction changed. The clock is read as seen by the men; no siren is predicted or rescheduled. No other tests, full nights, playback, headset checks, builds or purchases were attempted. A third start is reserved for the lead.

Both raw logs retain ANSI colors and use the timed command's status, not tee. Each had a 10 s estimate, a 20 s hard limit and a 5 GiB free-space minimum. The unchanged test blob was bb3279ccee4b9cdeed73d2771e4c36364836395f.

SHA-256:

- B15737-1.log: 9225f6417b206d38ed68aaad5a95caa0f375d0b575dab709d92e4b939a28bdc1
- B15737-2.log: 3a087a545bea65d337d3ae6a06ae13a5bdd438bbb6d9dea77a6456899778591e
