# B16680 — captured hairspray follows the can

Base b365042efe58a2c2343f190e56eb7acac69da5d7, tree a6e24f8faf4d70fca36cd0fe8ae2300e53c2b855. Product only 6356bc0a148e574b6f8ad639f87d29492005ebbf, tools/mix.mjs. Live player, game and assets unchanged.

## Boundary

Engine night.later seed 1987 with the list read. Controller samples (not a headset) tapped the shop card to buy two cans for 20 in-game dollars each, picked them up, squeezed and moved them across the listener, overlapped squeezes, lost tracking on the second controller and restarted the first. No injected sound rows or edited world poses. The test isolates the three stream plays in memory, using the shipped loop, the fixed head and recorded can slices only, no reverb. No production render or paid calls. Listening and headset results UNKNOWN.

## Observations

The costs, taps and six logged rows compare byte-for-byte across red.log and combined.log. Each new can uses STOP then PLAY, not SET. Positions below use the PLAY row on its tick, subsequent snapshots through STOP minus one, and that last active position during the fade.

| Can | Play to stop | Red max error | Patched max error |
|---|---|---:|---:|
| bought.1 | 2292 to 2346, handover | 398.62 mm | 0 mm |
| bought.2 | 2346 to 2413, controller tracking lost | 405.71 mm | 0 mm |
| bought.1 | 2446 to 2456, release | 0 mm, no tracker | 0 mm |

At loss, the stop row's Y is 1.08071075 m instead of the last active 1.0827545 m. The already-lost position is not an extra point on the trajectory. At normal release and handover the stop position agrees with the last active position.

Before the change, the moving stereo PCM hash equalled the fixed hash. Afterward the moving right-minus-left energy shares (normalized by total energy) went from −0.710 to +0.344, then +0.784 to −0.291. The stationary control stayed left then right. Its full PCM hash stayed identical to the no-track reference and the red baseline. Full hashes are in the logs.

The green test also checks pre-roll, disallowed SET rebinding and detached negative controls (missing or duplicate identity, nonfinite place, wrong kind, receipt, item or owner, away, broken, unheld). They do not edit the production run. Missing or invalid observations hold the last valid point; a valid sample of the same can can resume tracking. No malformed timestamp test.

## Runs

Three starts including setup. Free bytes / projected extra / estimate and hard limit / measured:

- Setup: 16974368768 / 512 MiB / 60 and 120 s / 17.589 s.
- Baseline: 16135548928 / 512 MiB / 90 and 180 s / 12.736 s. One focused test failed on absent trackers, positional error and unchanged moving PCM.
- Combined: 15479668736 / 768 MiB / 90 and 180 s / 42.261 s. Syntax and scoped strict tsc passed. Vitest 35/35: focused 1, B16270 4, shop.held-spray 11, shop.stream 11, twin-spray 8. The log begins with the red commit and working diff before commit. The green assertions add channel-direction and detached guard checks to the original positional and PCM comparisons.
