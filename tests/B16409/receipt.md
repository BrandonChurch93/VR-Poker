# B16409 — conditional gesture predecode in spare cache capacity

Branch agent/b16409-predecode. Candidate 5aff319da33cb9539da765f582a5b81b32ce6820 (tree 2d2c2316b1f07d3462e6baa1ac24448382303cea), direct child of lead/join-b16405 at 5c327cdfdd59428c6cf23eae729c89abb648b800 (tree 6a4a74b3f5d3b3480d1176da8f12eb598be09c21). Candidate diff +212/−30 in src/sound/{gesture-approval,loader,wordless}.ts and tests/B16409/slack.test.ts. The original failing fixture and tested fixture have identical blob 52b33e826971ea4c081e0dfd911f8680175f9e6d.

## Execution record

21 December 2026, UTC. Each batch had an estimate and a kill limit twice that estimate; timeout sent TERM two seconds before the limit and allowed two seconds for termination. Preflight `date -u; df -B1 .` with a minimum of 5,368,709,120 available bytes immediately before setup and each validation command. Three starts, no timeout, no install or additional tests.

1. Setup, 4/8 minutes, 13:12:57–13:13:00, 17,213,030,400 bytes free, exit 0. Verified sparse exclusion of references, fetched the exact base, checked tree, then switched to a new branch at that commit. Checked 15/15 copied blobs with `sha256sum -c MANIFEST.sha256` in out/b16409; the manifest blob is 2711c8ef8df9cac46f3d4573daa3ab9b33e768d0. No approved originals opened. Used existing executable CLIs. Raw b16409-setup.log blob 3df2f837b6ef2a090d4fc74460a75638c1ccf7c2.
2. Red, 6/12 minutes, pinned base with only the untracked fixture, 13:13:41–47, 17,134,624,768 bytes free. `node_modules/.bin/vitest run tests/B16409/slack.test.ts --reporter=verbose` exit 1, batch 1: 5 failed, 8 passed. Raw b16409-red.log blob d7681763cd53d3726c6922e8da22b072fc658a71.
3. Candidate, 8/16 minutes, clean tracked tree checked before and after. `node_modules/.bin/tsc --noEmit` 13:15:11–20, 17,134,465,024 bytes free, exit 0. `node_modules/.bin/vitest run tests/B16409/slack.test.ts --reporter=verbose` 13:15:20–26, 17,134,505,984 bytes free, 13/13 passed, exit 0, batch 0. Raw b16409-candidate.log blob 2fc004a02f789541c00e5bcd25afb367d16dab93.

Unchanged audio/FORMAT.json blob 32db6a0b515180eb46200ead3eaf40f857f2bd29, package-lock.json 311fe9aedbe1735f976057892739a223459a5644, public/audio/manifest.json c6816c8153126ecab13ea1157950b1a9bbeb37aa. The three logs are verbatim combined stdout/stderr, including terminal codes.

## Observations and limits

The actual loader uses a test-only 192,000-byte pool, byte tags and decoder metadata, not recordings or a native decoder. In both runs it fetched the same six URLs in the same order. A1.01 occupied 172,800 bytes. Demand for A2.01 released enough capacity to leave 115,200 bytes occupied. Before the change, F1.43 stayed fetched through eight live opportunities; the four other failures concerned a speculative attempt that never happened. After the change, one decode of the already fetched bytes brought retention to exactly 192,000 bytes. Demand for B1.01 then shed the borrowed entry first, retaining both ordinary lines at 172,800 bytes.

Controls reject empty registration, changed stem, unchecked timing, duplicates, wrong speaker or role, F1.17 and F1.44. A larger actual channel count or decoder rejection did not retain the entry or retry it. Ordinary demand completed while an optional decode was pending; its completion could not reclaim unavailable space or publish after loader shutdown.

## Pressure invariant

Line numbers refer only to the tested loader.ts at 5aff319; re-anchor after any join. The sole increment is at 549–550. Speculative admission at 537–545 requires positive safe actual bytes (frames × channels × 4) fitting the pool with expected bytes; marking borrowed and recording the size are synchronous. Ordinary admission, including a promoted request, invokes yieldSpace on actual bytes at 546 when borrowers exist. Background work also yields for its estimate at 1134.

At 474–484 a borrower loses its marker before either becoming an ordinary wanted line or leaving the cache. The loop cannot break while the admission would exceed the cap. If the pool remains over budget, no borrowed marker remains. trim removes entries only while over cap (499–504), whether invoked immediately (551) or by lapse (522); neither can therefore strand a borrowed key without a decodedLines size under this contract. The assertion at 479 relies on this invariant, not a runtime fallback.

Only a live post-sync opportunity with an idle loader and available capacity may start this work. Each accepted cut gets at most one speculative attempt per loader; no request, priority promotion, retry timer or late playback is added. The shared private production register is empty. This does not promise readiness when busy or full, constrain temporary native decoder allocations or existing ordinary wanted-line exceptions, verify shipped bytes, or measure browser timing. No audio, page, stock inventory, player or scheduling changes were tested or made.
