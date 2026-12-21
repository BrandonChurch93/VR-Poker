# B16592 — Joined XR, sound and M178 verification

The combined check failed: **36 passed, 2 failed**. This is evidence for commit `820c05988a2248a8526374a07d5bd0b11d5f620c`, tree `6c894f20581a1d430ff4711be8cff1e93a7fba98`, not for any later change. The tracked checkout was clean before and after. No checks, production code or generated reports were changed; no retry.

## Results

- Full stock `npm run typecheck`: exit 0. All 2,817 tracked TS/TSX/CTS/MTS paths present including 2,141 tests TS, pipeline, scripts and kit dependencies. Stock tsconfig, not expanded compiler roots.
- B16553 wet 2/2, B16563 activity pieces 4/4, B16564 listener 2/2.
- M178 `tests/room.shaders.test.ts` blob `2fb2084325d3d290102f5b715d45ab35b1020eef`: 2/2. Rough compiled 142, linked 71, wall RGB 117/84/60 (31.795 s); film 216, 108, 116/83/59 (183.032 s). Both had zero shader, console shader and GL errors and six print slots, with one developed picture at share 1 drawn once. The stock build emitted an inlineDynamicImports deprecation warning.
- livesound.played 16/17: line 200 compares generated text with PLAYED.md. livesound.playedshop 10/11: line 220 compares PLAYED-SHOP-MUSIC.md with generated text. Earlier faults assertions passed. The seven changed row pairs shown by Vitest match after normalizing TS line numbers; this is not a full regenerated-file comparison. The reports are not a listening test.

The [stock output](stock.log) retains both assertion errors. For src/sound/player.ts the shown coordinates on disk → computed were cards.pickup 1636 → 1635, felt.brush 1630 → 1629, spray.stream 1380 → 1378, rocket.launch and rocket.skitter 1639 → 1638, clip.buzz 1652 → 1651, clip.cut 1642 → 1641. Expected and received are reversed between the two tests.

## Bounds and inputs

Three starts on 2026-12-21, MST. All estimates and hard caps are seconds. Logs remove terminal coloring, trailing whitespace and the absolute worktree path.

| Start | Local time | Estimate / cap | Available bytes | Growth + reserve GiB | Exit |
|---|---|---:|---:|---:|---:|
| [Sparse setup](setup.log) | 08:20:54–08:21:15 | 420 / 840 | 17,958,162,432 | 4 + 5 | 0 |
| [Typecheck](typecheck.log), including exact parts/PARTS.json preflight | 08:21:26–08:21:37 | 180 / 360 | 17,108,897,792 before npm | 1 + 5 | 0 |
| [Single stock suite](stock.log) | 08:21:39–08:25:31 | 480 / 960 | 17,108,905,984 | 2 + 5 | 1 |

Node 20.20.2, npm 10.8.2, Vitest 4.1.12. Reused the locked install with unchanged package and lock files. Detached flat out/ set via VRPOKER_REFERENCE_COPY: 15/15 plus manifest blob `2711c8ef8df9cac46f3d4573daa3ab9b33e768d0` matched. No reference checkout. Git lazy fetch disabled for both npm checks. The only browser work was the stock M178 fixture.

```
npm run typecheck
npm test -- tests/room.shaders.test.ts tests/B16553 tests/B16563 tests/B16564 tests/livesound.played.test.ts tests/livesound.playedshop.test.ts
```
