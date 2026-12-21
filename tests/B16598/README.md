# Voice recovery after eviction

Base: 3b257458e3fafa1b0c8d85255aaf470ec4b51d70. Existing dependencies; no install. The last run used 7a071dc9ae515ab9bd91cdd1fa66cf5b31c9b18e plus the final loader, player and test diff on this branch.

| Start | Estimate / hard cap | Growth allowance | Free before (bytes) | Result |
| --- | --- | --- | ---: | --- |
| 1 local git switch -c | 15 / 30 s | 100 MiB | 18124767232 | 0.104 s, exit 0 |
| 2 baseline launch | 30 / 60 s | 150 MiB | 18124808192 | exit 127 before Node; no measured red |
| 3 patched Vitest | 60 / 120 s | 300 MiB | 18124705792 | 7.419 s wall, 78/78, exit 0 |

The log named red.log is a launch error, not a test failure. The environment assignment before time made Bash look for an external executable that was not installed. No baseline rerun. In the base loader, the ordinary catch after re-decoding unconditionally deleted the raw file and marked it undecodable. Neither want nor demand could recover it from there.

The new path preserves only a previously successful copy. On failure the old row sees undecodable and stops waiting. Page wants, idle work and persisted return cannot spend the retry. A later explicit demand restores fetched only for the duration of the shared decode. Success uses ordinary admission and trimming; another failure deletes the copy. Each newly fetched copy starts without proof.

The final.log run covers seven new cases and unchanged livesound.loader, livesound.demand, livesound.pageshut and livesound.return. The tests use fake files and a fake audio context, not headset or listening evidence. Full typecheck reserved for integration because the sparse tree lacks stock test imports. No changes to stock checks, reports or startup probes.
