# B15445 — clip regions and retained shell

December 20, 2026 MT. Verified lead/join-b15448 at
0d151e14f4068a1ed7418c2f42554db691d41bd9, tree
92f603f51e3eef69aa4ccbba73d50b4443f6b49f. Compared against AD
819c604dc8f6cde9c6f0efa645888a668dcb7a0e. Before each invocation:
clean tracked checkout, 11/11 delta blobs verified with hash-object,
external VRPOKER_REFERENCE_COPY (absolute ../out/verified) matched
16/16 Git objects in 4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798 and
15/15 SHA256 manifest entries. No product or fixture edits.

1. Job 16492, 21:04:56–21:05:05, 13126361088 B free. Estimate 35 s,
   limit 70 s. Vitest 4.1.12, 6.19 s, exit 0. Five passed in two files.
   B15438 three cases, start 3/3 per lead. B15441 two cases, first
   start per tests/B15441/receipt.md. One invocation, no rerun.
2. Job 61554, 21:05:08–21:05:17, 13478658048 B free. Estimate 45 s,
   limit 90 s. One separate TypeScript check including tests, exit 0,
   no diagnostics. No shader or browser run.

    timeout -s KILL 70s node_modules/.bin/vitest run tests/B15438/patches.test.ts tests/B15441/strips.test.ts --maxWorkers=1 --no-file-parallelism --no-color --reporter=verbose --no-cache
    timeout -s KILL 90s node_modules/.bin/tsc --noEmit

On both tiers, masks advanced 1→3→7 and 4→6→7 on opposite turns.
Zero mismatches outside the fade (733 rough, 11630 film). Retained
shell accumulation and reset passed on each tier.

SHA256:

    c87a3e93a9f2a3b60ca124c228c9014d08f0a83b44b3dc1504b0b49e2f0208d9  tests/B15438/patches.test.ts
    1ed17f9468c4bc8433ef73cb7338ad9d5206e1b029c778c88df249bdfc9621e5  tests/B15441/strips.test.ts
    047ea365159cac2be2e8c63d298b6d359215ff9d4b23f1c1c0a1e337b16cd14f  pair.log
    00448aa1a1bf9c48548b19c08f3dea995ffdcf8d4810a18e58b83d64b79c15ae  typecheck.log
