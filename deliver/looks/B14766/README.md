# B14766 · Side-table clearance on a dropped ten

MEASURED Dec 20 2026 MT, numerical gameplay proof, not pixels. On the real right take/toss/rest the ten covers 1,983.071 mm in 40 swept chords, down from 2,056.903. Every chord shortened by at least 0.676 mm. The release, pickup, launch, flight, landing, turn, bank and random-stream observations below did not move.

## Roots

- Base: clean local B14764 b6690b03daf5dd725210b168870a3bc27e5b5b9b, tree 79bff5dd35bc919de52df65373e73cc6821c962e. The bundle matched SHA-256 ac00f0e8d39d6bc76bac14a666e881306c11daae98695c58c86a8663035ec56f. Copied manifest 15/15; configured basenames 14/14. External copy selected throughout checks.
- Candidate: clean local 01d7e513d8a210798d179c17bfbf4aa864c06767, tree 409fa5063d80e0f0968259ad1194fdc96b3fbc7c. No shader join. No private history pushed.
- Transfer only: agent/lift-route-b14766 bd330a692f21250ca0c4245f15f0835eb92aaccd, parent ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9. Not a runnable join: restore just the two files into B14764. The previous stack-lift.ts blob ba055c4a983f81f01c0bc664d020b978f819bb5e is absent on the public parent. Its replacement 5bc7c8bd5024bd048d2f18073f8382b7e7f1acb5 adds 21 lines vs B14764; tests/lift-path/oblique.test.ts is new, 2688c377ab223577152c96021a928915aabf235f. Verified equal to the clean candidate's two blobs. No original test, pin, script or config edits.

## Mechanism and bounds

The old elevation bend had to clear the side table after only the nearest radial gap, even when the first tangent came in diagonally. On that straight leg, the fractional distance until either padded face can be reached is bounded below by its positive starting gap divided by absolute axis displacement. Both axes must overlap before collision, so use the larger bound, limited to that leg. The existing radial gaps for the rail, chair and crate still cap the run. The existing 25 mm horizontal allowance beyond the ten's corner and full step + 10 mm vertical allowance above the top remain.

Only a no-slide, single high bend exceeding the original step budget qualifies. Move it later only if the complete replacement fits that budget. No change to the plan-view tangents, man's radius, ramp formula, anchors, clocks, interpolation outside lift, or selection of who takes it. All originally within-budget profiles are untouched. The sampled path is still an arc-length parameterization, so a chord is no longer than its intervening travel.

The external B14761 probe ran unedited with registered reaches on rough, the timed 772-item list and seed 1987 night.later. Input through scripted hands, no state or timer edits. See base-rough.json, final-rough.json and summary.json. World ticks are one past the tick just processed.

| Right, stack.You.12 | Base | Candidate |
|---|---:|---:|
| Straight endpoint distance, mm | 1894.992 | 1894.992 |
| Peak lift chord, mm | 51.444057 | 49.999999 |
| Above 50 / above 51 mm | 40 / 39 | 0 / 0 |
| Player release / Donnie takes | 1207 / 1243 | 1207 / 1243 |
| Path T0 / final held pose | 1282 / 1283 | 1282 / 1283 |
| First air / landed | 1284 / 1323 | 1284 / 1323 |
| Anchor distance at 1280, mm | 154.332 | 142.375 |
| Exactly one matching table row, held | 41/41 | 41/41 |

All 39 intervening right positions changed; neither endpoint did. From [1.6339062048491226, 0.003, 1.191835176468517] to [0.497, 0.94, 0] m. Left trace unchanged (Vince, 46 steps, peak 47.361 mm). Both schedules match quiet control; both replay traces and six look/business stream hashes repeat within each root. Raw right trace differs between roots as intended.

In the independent right ledger replay, input hashes match. From stack selection at 991 through 1700, per-tick serialized game state, physical value of pot and all four seats, 13 named stream states, every thing's rotation and ownership/location, and all positions except the ten's 39 intermediate positions hash identically. See base-ledger.json and final-ledger.json. This checks observed states and not every possible future decision.

