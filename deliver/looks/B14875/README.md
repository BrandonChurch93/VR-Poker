# B14875 — original nights on B14869

## Final disposition — RED, partial coverage

MEASURED 29 of 33 original files completed on B14869: 21 fully green, 8 red, 4 UNKNOWN. Of 270 collected tests: 245 passed, 21 failed, 4 not run. Both slices used the original nights project, one worker, no retries or test overrides. Vitest default timings below are per-file test milliseconds, not summed wall time. No missing fixture or test timeout occurred among executed cases.

- P2 3:43:46–4:46:17 PM MT, Vitest 3748.43 seconds, exit 1. 243 passed, 21 failed across 27 files. [Raw transcript](P2.log), [JSON](P2.json). Tracked diff remained empty. The stock faces.backed22 test produced untracked out/third_reader/backed22 (kit/notes/third_reader/backed22.ts:39); left untouched. No claims about stills or hardware.
- B14938 4:46:38–4:56:28 PM MT, estimate 15 min, cap 30 min, Vitest 588.05 seconds, exit 0. Fresh clean worktree of the same commit, 13 GiB free, identical dependencies, reference hashes rechecked. Only tests/join.oneglass.{film,rough}.2.test.ts, same reporters. 2/2 passed; exactly one glass in each of four places across 71,057 ticks on each tier. [Raw transcript](B14938.log), [JSON](B14938.json). Seed 5 and 9 pairs deliberately not launched per lead; no earlier result imported.

### First failures grouped by what they establish

- **Service duration:** shop.takeoff-table:819,842. Six seed tests plus one aggregate red. The 21 late orders are individual soft assertions inside those six, not the 21 failed tests across P2. Of 123 orders 105 were served, 18 unserved and zero dropped by the guard. Of 21 above the 5,400-tick bound, 12 had exceeded it before first place; 14 ultimately served, 7 gone unserved. Longest was 9,301 ticks including 7,484 behind others, seed 3 hairspray order_9. This is a queue-to-end measurement, not the shorter interval to service start.
- **History and state:** men.cuts:236 seed 2 eased true, 100 differences reported. At tick 2256 Sal's previous action was idle since 1892 rather than call the ante since 1868. At 4568 cut false/null rather than a cut of turn to a man since 4460. scene.sal.b707-sip-look:477 seed 1987 tick 2212, Sal E1.13 call the ante span 24 vs 132 ticks. shop.takeoff-table:455 taking_payment instead of waiting. These are observed mismatches, not established causes.
- **Ledger and timing pins:** scene.sal.b720-hand-rule:856 seed 2 tick 64659 player $0 and 26 pot stacks vs $60 and 10. This assertion precedes the pot-motion checks; it proves neither lost money nor a physical fault. shop.takeoff-table:367,424 camera press 5824 vs 4745 twice. Lines 548 and 647 each first diverge on the second spend, 1129 vs 512; both still end lost_keys_hand at $0. men.rowswhole:165 seed 2 last tick 66601 vs 67059.
- **Motion pins:** men.headturn:304 four peaks outside ±0.005 rad of their pins, including Vince seed 1987 at 0.2346 instead of 0.2597. Maximum held peak 0.2451, under 0.30. men.lookstand:197 counts 34 vs 27, 42 vs 37, 50 vs 37 for seeds 2, 3, 1987. The preceding comparison with the old rule passed. All original pins remain red.
- **CPU budget:** ui.placer-budget:106 seed 2 minimum of three worsts 2.017 ms vs 2.0 ms. Seed 1987 passed. Sal draw-cost passed 5/5 with 11,388 self-builds over 71,057 draws, 0.160 per draw.

### All original files

| File under tests/ | Verdict | Passed | Failed | ms |
|---|---|---:|---:|---:|
| faces.backed22.test.ts | PASS | 25 | 0 | 265719 |
| faces.eased-step.test.ts | PASS | 4 | 0 | 544 |
| hands.mouse-press.test.ts | PASS | 5 | 0 | 102343 |
| hands.stroke-calls.test.ts | PASS | 1 | 0 | 121697 |
| join.oneglass.film.2.test.ts | PASS | 1 | 0 | 302000 |
| join.oneglass.film.5.test.ts | UNKNOWN | — | — | — |
| join.oneglass.film.9.test.ts | UNKNOWN | — | — | — |
| join.oneglass.rough.2.test.ts | PASS | 1 | 0 | 280650 |
| join.oneglass.rough.5.test.ts | UNKNOWN | — | — | — |
| join.oneglass.rough.9.test.ts | UNKNOWN | — | — | — |
| men.cuts.test.ts | RED | 4 | 1 | 345092 |
| men.headturn.test.ts | RED | 1 | 1 | 317024 |
| men.lookstand.test.ts | RED | 0 | 3 | 177222 |
| men.rowswhole.test.ts | RED | 2 | 1 | 337637 |
| scene.sal.b707-sip-look.test.ts | RED | 15 | 1 | 176374 |
| scene.sal.b720-hand-rule.test.ts | RED | 19 | 1 | 116811 |
| scene.sal.b798-holdsteps.test.ts | PASS | 4 | 0 | 43211 |
| scene.sal.b931-gather.test.ts | PASS | 6 | 0 | 67366 |
| scene.sal.draw-cost.test.ts | PASS | 5 | 0 | 380638 |
| scene.sal.handsteps.test.ts | PASS | 14 | 0 | 134610 |
| scene.sal.serve.test.ts | PASS | 10 | 0 | 41196 |
| scene.sal.sip-glass.test.ts | PASS | 5 | 0 | 18082 |
| scene.sal.sync-fan.test.ts | PASS | 2 | 0 | 28140 |
| shop.printpicture.film-nights.test.ts | PASS | 6 | 0 | 515890 |
| shop.takeoff-night.test.ts | PASS | 12 | 0 | 129086 |
| shop.takeoff-table.test.ts | RED | 6 | 12 | 200637 |
| table.bought.spread.test.ts | PASS | 79 | 0 | 14309 |
| table.firstcall.test.ts | PASS | 4 | 0 | 7819 |
| table.refusedkeys.test.ts | PASS | 7 | 0 | 2707 |
| table.reserve-price.test.ts | PASS | 1 | 0 | 89519 |
| ui.placer-budget.test.ts | RED | 1 | 1 | 20056 |
| world.hand.skin.seat.test.ts | PASS | 3 | 0 | 24431 |
| world.sal.bodymask.whole.test.ts | PASS | 2 | 0 | 41852 |

