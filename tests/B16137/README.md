# B16137 · AA hand checks · Dec 21, 2026 MT

All 17 core grips passed the stock hands check. All 31 tests in the three selected unit files passed without skips. These are machine checks on the unchanged AA join, not browser, headset or visual approval. They do not supersede the separate red B16141 serial group.

**Inputs.** Detached `lead/join-b16140` commit `38b065a970f7f1f2a908da40ab3e6cd4b804015d`, tree `36da0f28c816cb65581df3c699bbafd348f63392`. Same sparse checkout and lock-matched dependencies as the [AA preparation receipt](https://github.com/BrandonChurch93/VR-Poker/blob/4efe845c12461a4cc08981f4ab827f653cd7dc1b/tests/B16138/README.md), including all four stock hand GLBs. The tracked diff was empty before each group and after both. No new setup, installs or retries. The external reference copy remained explicitly set.

## Commands and supervision

One start per command, in order. A fresh 5 GiB free-space guard preceded each; the group kill deadline was twice the estimate. The second ran only after the first exited 0. The logs include available bytes and shell timing.

```bash
time timeout --signal=KILL 120s npm run hands
time timeout --signal=KILL 240s node_modules/.bin/vitest run --project unit tests/hands.fan-hold.test.ts tests/hands.wrap.test.ts tests/hands.grips.test.ts --maxWorkers=1
```

| Group | Estimate / cutoff (s) | Wall (s) | Free bytes before | Result |
|---|---:|---:|---:|---|
| [Hands](hands.log) | 60 / 120 | 10.317 | 14,688,849,920 | Exit 0; 17 PASS |
| [Serial units](fan.log) | 120 / 240 | 11.634 | 14,676,865,024 | Exit 0; fan-hold 17, wrap 10, grips 4 |

The serial group's own Vitest duration was 9.42 s. The fan log distinguishes the three held comparisons from printed positions that have no acceptance bar. The latter are not additional passes.

## Log identity

The complete combined output was retained locally. The published copies remove ANSI control sequences, replace the local checkout path with `<AA>` and strip trailing blanks. The hands log needed no changes. SHA-256:

| Log | Raw | Published |
|---|---|---|
| hands.log | `2f70d7b0b6d3c0b8fe08be960e963f3077dc3db1a3ef99d46683082ee81c663d` | `2f70d7b0b6d3c0b8fe08be960e963f3077dc3db1a3ef99d46683082ee81c663d` |
| fan.log | `3e23f6f38929941985f9d0fc78eb165701cab1e98cdd6c20d018115258637990` | `ee03761d3c3aa3ae1dc9e3d36851f3829d7a25979e9dfc643d4ba3984c7dee1a` |
