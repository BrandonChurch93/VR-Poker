# B16663 — paid shop uses at the keys offer

**FAIL, exit 1: 47 passed, one setup failure.** One run on e55813b0bd0dc8cfcc6dc042a731a515947b0840 (tree 77a93e77bfd7a6a5407b559e05746ea44e855fc7) plus the new isolated [test](keys-offer.test.ts). Stock npm/Vitest, no existing game, test, verification, audio or config edits. [Full unfiltered log](run16663.log) · [row audit](audit.log) · [setup and hashes](prep16663.log).

## First failure, no retry

Boombox, test line 139: expected the physical piece not to be away. At tick 200 the driver queued boombox, camera, extinguisher, bottle rocket and clippers one per tick. At the player's ante after service, a lighter used the final $10. All six charges matched ($50, $40, $40, $30, $30, $10). The boombox was served at 1125. At the offer input tick 4833, UID bought.1, item and owner You matched, but its physical location was **away**. No refused press; no play or stop input sent, no wager, no verdict on playback or subsequent hand progress for this cell.

This proves a setup precondition failed, not why. The initial order is oldest: src/shop/cap.ts:1–23 and src/shop/takeoff.ts:1–29 permit removal to make space. The record does not identify a removal event or prove a defect. Do not waive the presence assertion.

## Successful routes

- All 15 aimed products × Sal, Vince and Donnie passed (45); flare strike and rocket launch passed without inventing a target. The audit checked 48 distinct expected pairs, their orders and prices, action tick and target, and the path for every completed hand. No other failure.
- One new live engine per case, seed 1, byHands, autoplay off, stock 60 Hz fixed steps in Node as fast as computed, no render or modified clock. Per-case guard 24,000 ticks, default 30 s Vitest timeout. As in tests/shop-last-chance/offer.test.ts and tests/shop-reaction-matrix/others.test.ts, actual shop presses and desktop pokerKeys y/d/s, no injected balance, staged game, forced moves, or controller contact claim. One canonical product action, not every variant. A scripted use identifies the product, not a specific prop in a moving hand.
- Each successful route verified ownership and availability before use, unaltered balances during the offer, exact target and matching dispatch/game ticks, deck identity every step, original ring in the pot, 15 stacks, correct payout, physical balances and protected-piece recovery. All 47 ended with keys_lost, ring belonging to Sal, then hand_ended. Stopped there. No second deal, night continuation, or full-night run.
- Existing sound list read on disk: 772 items, 635 of 657 lines timed by file, 597 word-time rows retained. The 47 completed cases covered 476,828 ticks, 14,937 world sound rows and 14,826 play commands. All 47 had at least one play command on the primary use tick, 59 total. Including the setup failure: 15,073 rows, 14,962 play commands. These are event counts, not causal attribution, audio playback, mixing or listening evidence.

## Bounds

1. Fresh sparse setup 120/240 s, +1 GiB. Locked copied dependencies, approved originals never checked out. Detached out/work/approved-4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 via VRPOKER_REFERENCE_COPY; 15/15 hashes verified at setup and audit.
2. `npm test -- tests/B16663/keys-offer.test.ts` once, offline npm, 600/1200 s, +1 GiB. Vitest duration 277.69 s. Test SHA-256 0eec1bacc6475a4b7b5be71aae67b893ccf3acd1fa888b4713da221903f3a69c unchanged, checkpoint 117db0d271d20257bc46a364cfba37356d973fab.
3. Data-only audit 30/60 s, +0.25 GiB. Each start had at least 5 GiB free above projection; no overruns. Audit success confirms the mixed outcome, not a pass for the suite.
