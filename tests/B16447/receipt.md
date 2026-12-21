# B16447 — Return to a still-burning road flare

Parent e1bb61812b80ca2fcd3459ef91639d00ddec0ac3, tree dba29fed2f67721bf45fc77340b68ea4b0f9d0fc. December 21, 2026, America/Boise. No install, build, render, other suites or night replay.

- #1 setup 06:58:14–15; history and source inspection through 06:58:39. Same sparse sandbox and previously verified 15/15 outward copies as B16444; approved tree unchanged. External manifest blob and stock preparation in setup.log.gz.
- #2 RED 06:59:02–10 (red.log.gz): 17 passed, 3 failed at line 176, zero starts rather than one after drop, in hand or coming back from hidden. File already loaded before the next draw.
- #3 GREEN 06:59:21–37 (final.log.gz): same test SHA-256, 20 passed, stock npm run typecheck exit 0. Each execution log includes command, local timestamps, available bytes and exit. Allowance 2 GiB above 5 GiB floor.

Seed 16447. Shop purchases at ticks 229 and 829. The left grip struck the older flare at tick 1201: key flare.burn, source thing:bought.1, since 1201, until 2401. Release used the table's release function. At tick 1813 each eligible case started one connected loop at 0.6833333333333336 s, at the current position rather than the strike, followed subsequent motion and stopped on the shop stop row. No extra loader request, demand, want, strike or event-log change on recovery.

The test uses the shop system, player, local manifest and Opus file metadata. Grip setup, post-release positions, time jumps, persisted page events, network and FakeAudio are modeled. The out case removes the flare from reach and uses the shop's stop; expiry at the boundary and stale or malformed ownership controls exercise the player without a stop. This is not a browser, acoustic or continuous physics proof.
