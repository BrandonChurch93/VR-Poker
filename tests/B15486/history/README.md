# B15478 · prior dialog diagnostics

Unchanged copies from [the earlier diagnostic record](https://github.com/BrandonChurch93/VR-Poker/tree/45366d0a9de6c580abc74bcaa011b4e49147e253/tests/B15478). These were isolated page checks using Playwright Core 1.65.1, not the stock player run. No historical case was replayed.

- First start: `before.jsonl`, blob `d0ab928ce9713457d6b1db04ac01447fd13870d1`, recorded both inside-margin failures.
- Second start: `after.jsonl`, blob `e51a0e39036b9ff7b67f6148a27b2d41710cd8d3`, recorded no failures after the fix.

The unchanged fixture's third start is recorded separately in `../dialog.log`. The SHA256SUMS file one level up covers the new execution record only.
