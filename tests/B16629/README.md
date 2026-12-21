# B16629 — caught purchase at drawer capacity

Base b96002ce8a4c68de198988a499ba32a401c0e5ed, tree 9c25c47009c657aef8e1d4894e47c539eb17a9d7.
The regression was committed first (f236eceadba37897f1a23481b3fd5c05ccf74e31) and unchanged between runs.

At tick 101 the table had put the purchased ball away and Vince had caught it, but the full list refused the overlay.
Both stationary and moving made rows reproduced the loss. At the real cap only, the same posed copy now competes as an ordinary purchase via appendDrawnThing.
It can replace the last lowest-priority made row but cannot replace another purchase, a print or a grip.
The count reflects successful insertions, not attempts. Smaller limits and kept-item behavior are unchanged.

The regression checks every tick from catch through backTick and the next table step, including draw identity, pose, duplicate refusal, draw cap and unchanged source rows.
This is a draw-list and table transition check, not rendered footage or an assertion about subsequent unrelated overlays.

| Start | Estimate / timeout | Growth above 5 GiB reserve | Result |
| --- | --- | --- | --- |
| [Sparse setup](setup.log) | 180 / 360 s | 2 GiB | 6.7 s, detached reference copies 15/15, exit 0 |
| [Original code](red.log) | 90 / 180 s | 512 MiB | 5.3 s, 2 failed and 2 passed, exit 1 |
| [Fixed code and controls](combined.log) | 240 / 480 s | 1 GiB | 42.0 s, 46/46 in 8 files, then full tsc --noEmit, both exit 0 |

Logs show stock npm script expansions, local timestamps and free space. The combined run used the regression commit plus the uncommitted ballback.ts change identified by SHA-256 in the log.
ANSI colors and trailing whitespace were removed and the absolute worktree path replaced by a placeholder. No retries.
