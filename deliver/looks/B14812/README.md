# B14812 — Vince's two-stack calls: held geometry is not ready for a source trial

Separate red regression fb64d9ea05246f668007d71059c1c424f8373951 on agent/vince-reach-b14812. Tested runtime d717e8e3bafaf75a3ee1612d5c8441c3a76034f2, unchanged. No table, reach, clip, stamp, landing or script edits; no product trials. This proof branch is not for integration.

The B14809 turned route removes cash–roll intersections, but not the hand–roll intersections. Moving only the money fails the 30 mm nearest-pad limit on every release. Translating the real posed hand with the top stack and reseating the lowest covered fingertip 0.5 mm over it gives an acceptable nominal grip, yet a strict hand triangle crossing into roll.Vince.0 at **every release on both tiers** and at H19's preceding beat. H20 also exceeds the 60 mm limit on a linear four-step return. This rejects this particular path and hand translation, not every possible arm, wrist or finger motion.

## Registered baseline and unchanged clocks

night.first capture, seed 93 autoplay, list read, seatThree plus ordinary Sal giver. Read events by hand number, paired physical stack identities and call stamp. The actual held stack positions in this study and the independent B14802 data agree exactly on the sampled beats. Landings are calculated by landingTickOf on the original stamped moves, not re-pinned fixture times. The last held tick is inclusive.

| Hand | Ordered stack names after stack. | Touch | Last held | Landings | Fixed hand, nearest pad worst at release (rough / film mm) |
|---|---|---:|---:|---|---|
| 15 | Donnie.6, Sal.14 | 83512 | 83544 | 83556, 83554 | 47.97 / 45.47 |
| 17 | You.12, Donnie.12 | 94548 | 94576 | 94586, 94590 | 49.91 / 48.63 |
| 19 | Donnie.39, Sal.1 | 104588 | 104620 | 104633, 104632 | 35.16 / 35.92 |
| 20 | Sal.5, Sal.13 | 110712 | 110760 | 110774, 110770 | 63.08 / 62.76 |

## Offline checks

No altered pose was fed back to a scene. record.mjs records one seated model's skinned pads and right hand, table object transforms, company of the two stacks and player watch seat at the original puppet beats. study.mjs compares these in room coordinates against the candidate upper endpoint and last push in 9cc0f97f029224d8ae833b5229ca0a3c892e4e49:deliver/looks/B14809/forward.json. Keep the pair's original offset through release. Settle the money by the penultimate beat to the nearest multiple of π about Y (positive-Z sources to π, negative-Z to 0); do not reinterpret this as an authored prop or texture change. Translate the measured hand and wrist by the upper-centre change and remeasure coverage at the new yaw before correcting the vertical gap. The touch pose remains unmodified. No new IK is solved. The ordinary player watch is on the player's left wrist, not Vince's right hand. The nearest watch seat to either proposed stack centre was 270.56 mm, far beyond the 74.1 mm stack half diagonal plus watch case and lugs (watch-seat.ts). This is a seat-distance bound, not a watch mesh test.

| Hand | Max translated wrist mm, rough / film | Recovery mm, rough / film | Max nearest pad mm, rough / film | Other stack strict crossings | Glass strict crossings |
|---|---|---|---|---:|---:|
| 15 | 47.61 / 48.22 | 6.07 / 5.80 | 12.69 / 11.46 | 19 | 0 |
| 17 | 47.14 / 47.35 | 7.27 / 7.40 | 13.16 / 12.24 | 13 | 0 |
| 19 | 54.32 / 54.30 | 53.72 / 54.40 | 14.41 / 15.99 | 24 | 6 |
| 20 | 53.93 / 53.91 | 66.34 / 66.59 | 13.12 / 16.14 | 35 | 10 |

Counts in this table are per tier and per moving stack/other-object/held puppet pose, not per tick. The shifted money avoids both rolls on every sampled beat with positive whole-mesh projection gaps ≥7.427 mm rough and ≥6.750 mm film. Ordinary proxies also report two H17 keys hits, without a strict GLB witness. This is not a clearance certificate for keys. Independent of those proxies, the strict open-edge versus triangle-interior witnesses on actual right-hand topology (994 rough or 1,780 film all-hand faces), stack and roll assets use both directions. A positive witness is conclusive; no witness is not proof of separation. Some hand–cash contacts also survive the nominal pad-gap test: see strictHand. The physical bands on the stack are not flat. Full triangle lists of jacket, arm and unrelated scene meshes were not tested. Unresolved outside-stack sweeps are not counted as proven collisions.

## Why the two sides must change together

In this product's reach.ts the H15/17 near-side grabs bypass pacedReserve and converge from different starting heights on one release. H19/20 share a column. Assigning a common release translation alone cannot put the lost layers back. A change to the table's held yaw must be reflected in the reach's skinned pad correction (currently top.data.fromYaw at lines 2182–2202). A subsequent release must also keep the settled yaw into flight; B14814 independently reports that inward lateral launch and turning must wait for sufficient clearance over the roll. Neither delayed launch nor table yaw was implemented or simulated in this study. Any replacement still needs compatible source-side routing past the glass, neighboring stacks and fingers, gesture recovery, unchanged clocks and independent release/flight checks.

## Replay

With external verified reference copy configured and dependencies installed, fetch the B14802 and B14809 refs without merging. From the test checkout, P is this proof folder. For both rough and film, supply the tier instead of TIER. The record is an external scratch log, not a modified world.

    ./node_modules/.bin/tsc --noEmit
    ./node_modules/.bin/vitest run --maxWorkers=1 tests/vince-reach
    node --import tsx "$P/record.mjs" TIER | tee ../out/vTIER.log
    node --import tsx "$P/study.mjs" ../out/vTIER.log | jq -s .

The first command passes. The regression is intentionally red on the untouched runtime. rough.json and film.json contain study.mjs rows in metres; crossings are actual moving stack versus roll, props the baseline proxy rows, newProps the hypothetical route proxies, strictCash actual prop mesh crossings for that route, and strictHand both observed and translated hand intersections. In the study JSON, fixedPad is the maximum over held beats, not the release-only sample in the first table. Record SHA-256 rough 49f6bf3c7f94a7c388a2a0111c2b76afe1f590373b6c631fc441a1f8fbd80e0a; film 562ec11bf514d65107b7b48a42a6c587fb0653cf0483b56784c3073a29bd06c9. Supporting commits B14802 11751233f85cd4a787a2ffbabc5fe9ccf249a7c9 and B14809 9cc0f97f029224d8ae833b5229ca0a3c892e4e49 read with git show, not parents.

red.json contains the full 140.23-second Vitest run's measured rows. Baseline on both tiers: 54 layer losses, 54 pair sweep failures, 152 outside-stack contacts, 34 pad gap failures, 48 roll contacts and two releases above felt. Glass contacts: 64 rough, 68 film. These are inclusive held-tick checks, distinct from the counts of poses in the offline witness.
