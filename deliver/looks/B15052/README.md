# B15052 · Joined gameplay on F

MEASURED Dec 20, 2026 MT. Clean F 47fb7b45d2ce6a8bf06e8ec5a4a7e8418abf6be0, tree f2bd0276bbd6673a73c63f9642dec609f4c72685. Typecheck passed. All 47 added files passed 301/301 cases in two batches, without skipped or repeated files. This does not clear earlier failures outside the selection.

## Inputs

F-inventory.log starts with G 802f114e207b3ee382032ad9355de4de2dd112cf, C 0400f69da12acf40f970f99134dcc52422129481, F and its tree. The 47 file paths from git diff --name-only --diff-filter=A G F -- tests exactly match the disjoint G-C and C-F selections. Each blob was verified against F; G-C files also matched C. The inventory includes another 38 input blobs including 28 GLBs, both heldnight.mjs and decode-ms.json, sound manifest, portraits, dependency manifests and stock gate files.

Clean detached game tree, separate proof worktree. Node 20.20.2, npm 10.8.2, Vitest 4.1.12; reused npm ci with unchanged package and lock. Sparse input; prepareReferences verified the external tree-ID copy against 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798. No originals checked out. At least 5 GiB free before each job. Logs show UTC Dec 21, test commands, results and exit codes. Vitest styling removed. No source, test, threshold, timeout or pin edits.

## Runs on F

| Job | MT | Estimate / cap (s) | Result |
| --- | --- | --- | --- |
| 67130 | 18:08:05–18:08:16 | 30 / 60 | npm run typecheck, exit 0, F-ts.log |
| 19977 | 18:08:19–18:09:06 | 150 / 300 | npm test -- --maxWorkers=2 --reporter=verbose plus seven C-F paths, 44.52 s, 32/32, F-seven.log |
| 98188 | 18:09:10–18:14:05 | 360 / 720 | Same flags plus 40 G-C paths on F, 291.56 s, 269/269, F-forty.log.gz |
| 18240 | 18:14:09–18:16:01 | 120 / 240 | npx tsx tools/lib/gate-night.ts --mode capture --seeds 1987 --out ../out/F-phase7.night.capture.json, exit 0, F-stock.log |
| 23519 | 18:16:09–18:18:00 | 120 / 240 | Separate read-only replay, exit 0. Exact inline command and observations in F-balance.log. |

F-counts.log counts passing rows per file from both logs. The sorted unique filenames matched the full G-F additions exactly. The compressed log was compared against its external original after decompression. No standalone prior negative cases were rerun, including broken-cap and seed 2 byHands.

## Seven-file join check

B15022 4, B15025 9, B15027 1, B15028 11, B15034 1, B15041 2 and B15043 4. These are the added suites on F, not separate reruns of prior experiments.

- B15041 paired dice: left held 176 ticks, closed 170; right held 167, closed 161. The original output label B15035 in F-seven.log lines 22 and 26 belongs to the B15041 file identified by Vitest.
- B15043 guide: watched, early and blocked landed at 809, 430 and 1032 with no handback event. The near control recorded Donnie at 380, flight 424, landing 456. The watched case reached a second deal. This is a scripted test, not a headset measurement.
- B15034 paid shards remained present while watched through tick 7953 and went away at 10914 after the second hand ended at 10913. B15027 had one payment and stayed held through the 60-tick retreat.

## Stock capture and separate replay

The Phase 7 scripted-night line passed. F-compare.log records the original gate3.nightLine evaluation and byte comparison with the [E stock summary](https://github.com/BrandonChurch93/VR-Poker/blob/70ccfbb05443eef190c19271418fb6c42fe95c4c/deliver/looks/B15047/E-phase7.night.capture.json). Both JSON summaries have SHA-256 d5e7d6090523e2f234af5aaa9c2cab9e6aa0435400c5caa3a71506ed0c94d470. The player left after 23 hands with 840 dollars. All 121,132 ticks had 52 distinct cards. Longest quiet 779 ticks, 1,729 happenings, 645 spoken lines and no prohibited repetition. This is equality of recorded summaries, not of every event, rendered frames or a full determinism gate.

The second process used the same list timing, seed 1987, night.first, capture, autoplay true, ceiling and one-tick steps. Each tick it independently counted 52 non-null distinct rank/suit pairs and checked nonnegative balances and pot. Seats plus pot plus cumulative purchases equaled totalDollars and the opening 800 dollars plus logged top-ups. Zero card or money faults; no spending. Donnie topped up once, Sal and Vince twice each at 200 dollars per top-up. Peak pot 360. Final Donnie 590, You 840, Vince 80, Sal 290, pot 0, total 1,800. All 23 hand-end balance rows and the night-end row matched the [C balance log](https://github.com/BrandonChurch93/VR-Poker/blob/1a8f1ae97b1fc49ba48cd25bc1ac22c121c14625/deliver/looks/B15031/balance.log). No E balance replay was used.

The runtime recorded standIns ["moves"] and hasHandsSource false. These nights exercise the named scripted player, not a person or physical hand gameplay. Accounting uses the game view rather than the positions of cash. No browser, headset, production render, deployment or full Phase 7 claim.
