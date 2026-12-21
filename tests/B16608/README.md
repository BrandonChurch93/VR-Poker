# B16608 — Joined ball contact, tonic, flare and M178

Full stock typecheck passed. All **46 tests in 10 files** passed on `2f16a2aa3622615c021ce373d4ef43791072f4b3`, tree `cd970ba9cf24d311285fca9367db1a19bf58b764`. This is the tested parent, not the receipt. The tracked checkout was clean before and after the run. No edits to checks, products or inputs.

## What passed

- B16590 (6): the immediate uncaught point survived a JSON round trip and live panner checks for Donnie and Sal, including a forced Sal head control. A delayed catch stayed at the seat without a second bounce; invalid coordinates and the next scripted press used the seat. This is event and fake-audio evidence, not listening.
- B16570 (2): held tonic bottles and anonymous fallback. B16571 (4): concurrent controller flare ownership, release and re-use, including tie, right-first and stale-left cases. All three directories supplied their expected test under tests/; no selected test was omitted.
- Existing controls (32): shop.ballplayed 2, shop.ballhead 4, shop.ballback 12, shop.ballback.listread 1, shop.wetglass 5, shop.items 8.
- M178 (2), stock blob `2fb2084325d3d290102f5b715d45ab35b1020eef`: rough 142 compiled / 71 linked, wall RGB 117/84/60, 30.402 s; film 216 / 108, wall 116/83/59, 181.946 s. Each reported zero shader, console shader and GL errors, six print slots and a developed print with share 1 and drawn 1. The inlineDynamicImports deprecation warning remains in the log.

No audio inventory checks, hand gate, extra build or independent night were run. No claim about report freshness or headset behavior.

## Three starts, no retries

December 21, 2026 MST. Estimates and caps in seconds; the preflight required the listed growth allowance in addition to 5 GiB. Logs remove ANSI styling, trailing whitespace and the absolute checkout path.

| Start | Time | Estimate / cap | Available bytes | Growth | Exit |
|---|---|---:|---:|---:|---:|
| [Setup and input hashes](setup.log) | 08:26:44–08:26:52 | 420 / 840 | 17,101,557,760 | 4 GiB | 0 |
| [Full typecheck](typecheck.log) | 08:26:54–08:27:04 | 180 / 360 | 16,421,732,352 | 1 GiB | 0 |
| [Stock suite](stock.log) | 08:27:06–08:31:18 | 480 / 960 | 16,421,724,160 | 2 GiB | 0 |

Node 20.20.2, npm 10.8.2, Vitest 4.1.12. Reused locked dependencies after matching package, lockfile, Vite and TypeScript config. All 2,821 tracked TS/TSX/CTS/MTS paths present, including indirect kit and pipeline sources. Detached out/ copies verified 15/15 and manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0`, via VRPOKER_REFERENCE_COPY, no reference checkout. Git lazy fetching disabled for both checks.

```
npm run typecheck
npm test -- tests/room.shaders.test.ts tests/B16590 tests/B16570 tests/B16571 tests/shop.ballplayed.test.ts tests/shop.ballhead.test.ts tests/shop.ballback.test.ts tests/shop.ballback.listread.test.ts tests/shop.wetglass.test.ts tests/shop.items.test.ts
```
