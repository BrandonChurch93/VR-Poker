# B14824 — Expiring house-card tap and later ranking regrab

The public branch agent/house-expiry-b14824 starts at 802f114e207b3ee382032ad9355de4de2dd112cf. Both commits below contain only tests. Intended execution target: locked B14816 d5fe7e2f6a21610dec5d3b4ebc1711878df8294f, tree 3af59edb00bb6b89ee82fc558a1339cdb6ed2c63, plus only the named fixture(s). No private ancestry on the public branch. This workspace verified the bundle SHA-256 bce202dac76fc8e163c6508960ba0a23cf2512b56889a0e6b84714ef9cad1e44, prerequisites, commit and tree but stayed below the 5 GiB preflight minimum after Git maintenance; no local test or build.

Use the configured, verified external reference copy. Check free space before each run. With the exact fixture in the isolated checkout, create the output directory outside it and run the cases separately:

~~~sh
o=/home/user/workspace/house14824-out/out
export VRPOKER_REFERENCE_COPY="$o/fresh"
df -h .
npm ci --ignore-scripts --no-audit --no-fund
df -h .
time timeout 420s node_modules/.bin/vitest run --retry=0 --maxWorkers=1 --reporter=json --outputFile="$o/house.json" tests/house-expiry/night.test.ts
df -h .
time timeout 420s node_modules/.bin/vitest run --retry=0 --maxWorkers=1 --reporter=json --outputFile="$o/regrab.json" tests/house-expiry/regrab.test.ts
df -h .
time timeout 420s npm run typecheck
~~~

## House pickup

Commit 9402e2adaad1e8b75b7b6d17fd5cb3f31c1c2efa; night.test.ts blob de30a18ebbc172bb0ae09e33a3740c6370428635. Real mouseHands, tablePort, room.v1 16:9, seed 1987. Not the B14818 default camera. At the ante, aim at the physical centre. Compare seated and held E (aim again after leaning), each without Tab or with button-down 0 or 6 ticks after Tab. Only the nearer right hand should take the card. The separate seventh route uses ordinary mouse play to hold a dealt fan in the right hand, then asks the left to pick up the house card.

meta.trace stores input ticks for buttons; physics observations are post-step ticks. Delay to grip is grip minus down. pending and expiry are observations of the transient feltTap state from save(), not settings. A held press must queue the correct card immediately, stay tracked, avoid moving the card more than 1 mm before grip, reach full grip, preserve the other hand and open once at pickup, without ordering. Watch both wrists every tick of the approach and 60-tick held press, measuring from the shoulders displaced by actual eye motion and independently via shoulderFor with the same headLean as the sleeve. Guard the two-segment length plus 1 µm and 2.2 m/s plus 0.00001 m/s. The fan setup is not counted as the measured pickup.

Independent run: 1/7 passed (exit 1, 20.350 s). Times here are absolute physics ticks; a dash means never observed, not a passing measurement. Both reach measures agree to the precision shown.

| Case | Down | feltTap ends | First over 560 mm | Peak mm | First card shift | Max shift mm before grip | Grip = open |
|---|---:|---:|---:|---:|---:|---:|---|
| Seated | 416 | 430 | 434 | 578.877 | — | 0 | R 432 |
| Seated Tab+0 | 412 | 426 | 426 | 578.877 | 427 | 1.614938 | R 434 |
| Seated Tab+6 | 418 | 432 | 432 | 578.877 | 433 | 1.614938 | R 440 |
| E held | 506 | — | — | 559.995 | — | 0 | R 528 |
| E held Tab+0 | 502 | — | — | 559.995 | 511 | 1.440742 | R 518 |
| E held Tab+6 | 508 | — | — | 559.995 | — | 0 | — |
| Right holding fan | 5300 | 5314 | 5318 | 581.607 | — | 0 | L 5316 |

