# B14765 · Original seed 9 walks

Test checkout clean before and after, detached at `b6690b03daf5dd725210b168870a3bc27e5b5b9b`, tree `79bff5dd35bc919de52df65373e73cc6821c962e`. The evidence branch descends only from the previous evidence commit, not the tested bundle.

- B14764.bundle: 33733 bytes, SHA-256 `ac00f0e8d39d6bc76bac14a666e881306c11daae98695c58c86a8663035ec56f`; verified locally after fetching prerequisite `ee3ba0e0ab73ce2def8b40f6f450803cae3f4eb9`.
- Tests tree: `2a5b3e7530af07584d53d5c62d76e2e8339fe53a`
- Source tree: `1539415a2a1641f0c15b208c108e4d097e9e2d48`
- Reference tree: `4af43bbcbcbb2f3bc5a0f0ab2cc963c7e1c8e798`, verified out/ copy.

Node v20.20.2, Vitest 4.1.12. Two concurrent commands: `npm test -- tests/join.oneglass.film.9.test.ts` and `npm test -- tests/join.oneglass.rough.9.test.ts`. Both wrappers, shared helper, package.json, package-lock.json and vite.config.ts unchanged from B14739. Logs are unedited combined stdout and stderr.

| Tier | Seed | Verdict | Exit | Vitest duration | Test time | Ticks |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| film | 9 | FAIL: timeout | 1 | 691.78 s | 686.96 s | 144248 |
| rough | 9 | FAIL: timeout | 1 | 650.25 s | 645.43 s | 144248 |

0 passed, 2 failed, 0 outstanding in the requested pair. Seeds 2 and 5 were not requested or run on this tree. Both synchronous walks printed full results before Vitest reported `Error: Test timed out in 600000ms.` at tests/join.oneglass.walk.ts:390:7. No gameplay assertion error was reported. All MEASURED lines match the corresponding B14739 seed 9 logs byte for byte; this does not override either failure.

## SHA-256 of tests, helper and logs

```
ffac071c2765a41a709aa7ab80efca93b0ed41d46955076dbb1e836855833636  tests/join.oneglass.film.9.test.ts
cff75ea0505c4e4180a3f2938e7dd94c38b27ace7eccb52b19e9f7e2db8fe755  tests/join.oneglass.rough.9.test.ts
e7d7d189e9f7d4ab9e9e0dbae87b71ef25367aa6a5ff74cf241bd4f5df31044b  tests/join.oneglass.walk.ts
b995d2fc1739730c64f2412bab742c1fe6c923b0bf798030f2ee0017eb9fa15c  film.9.log
0ec3ad1b43bbad025ce1b42b616c3b488f864c98d701c68c26f157a372d922c1  rough.9.log
```
