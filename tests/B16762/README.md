# B16762 · Vince's right hand at shop entry

An active cuff adjustment could earn a dart catch before the hand was free. [The fix](https://github.com/BrandonChurch93/VR-Poker/commit/5060d6621f3b2a2175030509098f7a6ad79d6014) tests only the cuff actually in progress at the pose the shop sees. A later free wrist cannot justify an earlier palm sound.

## What changed in the historical traces

The mixed test blob is 8bb56075b0f59dc80c026c4daf6fb37dd489270f. All three reports have the ball hit at 2912, right-hand catch at 2913, first dart hit at 2930, bounce at 2931, roll at 2961, and second dart launch/impact at 3209/3219. The ball had long since left the hand. The second dart did not change trajectory.

- [B15650 green](https://github.com/BrandonChurch93/VR-Poker/blob/6824ebd1cf6b2fd3b4011bea6e38db0e08767784/deliver/looks/B15650/green.md): idle at 3216 and impact. Six positive held samples, palm 3220, board 3256.
- [B15966 J](https://github.com/BrandonChurch93/VR-Poker/blob/325776c1317dcf5105a0c4cd70489e7c39f6fea7/tests/B15966/raw.log): idle 3212, cuffs 3216 through 3248, idle 3252. Shop still credited palm and board; gesture gate allowed zero held poses.
- [B16658](https://github.com/BrandonChurch93/VR-Poker/blob/49d5711d4ae7daa89488fda0023d6f4069949bf2/tests/B16658/README.md#L17-L21): same busy impact, bounce 3220. [B15972](https://github.com/BrandonChurch93/VR-Poker/blob/35bccee177f678228dd95597a6a8bad91008b230/tests/B15972/README.md) added a refusal for cuffs already underway and spanning the entire hold. This explains the change from an invisible return to refusal. It did not explain why cuffs began.

Between green and J, [the miss marker and talk gate](https://github.com/BrandonChurch93/VR-Poker/compare/6824ebd1cf6b2fd3b4011bea6e38db0e08767784...325776c1317dcf5105a0c4cd70489e7c39f6fea7) changed the eligibility of the first dart's event. In the isolated scheduler comparison, the real marked event leaves G3.05 for the successful second return (3265–3327). Losing identity on the first dart makes the bounce spend G3.05 at 3015–3077, leaving only a wordless act at 3221. G3.10 runs 2925–3015 either way. That earlier G3.05 does not itself cover 3216. Neither the earlier complete queue nor the business stream at the pick is logged, so a specific upstream cause of the green-to-J scheduling divergence remains unproved.

## New isolated measurements

[Fixture](reservation.test.ts) and [passing trace](B16762-j3.log) on seed 1060. These are separate seams, not an XR purchase, poker hand, full-night replay, listening check, rendered film or stock retest. Inventory, one-tick grip, archived first post-release positions and velocities, stationary siblings and business due ticks are supplied. Production code selects the action and duration, advances free flight, steps Vince and shop, acknowledges through the table, and carries the miss identity through shop.gives and Game.player. Talk runs separately on those events after a fourth-night start, without a deal or other queued dialogue. It does not feed the puppet. No seed or production draw is replaced.

| Case | Actual result |
|---|---|
| First pair only | G3.10 right carry, ball palm 2913, first dart bounce 2931 with marked event 2932, no dart request, palm, board or G3.05. The logged public reservation probe excludes private ball memory; the shop itself includes it. |
| Second dart free / expired cuff [3156,3192) / new pick due 3216 | All three hit 3219; requested 3219, held 3220–3243, thrown 3244, board 3256. Peak wrist step 44.630 mm, maximum posed index-to-dart distance below 0.001 mm. |
| Same pick due 3216 without throw | Real cuff [3216,3252); same post-pick business stream as the witnessed incoming dart, which prevents a new cuff. Logical R at t=3219 exactly matches J: [-0.6068,0.858,-0.1549]. Drawn clip vince.action.idle-at-the-table.1, actual hand_R around [-0.6501,0.8138,0.2061]. The logical cuff target is not the skinned wrist. |
| Cuff already running [3204,3240), [red parent](B16762-j2.log) | The old rule required coverage through 3244. Palm 3220, board 3256 despite only two sampled poses; peak wrist step 229.796 mm, index gap 278.111 mm. |
| Same prior cuff, fixed | Same action and expiry. Only bounce 3220, marked event 3221, no request, hold, board or G3.05. Peak wrist step 8.510 mm. |

For hit H, the men have written image T=H+1 before shop entry. Reservation now means action is cuffs and since ≤ T < until. The passive rows cover starts before, on and after impact plus expiry and a future start. A cuff [3216,3252) blocks H=3215 through 3250, not H=3214 or 3251. Projectile, push and card checks are unchanged. The fixture counts positive poses on completed images 3224 through 3244 while the shop row is held, not the historic pre-step labels. Measurements use rough built hand_R and index_3_R through release; these are bone distances, not skin clearance or video.

## Run record

All three starts on Dec 21, 2026 MST. Verified the 15 detached reference entries; more than 8 GiB free before the checks. No stock invocation or retry.

- Setup 09:53:50, estimate/cap 60/120 s, projected 400 MiB. [Base](https://github.com/BrandonChurch93/VR-Poker/commit/c8fb65b5cbd8d41a52350034afdc02fa7865448e).
- 09:55:42–50, 20/40 s, 50 MiB. [Red fixture](https://github.com/BrandonChurch93/VR-Poker/commit/5378a85e18591da0c6601278305e1a224e9db9a6), exit 1. Its talk control omitted night_started, so none of its voice results are usable. Raw SHA-256 80354dab39e4018af88662b74d0bcfa38c9d7a201da21c86c55025be221fbf57.
- 09:56:43–53, 30/60 s, 120 MiB. Sparse checkout tsc --noEmit exit 0; both tests passed. Talk primed and passive timing checks added. Raw SHA-256 e5053ac2f8329ffb25026c8fd936865f12c87a894b4850fc79a7b06027683bb9.

Both targeted invocations used NO_COLOR=1 node_modules/.bin/vitest run tests/B16762/reservation.test.ts --maxWorkers=1 --retry=0 --reporter=verbose. Only the final invocation included the TypeScript check. No changes to previous evidence, protected tests, scripts, assets, seeds, verification or sound code.
