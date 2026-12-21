# B15454 · Two cut orders on the same built Sal

One start, exit 0, 2/2 checks in 5.24 s (45 s estimated, 90 s cap).
Clean a7b134c60f70174bae25b7bc22b3d23738debb8f on AE; only
tests/B15454/ added. See tests/B15454/README.md for the command.
Preflight: 7.1 GiB free, external copy 15/15 hashes and 14 configured
files. Combined output owner.log, SHA-256
b5860cf1251cdf8cd6cdf569ac917cd16ab90fec6343dc0dc145ea4281d935b4.

## Measured at the draw boundary

No shell before tonic. One visible shell on the original scalp at every
sample thereafter. Masks in tick order: 0, 1, 3, 7, 0, 4, 6, 7, 0. Each
tier had six different position/colour hashes. Both paths reached the same
short hash; regrowth twice returned the full hash. Ordered indices and
source-point mapping unchanged, all vertices indexed.

| Tier | Vertices | Indices | Initially short | Fully short |
|---|---:|---:|---|---|
| Rough | 848 | 3,699 | 2 / 60 / 71 | 47 / 381 / 389 |
| Film | 13,169 | 74,070 | 3 / 269 / 298 | 1,253 / 5,351 / 5,369 |

Triples count middle / negative X / positive X points outside the
transition. Initially short rim points count as short in both columns.

## Event boundary

Per tier: three growth dispatches G5.m11, six new-hair dispatches G5.m07,
no skin dispatches. Sal's temper read 0, 1, 2, 3, 3, 3, 3, 3, 3; one
temper.sal.2 and four temper.sal.3 dispatches. The shop was stepped, not
the game delivery slot (givenTick null). These are not completed payments,
heard lines or a physical player path. No typecheck, browser, rendering,
headset or visual review was run for this receipt.
