# B16620 — Joined overflow verification

Full stock typecheck passed. **45 tests in six files passed** on `2f3864037eca483ccbaecf440da319ceb3490513`, tree `964972d9eac781f46bb180c38f65901cf5b56177`. The tracked checkout was clean before and after. This evidence is for that parent, not the receipt or a later join.

- B16613 5/5, shop.things3d 12/12, shop.onecopy 4/4, shop.rocketseam 17/17, shop.kept 5/5. All 43 unit cases passed. B16613 measures list membership and rocket placement, not rendered overflow pixels or visibility of a later caught-ball overlay.
- Stock M178 2/2, blob `2fb2084325d3d290102f5b715d45ab35b1020eef`. Rough 142 compiled / 71 linked, wall 117/84/60 (30.768 s). Film 216 / 108, wall 116/83/59 (181.393 s). Zero shader, console shader and GL errors, six print slots, developed share and drawn 1 each. The inlineDynamicImports warning is retained.

## Three starts, no retries

December 21, 2026 MST. Each guard reserved 5 GiB above growth. The logs omit ANSI styling, trailing whitespace and the absolute checkout path.

| Start | Time | Seconds / cap | Available bytes | Growth | Exit |
|---|---|---:|---:|---:|---:|
| [Setup and hashes](setup.log) | 08:32:57–08:33:04 | 420 / 840 | 16,414,384,128 | 4 GiB | 0 |
| [Typecheck](typecheck.log) | 08:33:06–08:33:16 | 180 / 360 | 15,734,501,376 | 1 GiB | 0 |
| [Stock](stock.log) | 08:33:19–08:37:22 | 480 / 960 | 15,734,493,184 | 2 GiB | 0 |

Node 20.20.2, npm 10.8.2, Vitest 4.1.12. Reused locked dependencies after matching package, lock, Vite and TypeScript config. All 2,826 TS/TSX/CTS/MTS paths present. Verified detached out/ copies 15/15 and manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0` with VRPOKER_REFERENCE_COPY; no reference checkout. Git lazy fetching disabled for checks.

```
npm run typecheck
npm test -- tests/B16613 tests/shop.things3d.test.ts tests/shop.onecopy.test.ts tests/shop.rocketseam.test.ts tests/shop.kept.test.ts tests/room.shaders.test.ts
```
