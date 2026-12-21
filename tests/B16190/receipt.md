# B16190 · Mounted rocket support

MEASURED on clean [42577892](https://github.com/BrandonChurch93/VR-Poker/commit/42577892f2085ff7d72219b8a944c3ba1ef1f549), tree 109d7d621c02f4ed9ef4bbefcebd2bdfee3bca96, sole parent AG 05715a6692cdd1bdd87539dad0bbc3156bfc9887. The late support check kept the intact mount asleep and woke the motor after support loss. Both unchanged left and right ignition cases passed. No B16180 sound change, typecheck, full suite or headset claim.

| Dec 21, 2026 MT | Start | PGID | Available bytes | Estimate / kill s | Wall s | Exit |
|---|---|---:|---:|---:|---:|---:|
| 03:28:56 | [Clone, HTTP 429](prep.log) | 7641 | 16,428,814,336 | 100 / 200 | 0.110 | 128 |
| 03:29:11 | [Local sparse worktree](prep2.log) | 7749 | 16,428,810,240 | 100 / 200 | 9.526 | 0 |
| 03:29:39 | [Serial unit group](tests.log) | 8214 | 15,617,241,088 | 240 / 480 | 36.967 | 0 |

The local worktree used lock-matched packages. The exact HEAD, clean status, external reference copy (15/15) and 5 GiB floor were checked before the single test start. All 139 cases passed: takeoff 71, bottle ignition 17, rocket mounting 50 and the new late wake case 1. Typecheck was deferred to integration after the failed clone used a start.

Logs use UTC. Preparation logs are unchanged. The test log removes ANSI codes and trailing blanks and replaces the local path with `<checkout>`. Original SHA-256: `0cdf82acc917b15c51cf06e1eedabb09f3daed012ee6b34531afdf753155ba19`; published: `597cb0c59f456fe60225c3a0823a3a04d406ccfdbd9dd67e1aa2bd225860af90`.
