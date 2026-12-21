# Shipped files held to the peak (Decision B59)

Written by `node pipeline/sound/sound.mjs ship`, Dec 8, 2026, 11:10:43 PM MT. No call, no credits. Every number is MEASURED on the files under `public/audio/`, decoded again: the loudest sample of any channel, in dB. Nothing here says how a file sounds.

- The rule (the lead, Dec 2, 2026, 5:11 AM MT): a shipped sound or line is held to `mix.truePeakMaxDb` (-1 dB) on the file that ships. Where a set's file reads back over it, the lossless cut is turned down by the overshoot and 0.1 dB and both sets are encoded again; that is done again, up to three times, while a file is still over. The list's `peakDb` and `lufs` are read on the new files.
- Never edited (the manager's call M30): `glass.tip.1`, `glass.tip.2`.
- The music is checked on its own shipped files by its true peak (`audio/records/MUSIC.md`). A loop is not held by this rule yet: none reads back over the limit.
- Held: 54 files a set. Left over the limit: `glass.tip.1` (opus -0.9 dB), `ext.blast` (opus -0.5 dB).

| File | Before (dB) | Turned down (dB) | Steps | After (dB) | The cut's whole gain now (dB) |
|---|---|---|---|---|---|
| `glass.tip.1` | opus -0.9, mp3 -1.3 | 0: left as it is (M30) | 0 | as before | -0.1 |
| `beer.crate.2` | opus -0.9, mp3 -1.3 | 0.2 | 1 | opus -1, mp3 -1.5 | -0.2 |
| `bottle.smash.1` | opus -0.9, mp3 -1 | 0.2 | 1 | opus -1.1, mp3 -1.1 | -0.6 |
| `glass.smash.1` | opus -0.7, mp3 -1.1 | 0.8 | 2 | opus -1.5, mp3 -1.8 | -0.9 |
| `beer.smash` | opus -0.9, mp3 -0.7 | 0.7 | 2 | opus -1.7, mp3 -1.6 | -1.1 |
| `peanut.leather.1` | opus -0.6, mp3 -1 | 0.5 | 1 | opus -1.1, mp3 -1.1 | -0.5 |
| `peanut.ashtray.2` | opus -0.8, mp3 -0.9 | 0.3 | 1 | opus -1.1, mp3 -1.1 | -0.3 |
| `shop.under.2` | opus -0.9, mp3 -1.3 | 0.2 | 1 | opus -1, mp3 -1.5 | -0.4 |
| `darts.board.3` | opus -0.6, mp3 -1 | 0.5 | 1 | opus -1.1, mp3 -1.3 | -0.5 |
| `darts.wall.3` | opus -0.1, mp3 -0.2 | 1.7 | 2 | opus -1.1, mp3 -1.1 | -0.4 |
| `coins.scatter.1` | opus -0.8, mp3 -1.1 | 0.3 | 1 | opus -1.2, mp3 -1.4 | -0.3 |
| `coins.scatter.2` | opus -0.8, mp3 -1.2 | 0.3 | 1 | opus -1.2, mp3 -1.5 | -0.4 |
| `camera.shot.2` | opus -0.9, mp3 -0.8 | 0.3 | 1 | opus -1.2, mp3 -1.4 | -0.3 |
| `rocket.skitter` | opus -1, mp3 -0.5 | 0.6 | 1 | opus -1.5, mp3 -1.2 | -1.4 |
| `ext.end` | opus -1.3, mp3 -0.8 | 0.3 | 1 | opus -1.4, mp3 -1.3 | -1.3 |
| `A2.01` | opus -0.9, mp3 -1.3 | 0.2 | 1 | opus -1.1, mp3 -1.4 | -0.2 |
| `A5.14` | opus -0.6, mp3 -1 | 0.5 | 1 | opus -1.1, mp3 -1.4 | -1.4 |
| `A7.13` | opus -0.9, mp3 -1.5 | 0.2 | 1 | opus -1, mp3 -1.6 | -0.2 |
| `A7.14` | opus -0.9, mp3 -1.5 | 0.2 | 1 | opus -1.2, mp3 -1.6 | -0.6 |
| `A8.07` | opus -0.8, mp3 -1.4 | 0.3 | 1 | opus -1.3, mp3 -1.8 | -0.3 |
| `A9.20` | opus -0.7, mp3 -1.7 | 0.4 | 1 | opus -1.3, mp3 -2 | -0.4 |
| `A9.24` | opus -0.8, mp3 -1.2 | 0.3 | 1 | opus -1.1, mp3 -1.4 | -0.3 |
| `A9.27` | opus -0.3, mp3 -1.1 | 0.8 | 1 | opus -1.4, mp3 -2.3 | -1 |
| `A9.30` | opus -0.9, mp3 -1.6 | 0.5 | 2 | opus -1, mp3 -2 | -0.5 |
| `A13.08b` | opus -0.8, mp3 -1.2 | 0.3 | 1 | opus -1.3, mp3 -1.2 | -0.7 |
| `B2.03` | opus -0.9, mp3 -1.7 | 0.2 | 1 | opus -1.1, mp3 -1.5 | -0.2 |
| `B2.15` | opus -0.8, mp3 -1.5 | 0.3 | 1 | opus -1.2, mp3 -1.6 | -0.3 |
| `B7.07` | opus -1, mp3 -0.9 | 0.2 | 1 | opus -1.1, mp3 -1.1 | -0.7 |
| `B7.17` | opus -0.8, mp3 -1.6 | 0.3 | 1 | opus -1.2, mp3 -1.6 | -0.3 |
| `B12.07` | opus -0.8, mp3 -0.8 | 0.3 | 1 | opus -1.1, mp3 -1.8 | -0.5 |
| `C6.04` | opus -0.8, mp3 -1.8 | 0.3 | 1 | opus -1.3, mp3 -1.7 | -0.3 |
| `C6.23` | opus -0.8, mp3 -1.4 | 0.3 | 1 | opus -1.1, mp3 -2.1 | -0.3 |
| `C6.24` | opus -1, mp3 -0.8 | 0.3 | 1 | opus -1.3, mp3 -1.8 | -0.3 |
| `C8.03` | opus -0.8, mp3 -1.5 | 0.3 | 1 | opus -1.2, mp3 -2.1 | -0.5 |
| `C8.05` | opus -1.1, mp3 -0.7 | 0.4 | 1 | opus -1.4, mp3 -1.6 | -0.4 |
| `C10.r01` | opus -0.2, mp3 -1.3 | 1.2 | 2 | opus -1.3, mp3 -2.8 | -1.7 |
| `C11.13` | opus -0.6, mp3 -1.4 | 0.5 | 1 | opus -1, mp3 -2.1 | -0.7 |
| `D1.03` | opus -1, mp3 -0.9 | 0.2 | 1 | opus -1.2, mp3 -1.7 | -0.3 |
| `D1.150` | opus -0.8, mp3 -1.7 | 0.3 | 1 | opus -1.1, mp3 -1.8 | -0.7 |
| `D2.61` | opus -0.9, mp3 -1.4 | 0.2 | 1 | opus -1.1, mp3 -1.6 | -0.2 |
| `D2.72` | opus -0.9, mp3 -1.5 | 0.2 | 1 | opus -1.1, mp3 -1.4 | -0.2 |
| `D2.106` | opus -0.8, mp3 -1.6 | 0.5 | 2 | opus -1.5, mp3 -1.9 | -0.5 |
| `D2.113` | opus -0.8, mp3 -1.9 | 0.3 | 1 | opus -1.2, mp3 -1.9 | -0.3 |
| `D3.09` | opus -0.9, mp3 -1.4 | 0.2 | 1 | opus -1.2, mp3 -1.7 | -0.7 |
| `E1.09` | opus -0.9, mp3 -1.4 | 0.2 | 1 | opus -1.2, mp3 -1.6 | -0.4 |
| `E9.04` | opus -0.8, mp3 -1.3 | 0.3 | 1 | opus -1.3, mp3 -1.7 | -0.7 |
| `F1.26` | opus -0.5, mp3 -1.5 | 0.6 | 1 | opus -1.2, mp3 -2.1 | -0.7 |
| `F1.32` | opus -0.8, mp3 -1.1 | 0.3 | 1 | opus -1.1, mp3 -1.6 | -0.5 |
| `F1.33` | opus -0.7, mp3 -0.5 | 1 | 3 | opus -1.3, mp3 -1.2 | -1 |
| `G2.03` | opus -0.9, mp3 -1.5 | 0.2 | 1 | opus -1.2, mp3 -1.7 | -0.3 |
| `G3.08` | opus -1, mp3 -0.5 | 0.6 | 1 | opus -1.6, mp3 -1.7 | -0.6 |
| `G3.16` | opus -0.9, mp3 -1.4 | 0.4 | 2 | opus -1.1, mp3 -1.9 | -0.6 |
| `H1.06` | opus -0.8, mp3 -1.2 | 0.7 | 2 | opus -1.7, mp3 -2 | -0.7 |
| `H1.12` | opus -0.8, mp3 -1.3 | 0.3 | 1 | opus -1.3, mp3 -1.5 | -0.3 |
| `H1.13` | opus -2, mp3 -0.8 | 0.3 | 1 | opus -2.5, mp3 -2.2 | -0.3 |

## Dec 21, 2026 · B16136 correction

The Dec 8 statement that no loop exceeded the limit was incorrect: its next line lists [ext.blast](ext.blast.md). B59 now holds that loop too, in one step. This adds one held piece per set to the historical 54; of the two listed exceptions only `glass.tip.1` remains (M30). No other row was remeasured or changed.

| File | Before (dB) | Turned down (dB) | Steps | After (dB) | The cut's whole gain now (dB) |
|---|---|---|---|---|---|
| `ext.blast` | opus -0.5, mp3 -1.1 | 0.6 | 1 | opus -1.2, mp3 -1.7 | -1.3 |