## Sweeps

Width and depth give a circumscribed yaw radius; use half thickness under each center. Bound the whole tick chord in the horizontal plane with a containing rectangle against each furniture box, exact closest point against cylinders, and the lower endpoint vertically. A positive separating gap on either dimension suffices. Treat furniture as solid to the floor. On the real candidate right lift the minimum conservative gaps in mm are 44.807 side, 120.986 rail, 6.810 Donnie, 531.286 chair, 1020.477 crate, 698.380 Sal, 1061.964 Vince and 734.129 shell walls (truncated). Floor contact is expected at pickup. This is against the physical proxies, not animated mesh triangles or every loose prop.

Synthetic survey: 50 mm grid x = -1.20..2.40 m, z = -1.90..1.90 m. Keep only starting sweeps certified clear, choose nearest man and try 36, 40 and 44 ticks at each, not a claim of reachable throws. Of 13,095 paths, 111 changed (33/45/33 by wait), all Donnie, all lower peaks within 50 mm and all certified clear. Minimum among changed: 6.221 mm man, 25.057 mm side, 85.479 mm rail. Zero unchecked clearance failures on this grid. Above cap: 4518 → 4407, of which 3337 exceed even on a straight line. Not a universal clamp; untouched exceptions remain. summary.json records the changed keys.

## Checks and reproduction

- Clean B14764: 21/21 original checks (return-lift 13, floor-cash-visible 5, stray-stack-deadline 3). First sparse collection lacked sal.json; included the missing input dependencies before running. Red control 531d124edf69409e9a013fd1d3b0c16960c6812c, new test only: expected 0.051444056668124204 <= 0.05.
- One geometry try 5b36082723d037c91ba60331577686d20c9e3fdc: 22/22 with the regression, max 49.999999 mm. Typecheck flagged the extra gripBlend property in test setup and absent sparse dependencies. Kept the same input object with an explicit intersection type. Added missing checkout inputs (emulator/tools, fixtures, parts and backed22) to sparse selection; no content edits to them.
- Clean final candidate: root npm ci; node_modules/.bin/tsc --noEmit --pretty false exited 0. Vitest 41/41, seven files, maxWorkers=2: original 21 plus lift-path 1, held-stack-return 8, floor-recovery 11. All three existing stray deadlines still measured 180 ticks. This is not the original men.handback timer test, which was not rerun or changed. No full suite, visual review, headset, shader join or publication.
- The isolated lift does not repair gaze or contact: qualifying look remains absent, right closest index pad 141.868 mm and no touch on the registered rough probe. The separate hand-motion work is not in either measured root. No change to the 80-tick pickup-to-landing interval or its contested duration assertion.

From each clean product root, set VRPOKER_REFERENCE_COPY to the verified external copy, P to the external directory containing these two observers, O to a fresh external output folder, and PROBE to the unmodified probe.mts from agent/handback-contact-b14761 at 731afb3a8eabeccc451992f8d8b9b90b16789955, deliver/looks/B14761, blob bb824873e40e5ce7cf577dd902b020b564b1399e. Set TAG=base then TAG=final respectively.

~~~sh
node_modules/.bin/tsx "$PROBE" rough "$O/$TAG-rough.json" registered
node_modules/.bin/tsx "$P/ledger.mts" "$O/$TAG-ledger.json"
# Base only (intermediate grid, not tracked):
node_modules/.bin/tsx "$P/survey.mts" "$O/grid.json" "$O/base-rough.json"
# Candidate only:
node_modules/.bin/tsx "$P/survey.mts" "$O/summary.json" "$O/final-rough.json" "$O/grid.json"
node_modules/.bin/vitest run tests/lift-path tests/return-lift/probe.test.ts tests/floor-cash-visible tests/stray-stack-deadline tests/held-stack-return tests/floor-recovery --maxWorkers=2
~~~
