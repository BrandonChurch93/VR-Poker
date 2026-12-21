# B16484 — cut integration, incomplete / red

Clean commit 6faa25a8c5251ea6ae6d5fb64603c69b15dd48df, tree f518c4be01295bb641d10cdd2ce7546f61064043. Node 20.20.2, npm 10.8.2. No changes to production, reports or tests. Three starts on 21 Dec 2026, times MT. No repeat.

| Start | Estimate / cap | Free before, bytes | Projected above 5 GiB | Result |
|---|---|---:|---:|---|
| Sparse checkout + offline installation | 4 / 8 min | 12,901,261,312 / 11,735,814,144 | 3 / 2 GiB | 0 |
| npm run typecheck | 3 / 6 min | 11,291,271,168 | 1 GiB | 0 |
| npm test -- --project=unit plus 27 paths in log | 4 / 8 min | 11,291,271,168 | 1 GiB | 124 (outer timeout) |

Stock Git worktree excluding original references. Installation: `npm ci --offline --ignore-scripts --no-audit --no-fund --include=dev --include=optional`. Stock prepareReferences from Git object IDs under out/work, explicit VRPOKER_REFERENCE_COPY; manifest blob 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0, 15/15 checks. All 3,681 tracked paths under tsconfig input roots present. [Exact whole-project typecheck output](typecheck.log) from 07:43:26–35, tsc --noEmit, no diagnostics.

[Focused output, incomplete](vitest.log): first digest is SHA-256 of the original combined Vitest command stream before capture truncation. The capture omitted 26,324 tokens in the middle, marked inline. This is not the full log. Command began at 07:43:53 under `timeout -s KILL 480`; sandbox uutils 0.8.0 returned 124 but surviving child processes retained the output pipe. The surviving group was killed explicitly at 07:52:14, 21 seconds beyond the intended cap. No complete Vitest summary or normal child exit. No result inferred from missing output.

Visible pass lines include B16476 (9), B16277 (3), B16298 owner (10) and carry (1), B16393 (16), clippers-dual (15), B16348 teeth and fallback, B16446–48, B16452, B16463, props integration, engine integration and wiring. These are individual file results only.

shop.by-hands reports 3 failed of 166. The three autoplay rows at tests/shop.by-hands.test.ts:1850–1862 ran 36,000 ticks each: night.first seed 2 (40,700 ms), night.later seed 1987 (41,980 ms), night.first seed 7 (39,643 ms). Each exceeds the stock unit timeout of 30,000 ms; the final failure details are absent, so a timeout versus another failure cannot be established from this log.

## Separate static finding

Both generated maps are stale. PLAYED.md:71 points liquid.poured at src/shop/system.ts:1324 rather than 1326. PLAYED-SHOP-MUSIC.md:50 points clip.buzz at src/shop/system.ts:1482 and 1486 rather than 1497 and 1501, and src/sound/player.ts:1609 rather than 1617. No report generation or parity test was run.
