# B16147 · Paid Call edges

Dec 21, 2026. Test-only change 7bd228cc7875eb7d3a43b06e31ee5961321d7b54, directly on 38b065a970f7f1f2a908da40ab3e6cd4b804015d. The fixture blob before and after verification was 16a0a05b8f14fb505a3f78b318d7cc28a78bc93a. No production, script, lock or configuration changes.

The two payment-overlap scenarios use the opening of betting before the draw in hand two. They require Donnie to be next with zero owed, the option to bet, 15 stacks for the player and four in the pot. A third scenario retains the original 8572 purchase, after the player's Call. All use fresh live nights, seed 3, the same key choices and 30 seconds of observation after ordering.

| Case | Buy | Debit | Pickup | Call input → clock after payment | Draw input → clock after knock |
|---|---:|---:|---:|---|---|
| Immediate | 8204 | 8348 | 8472 | 8357 → 8358 | Not requested |
| Carrying | 8204 | 8348 | 8472 | 8473 → 8474 | Not requested |
| Original purchase | 8572 | 8596 | 8720 | 8357 → 8358 | 9645 → 9646 |

One push and one delivery in each run; no balance or pot mismatch outside the original single-step shop allowance. The event-based cases recover the baseline intervals of 144 ticks to debit and 124 more to pickup. These times are observations, not replacement inputs.

Final sequential verification, estimate 120 s, cap 240 s, no retries. The verified 15-image copy was outside the protected folder.

- npm run typecheck: exit 1, 9.763 s (30 s estimate, 60 s cap), 13,142,945,792 bytes free before launch. The sparse checkout omitted pipeline/faces/lips_gap.ts and pipeline/look/bench/hands_tools/{card_fit,hold_fit}.ts, which other tests import. The files are in the committed tree. No passing typecheck is claimed.
- npm test -- tests/table.paid-call.test.ts: exit 0, 35.818 s wall (90 s estimate, 180 s cap), 13,142,949,888 bytes free. One file, three passed, none skipped. Vitest reported 33.41 s.

The combined command returned 1 because of the typecheck. No full suite was run here.
