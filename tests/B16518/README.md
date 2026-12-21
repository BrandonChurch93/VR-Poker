# B16518 — ordered settled dice

Base: lead/join-b16501 commit `3b019415c5284aa799a15e670c8e1b92620ef874`, tree `5934408c1ea6272daf5deae3c6563a14d4bcdbdc`. Stock project typecheck passed. A single focused run passed 21/21 in 5 files (15 existing tests, five new ordinary tests and one opt-in measurement). This is not a whole-night, release-gate, headset or stock allocation-budget result.

## Change and equivalence

The clearance change in fd414a93ca302cc8f99b1834779f2453b385c598 made the hands build the full aim list before either hand's idle check. The real port now visits the same list in order and constructs only the required settled die shapes. The two house dice are present at setup; this is not a no-dice shortcut.

Only the free branch of grabbableBy can return a die on the table: synthetic fans and player cards have other kinds, and the airborne exception cannot apply. The specialization retains unavailable, isFree, the original existential ID lookup (even for duplicate IDs), seenShapeOf and the aim reservation marker. A die is not a dealer pile or owed stack today. Both house and purchased dice preserve pose references, order, identity, dimensions, flat flag, location and owner. No cross-tick results are kept. Shape ordering matters to solidsSum. The contact geometry, skip rules and general aim lookup did not change.

Without a settlement predicate the hands still use no dice. A copied port or a replaced all/settledOnTable declines the real shortcut; the old expression remains the fallback. The [differential tests](settled.test.ts) use that same general expression as the baseline, including two equal IDs with different rest states, reversed order, paid and house dice, exclusions, custom reserved shapes, changing poses, and a per-step comparison of both hands.

## Fixed-table measurements

One setTable world (seed 16518), not an engine replay. The [raw Vitest stream](vitest.log) records 137 objects, 137 full aim shapes filtered to two versus just two returned by the specialization. A separate proxy count recorded 135 non-die position reads before and zero after. The fast query still performs an ID lookup per eligible die. It does not promise a linear bound for arbitrarily many dice.

| Measurement | Original expression | Specialized query |
|---|---:|---:|
| Unprofiled batch 1, 4,096 queries | 1,435.61 ms | 17.25 ms |
| Unprofiled batch 2, 4,096 queries | 1,356.85 ms | 19.85 ms |
| V8 sampled allocation estimate per query | 104,268 B | 1,312 B |
| V8 allocation samples, 4,096 queries | 389,995 | 5,029 |

Both paths ran in the same Vitest process, with 512 warmups apiece, timed in old/new/new/old order. Separate sampling sessions used a 1,024-byte sampling interval and included objects collected by both collectors. These estimates cover all sampled allocations during the batch, not just the innermost table-port frame. Neither timing nor allocation is a pass threshold. Other test workers were active; timings are not CPU attribution or a forecast for autoplay. No exhausted seeds, complete hands or nights were replayed.

## Reproduction and receipts

Node 20.20.2, npm 10.8.2. Sparse worktree without original references. The stock helper populated an independent out/work copy from Git tree 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0 and 15/15 digests checked. VRPOKER_REFERENCE_COPY pointed to this verified copy. All 3,685 tracked paths under the tsconfig roots were present. No stock tests, scripts, configuration or assets changed.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund --include=dev --include=optional
npm run typecheck
B16518_PROFILE=1 npm test -- --project=unit tests/B16518/settled.test.ts tests/hands.grips.test.ts tests/hands.clearance-and-parity.test.ts tests/hands.twohand.test.ts tests/B15068/impact-guards.test.ts
```

Three starts on 21 December 2026 MT. Allowances below are additional to a 5 GiB floor. Test output went directly to paired stdout/stderr log files with process-group watchdogs. No retries.

| Start | MT interval | Estimate / cap | Bytes free before | Allowance | Exit |
|---|---|---|---:|---:|---:|
| Checkout and offline install | 07:56:08–07:56:23 | 4 / 8 min | 9,679,581,184 / 8,435,986,432 | 3 / 2 GiB | 0 |
| [Typecheck](typecheck.log) | 07:56:57–07:57:07 | 3 / 6 min | 8,069,545,984 | 1 GiB | 0 |
| [Focused Vitest](vitest.log) | 07:57:10–07:57:22 | 4 / 8 min | 8,069,603,328 | 1 GiB | 0 |

Log copies compared byte-identical before commit. SHA-256 for typecheck: `898ed995a22fbf0d3179f4c1c73c769925cf6b4e6c10a32da5ee7cbcd567e6e1`; Vitest: `e6023441af5d1d890f8cdac1ace86a11a081e5262d9fe7ef027f519d4c77992d`.