### All over-bound orders

From P2.log, 10 moving-head nights. Per tests/shop.takeoff-table.test.ts:99–124 and 799–819, gone unserved means no matching purchase-history UID and item on queue departure. Payment, refusal, refund, level-one turn blocking and exact cause are UNKNOWN for those seven. No separate full-room payment trace was attributed to this cohort.

| Seed | Order | Item | Queue tick | Behind | First | Exit tick | Elapsed | Outcome |
|---:|---|---|---:|---:|---:|---:|---:|---|
| 1 | order_6 | darts | 1531 | 3856 | 1696 | 7083 | 5552 | served |
| 1 | order_7 | ball | 1831 | 5252 | 1684 | 8767 | 6936 | served |
| 1 | order_8 | quarters | 2131 | 6636 | 853 | 9620 | 7489 | served |
| 1 | order_9 | camera | 2431 | 7189 | 1091 | 10711 | 8280 | served |
| 1 | order_10 | boombox | 2731 | 7980 | 455 | 11166 | 8435 | gone unserved |
| 1 | order_31 | camera | 34831 | 4971 | 1445 | 41247 | 6416 | served |
| 1 | order_32 | hairspray | 35431 | 5816 | 1133 | 42380 | 6949 | served |
| 1 | order_33 | flare | 35731 | 6649 | 503 | 42883 | 7152 | gone unserved |
| 2 | order_8 | camera | 2131 | 4157 | 1448 | 7736 | 5605 | served |
| 2 | order_9 | boombox | 2431 | 5305 | 2228 | 9964 | 7533 | served |
| 2 | order_10 | hairspray | 2731 | 7233 | 496 | 10460 | 7729 | gone unserved |
| 3 | order_7 | camera | 1831 | 3892 | 2388 | 8111 | 6280 | served |
| 3 | order_8 | boombox | 2131 | 5980 | 1804 | 9915 | 7784 | served |
| 3 | order_9 | hairspray | 2431 | 7484 | 1817 | 11732 | 9301 | served |
| 3 | order_10 | lighter | 4531 | 7201 | 136 | 11868 | 7337 | gone unserved |
| 4 | order_7 | boombox | 1831 | 4163 | 1742 | 7736 | 5905 | served |
| 4 | order_8 | hairspray | 2131 | 5605 | 1943 | 9679 | 7548 | served |
| 4 | order_9 | flare | 2431 | 7248 | 79 | 9758 | 7327 | gone unserved |
| 5 | order_8 | flare | 2131 | 4841 | 760 | 7732 | 5601 | gone unserved |
| 6 | order_7 | flare | 1831 | 4313 | 2268 | 8412 | 6581 | served |
| 6 | order_8 | firecrackers | 2131 | 6281 | 4 | 8416 | 6285 | gone unserved |

## Preparation and interim record

MEASURED preflight, Dec 20 2026, 3:42 PM MT. Base `2e4a0c8cf539cc4177abd76f31b5770db9599a67`, tree `da2de69cdf2eb560c7e28160082d4b583b0f6519`. Main journal read at `740f8ab8ed808610b56359e7cc2874967c93ad33`, Status 1073. The earlier B14689 run on 102296ac9 is not part of these counts.

- P0: 18 GiB available (rounded), filtered depth-one clone, no checkout, under 4 min estimate.
- P1: Git object IDs exported directly to external out/refs, no approved folder checkout. Initial bulk fetch by object ID rejected by Git; direct blob reads succeeded. SHA-256 matched all 15 manifest entries, including the contact sheet. All 14 configured keys matched these names. Explicit VRPOKER_REFERENCE_COPY for Vitest.
- Sparse input checkout estimate 6 min, install 2 min, collection 2 min, double cutoffs. Evidence worktree is separate. No game changes, retiming, replacement pins or retries of red rows.
- No browser acceptance, headset measurement, or full Phase 7 signoff is inferred.

## P2 — first serial slice

MEASURED 3:43 PM MT. 16 GiB available (rounded), npm ci installed 123 packages in 6 s. Vitest 4.1.12 on Node 20.20.2. Stock `vitest list --project nights` produced 270 tests, 33 distinct files, matching all 33 quoted NIGHT_TESTS entries exactly (list.json). Git status empty. Full tests, tools, public, audio, script, sound, src, kit and out/night present plus pipeline code, Tripo metadata and film Lab record. No tracked fixture gap found in collection or direct file-path check. Excludes reference folders, other out/ artifacts and non-input pipeline media/bench artifacts.

Started 3:43:46 PM MT. Estimate 55 minutes, 110-minute cutoff. `vitest run --project nights` with all 27 non-oneglass paths, default + JSON reporters only. Serial worker, original limits. The six oneglass paths are reserved for P3; no overlap. P2.log contains the live transcript including ANSI codes; timestamps in the raw log are UTC. At 3:51 PM MT shop.takeoff-table was 6/18 and scene.sal.b720-hand-rule 19/20, serve 10/10 and sip-glass 5/5. Other rows UNKNOWN pending completion.
