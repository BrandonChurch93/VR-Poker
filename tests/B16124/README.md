# Y keyboard payment origins

The [single characterization](key-origin.test.ts) passed. On [Y](https://github.com/BrandonChurch93/VR-Poker/commit/be61dcd31b388503a3d80c32b745618ba23bf5f3) the first three keyboard payments produced one money.push apiece, each on the game acceptance tick, all at the intended seat:You fallback (0, 0.74, 0.40 m). Their actual stack paths began to the left. The 3D distance to the mean path origin was 314–352 mm. These are logged world coordinates, not an acoustic measurement.

| Key | Raw key / game / sound tick | stack.You IDs | Path start ticks | Rule force | Gain | Offset mm |
|---|---:|---|---|---:|---:|---:|
| A ante | 3569 | 14 | 3570 | 0.125 | 0.143573 | 352.287 |
| B raise | 4368 | 12, 13 | 4369, 4372 | 0.250 | 0.229842 | 314.238 |
| A call | 4930 | 10 | 4931 | 0.125 | 0.175125 | 350.000 |

Seed 5, night.first, live mode, shipped list read, no autoplay. The test uses [desktop arbitration and pokerKeys.press](../../src/main.ts#L229-L239), mouse hands, the input queue and real simulation systems. No DOM, playback, drawing, state injection or physical offer. It identifies previously player-owned stacks newly transferred to the pot, not by ID prefix. The [log](run.log) shows their previous positions, positions on payment, from fields and pathAt positions at each pathT0 agree. Force comes from [the game sound rule](../../src/sound/system.ts#L227-L241), not a stored event field.

[B16063](https://github.com/BrandonChurch93/VR-Poker/blob/d8687b4796d06f1ca81fb943a8d2c08ec7697567/tests/B16063/README.md) used physical offers. [B16074](https://github.com/BrandonChurch93/VR-Poker/blob/7265f1c036d6fa1bdadf36ed7dd11a88e6c348f7/tests/B16074/README.md) guarded synthetic shortcut flags on physical offers. This is a separate key-only path; no earlier check was repeated or weakened.

If the fallback policy changes, the table could hand off the exact [pushToPot return batch](../../src/scenes/table/money.ts#L531-L560) for a single verified keyed payment without an offer. Ownership is already cleared by [toPot](../../src/scenes/table/money.ts#L992-L1009). Sound alone should not guess from IDs or timestamps. No change implemented.

21 Dec 2026 UTC, one start, exit 0. [Command and timings](run.log): 11,821,359,104 bytes free, isolated group 24907, estimate 60 s, hard stop 120 s, wall 15.610 s, Vitest 13.15 s, case 9.09 s. Reused Y's pinned dependencies and verified copy. This test describes the unchanged parent only.
