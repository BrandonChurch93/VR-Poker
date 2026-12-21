# BD · Typecheck and siren quiet interval

Verified detached `lead/join-b15739` at `c31d7f700b3cbfa4b333f2b67dd00f4744f7fcb5`, tree `b3aefeb287f0893810ae66bdec5430b1719d3050`. Only two paths differed from first parent BC: `src/faces/wordless.ts` (blob `c215552b70bb9e5c38f6ef43cdadd8cf5c442f3e`) and `tests/B15737/quiet.test.ts` (blob `bb3279ccee4b9cdeed73d2771e4c36364836395f`).

| Check | Dec 20 2026 MT | Elapsed incl. RC capture | Estimate / cap | RC | Result |
|---|---|---|---|---|---|
| [Stock typecheck](typecheck.log) | 23:18:16.933822157–23:18:26.594982852 | 9.661160695 s | 60 / 120 s | [0](typecheck.rc) | No diagnostics |
| [B15737 start 3 of 3](quiet.log) | 23:18:29.077145150–23:18:34.397665531 | 5.320520381 s | 10 / 20 s | [0](quiet.rc) | 5/5 passed, Vitest 2.92 s |

The [typecheck](typecheck.gate) and [unit](quiet.gate) gate records give the commands and hashes. The checkout stayed clean, dependency copies matched, the external reference copy passed verification, and free space exceeded 5 GiB before each invocation. Numeric statuses were saved separately from native outputs before review. Shared output omits terminal styling, surrounding whitespace and the checkout path.

The [earlier two starts](https://github.com/BrandonChurch93/VR-Poker/blob/b8d3b36de32d279ee91a41ee280f74c1f2b7431a/out/B15737/README.md) used this same fixture. It feeds constructed early-hand events to the talk clock using shipped timing data. It checks the policy of excluding new discretionary reactions during quiet, not a change to dialogue priority. It does not demonstrate audible playback, rendered facial performance, a complete night, shader behavior or release readiness. No further attempt remains.