Seated Tab cases first exceed reach on expiry (+14), shift at +15 and grip at +22. This lines up with B14818's separate public-baseline push trace. Expiry alone is not sufficient: without Tab and in the fan case, grip at +16 precedes the first reach fault at +18 and there is no shove. Each successful pickup produces exactly one shop.card.pick at grip.

E held has no temporary tap (see the leanTo exclusion in src/hands/sources/mouse.ts). Tab+0 shifts the card while in reach: right wrist x 56.023 → 50.796 mm as y reaches the 766 mm floor at +9. Tab+6 is a missing pickup, not evidence of the wrong hand taking another object. Despite the fixture's “wrong initial target” diagnostic at tick 509, neither side shows pendingPickup or a physical hold in ticks 509–568. The last aim was calculated at 470 before Tab, not recentered after the eye moved. A changed aim ray is plausible; the pre-down ray was not directly sampled. Do not count the stationary card in that miss as successful pickup coverage.

## Ranking card after HOME

Separate child dd19e555eb1fe0111fbefe33c5b115aeec4ea8b9; regrab.test.ts blob 0c0a2b21a9e42266847a866a3d5e8d1e457fc3a7. Left then right, and right then left. First take, F, reverse Shift-wheel, drag +80/+50 mm, release and allow 180 ticks. Require unheld, asleep, correct position and orientation before aiming again. Tab, then immediate down for a fresh physical pickup. No held-resume shortcut. Each leg has its own pre-grip displacement and first-motion tick; both arms, speed, tracking and unexpected shop contact are checked continuously.

Independent run: 2/2 passed (exit 0, 10.843 s). In both directions first down/grip 298/320, displacement away about 94.05 mm, button up 570, released 586, asleep 596, HOME offset 0 mm. Next down/grip 792/814. Each leg queued and physically held ranking_card on the requested side; 33 full ticks on each retake. All four approaches showed 0 mm pre-grip motion. Peak physical and drawn reach stayed below 560 mm. This is not an E-held test and makes no claim about other return or handoff timings.

## Execution identity

reserve_events_referee used detached 1d9e1e434ddb0d62ea1eaf8afc8775c9f8477a4e, tree ec7f4466615b92e7e7905236cb9b48a05efe2962, B14816 plus exactly the two original blobs above. Runner reported 15/15 external manifest and 14/14 names, 13 GiB available at launches, install exit 0 (5.333 s). See agent/house-controls-proof-b14824 under deliver/looks/B14824/independent/ for raw evidence. SHA-256:

~~~text
9adac9c6a8b658ec0f713e2d40bb3b4310c0f9d9082798f63dd88dcbfcf5502f  house.json
28d32af54b3528da6c245b2853a35aeb39bc534d4b37c4b3aac1513d246493f6  regrab.json
~~~

Initial typecheck exit 1 (8.419 s), TS7053 on regrab.test.ts lines 57 and 88. Public child 749682b55f4d0441ef1f59bd597c72c19152e519 changes only the literal pair to ([first,next] as const), blob d204d0ff49887af162cddd7312ddad43523eac12. No Vitest replay. These are automated mouse-input traces, not manual signoff.

Independent proof e1f3bc7f5cb5419c09d2f922771556582ba0a16e: the two JSON files and run.log match the blobs analyzed here. See typecheck-corrected.log in the same directory for the corrected local child 1bc3e7c718d78a513704ec7bb333b9602cbffde3, tree 0e928d4591cb6e5062e65bdd78a08fd1d731bbe2, typecheck-only exit 0 (8.517 s, 13 GiB free).

For each house case, filter meta.trace.rows to tick > down. Counting ticks where either hand's arm exceeds 0.560001 m yields 43/60 seated without Tab, 47/60 for each seated Tab case, 0/60 for each E case, and 43/60 with the fan. Violations persisted from first excess through the last measured tick; these were not single-frame excursions. Pre-grip displacement is horizontal (x,z) relative to the initial centre, excluding the first held tick.
