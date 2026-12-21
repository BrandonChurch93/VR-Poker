# B16251 — physical price after an accepted X

Base B16243 7b08cf0143d63c1616388ca70a2c566a25a15517. The live pair at 25b389ffd161108550ef55b632c3f31292f0ac49 is unchanged. Red evidence 622cc283b414a5a8a259122e93566108f418fdfc and candidate 00da69622a8b8a12e3cbd66dfee8f223822aad5b are siblings. No shop or game decision changed.

The table records a single settled stack refused for too few during a live betting turn. It does not move at refusal. Only an accepted desktop X fold against the same receipt can send that free stack back via the existing return path. The test does not establish physical card folds, multiple offered stacks, other rounds ending at the fold, or headset use.

| Simulation input tick or result | Both home | One short before | One short after |
|---|---|---|---|
| Refusal | None | 9774 | 9774 |
| X / Buy / sole $20 debit | 10120 / 10121 / 10294 | Same | Same |
| Sal takes the price | Both 10416 | Only .1 at 10416 | .3 at 10416, .1 at 10716 |
| Serve / delivery first observed | 10693 / 10921 | Neither | 10993 / 11221 |
| Next player prompt, stake_keys | 11619 | 11612, still owed one | 11919 |
| Night end, no further input | $0, delivered | $20 refunded, no item | $0, delivered |

Both original tens paid in full after the change. The second take added 300 ticks compared with the control. One physical can and one receipt, no uncollected debt or refund, $800 conserved. No claim of a prior poker lockout or permanent loss.

## Bounded verification

1. Setup: 60 s estimate / 120 s limit, 9.726 s elapsed. Fifteen archived hashes, frozen install, lock unchanged.
2. Live pair: 150 / 300 s, 66.614 s elapsed. Control passed, crossed failed. See pair.log and preflight.md on the red evidence sibling.
3. Candidate: 360 / 720 s, 196.513 s elapsed. Serial Vitest run of tests/B16251, tests/B15549, tests/B15518, tests/game.short-offer.test.ts, tests/table.refusedhome.test.ts and tests/hands.shortcuts.test.ts with --no-file-parallelism --maxWorkers=1 --reporter=verbose. All 113 passed across seven files including 22 constructed table boundaries. npm run typecheck (tsc --noEmit) passed. The 15 archived hashes passed before both checks; 8215937024 and 8215887872 bytes free respectively. See candidate.log (working path replaced and trailing whitespace removed).
