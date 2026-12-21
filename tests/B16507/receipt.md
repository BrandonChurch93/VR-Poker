# B16507 — Paid shop release matrix

130/130 passed in three stock unit files on 3b019415c5284aa799a15e670c8e1b92620ef874, tree 5934408c1ea6272daf5deae3c6563a14d4bcdbdc. One sparse preparation with existing locked modules, one test start, no retries. No changes to the candidate, stock commands, assertions, per-case timeouts (30 seconds), worker settings, gameplay or audio.

## Execution

```
npm test -- tests/shop.joined-comeback.test.ts tests/shop-reaction-matrix/others.test.ts tests/shop-reaction-matrix/boundaries.test.ts
```

Dec 21 2026, Mountain: 07:52:18–08:01:37, exit 0. Wall 559.216 s (Vitest 556.73 s), estimate 720 s, external cap 1,440 s. 17,961,013,248 bytes free before launch vs 5 GiB plus 1 GiB projection. Setup 07:51:32–07:51:34, estimate 120 s, cap 240 s, 5 GiB plus 512 MiB. No install or lazy fetch during test. Node 20.20.2, npm 10.8.2, Vitest 4.1.12. All 15 detached reference copies and their flat manifest matched the pin's blob IDs; manifest 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. Approved pictures never checked out. Audio manifest read: 772 items, 635 of 657 lines timed, 597 word-time rows kept. No listening or asset-completeness claim.

## Scope and cross-check

- shop.joined-comeback: catalog plus 72 scenarios, seed 1987. Exactly one run per configured item × ante, before_draw, draw, after_draw. All 72 logged prices matched config/showcase.json, every emitted named-use list matched its completed list (196 entries), no refusals. Each hand ended before the next deal. Uses, not purchases, are stage-specific.
- shop-reaction-matrix/others: 52 scenarios, seed 1060. 140 named presses, including rotating targets, room effects and paired tape commands. Each logged price matched config, no refusals, all eight milestones through redeal present with a later settled turn. No press preceded service. The first ante tape play used the first available input tick, 876, equal to the logged served tick as permitted by the test.
- shop-reaction-matrix/boundaries: 5 paid extinguisher runs, seed 1060. 15 contacts across three first-target rotations at deal, plus showdown and pot. Only the first contact is on the one-tick deal stage; the other two are during the physical deal. Each reached the next turn after hand end.
- 129 unique REPLIES runs. 623 shop rows including 258 buy.* entries (card and item), every givenTick equal to event tick + 1. All 525 rows with a moment had a matching first line, and 98 had no moment. No outstanding queued, dropped or unobserved moment in this sample.

## Longest event-to-first-line waits

At 60 Hz, each wait is first.start minus event tick. The last column preserves the lines overlapping that interval, in the order recorded; overlap does not imply every tick was blocked. Full timings, causes and notes are in matrix.log, including the two equal waits at the cutoff.

| Run | Event | First | Ticks | Wait ticks / seconds | Ahead |
| --- | --- | --- | --- | --- | --- |
| joined/clippers/after_draw | use.clippers.hair.vince | G5.06 | 3923 → 5403 | 1480 / 24.67 | G5.07 (underway), A5.33, G5.03, A6.27, A3.10, G5.r01, B1.13, G5.04, A6.73, A6.29, A7.01 |
| short/bottle_rocket/showdown | use.bottle_rocket.spent | G4.20 | 4222 → 5495 | 1273 / 21.22 | G4.18 (underway), A9.11, A8.05, A9.09, A9.07, A7.10, A13.01, A13.08, G4.19 |
| stream/showdown/Vince | use.extinguisher.blast.sal | G4.22 | 4488 → 5759 | 1271 / 21.18 | A7.05 (underway), G4.24, G4.23, A9.11, A8.05, A9.09, A9.07, A7.10, A13.01, A13.08 |
| joined/clippers/draw | use.clippers.hair.vince | G5.06 | 3101 → 4327 | 1226 / 20.43 | G5.07 (underway), A5.13, A5.05, G5.03, A5.26, A5.09, G5.r01, A5.22, G5.04 |
| joined/whiskey_bottle/after_draw | hands.drink.vince | H1.11 | 3922 → 5090 | 1168 / 19.47 | A5.33 (underway), H1.10, A6.27, B1.13, H1.12, A6.73, A6.29, A7.01 |
| joined/glass/after_draw | hands.drink.vince | H1.11 | 3974 → 5142 | 1168 / 19.47 | A5.33 (underway), H1.10, A6.27, B1.13, H1.12, A6.73, A6.29, A7.01 |

## Limits

This verifies kit/13 §7 staged paid-use and resumption on this pin, not all of Phase 6. Scripted targets and simulated fingers are not headset or visitor observations. Reply receipts do not require a fresh visible gesture in every case. This is not an all-items manual pickup, keys-offer sweep, full suite, judged-view capture or independent performance score. Earlier B10231 and B11090–95 records concern the four-stage grid on other trees; no prior result was carried into these totals.

Raw SHA-256: setup.log 2890a81206a68d1389407398c67a619c3b3a383c5922a3e8b97d564904a52356; matrix.log 47c9b64e745d77ac280fecf08e5cd05bb098419b16cde96e1ed7553146af1049. Setup lists exact blob IDs and SHA-256 for the test files, reply helper, config, manifest, package files and Vite config.
