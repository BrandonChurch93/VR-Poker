# B16644 — crowded dart draws

Base 2e602d67086cfc51983c3cb6ac78d2d198446e10, tree f7cad0d3da7551aebf0d761c7385950d7df31d36.
The test was committed first at e555daf9b9f96ad26a8d3206a51c4d858d6251ad and did not change between runs.

The full drawer skipped Sal's held dart at tick 3048 and Vince's older wall sibling at tick 3051.
Even with 47 base entries, the wall took the last slot and the drawer skipped Vince's held dart at tick 3049.
Both helpers now submit the existing posed copy at normal purchase priority. Only a lower-priority entry can give way.
Nothing changes the table, the catch, the release clock, the nine-dart history or the 48-entry limit.

The B16613-style fixture buys four packs, pulls up to 44 visible singles, and spends the final $20 on one three-dart order.
It supplies resting positions, player grip, release and contacts. Table acceptance, the shop's held and stuck transitions and world publication use production functions.
The test draws stuck then held on the same list, checking every tick through Sal putting his dart away or Vince throwing and landing it.
It distinguishes the second dart from the first and the loose third, all sharing one order ID.
This proves draw-list behavior, not a rendered frame or an independently played night.

| Start | Estimate / timeout | Growth above 5 GiB | Outcome |
| --- | --- | --- | --- |
| [Setup](setup.log) | 180 / 360 s | 2 GiB | 8.5 s; detached copies 15/15; exit 0 |
| [Before](red.log) | 90 / 180 s | 512 MiB | 5.7 s; 3 failed, 4 passed; exit 1 |
| [After and controls](combined.log) | 300 / 600 s | 1 GiB | 49.3 s; 91/91 in 14 files and full tsc --noEmit; both exit 0 |

The combined run used the regression commit plus the stuck.ts edit identified by SHA-256 in the log.
Logs retain script expansions and timestamps; ANSI color and trailing whitespace were stripped and the absolute worktree path replaced with a placeholder.
No retries or independent nights.
