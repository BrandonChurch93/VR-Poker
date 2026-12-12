# B6930 — Step (1) Forecast: 3 More Standalone `rough` Reload Starts on `a5da067f6`

- Branch: `scratch/engine-firstload-mount-first` (`a5da067f6` over `0743e0b4e`, `src/main.ts` `+2 / -0`, NOT offered, NOT laid).
- Prior standalone `rough` reload starts on `a5da067f6` (B6926 (2)): Start 1 = `4.92 s` (`21.96 s` duration, `23.07 s` wall), Start 2 = `5.431 s` (`22.95 s` duration, `24.04 s` wall).
- Command (run 3 times, one start at a time):
  `timeout 38 npx vitest run tests/page.b3635-reload.test.ts -t "rough: the reload"`
- Per-start wall-time forecast: **`30 s`** (≤ `120 s` per B6930 (1)).
- Per-start outer bound (`1.25 × 30 s`): **`38 s`**.
- Expected committed-time per start: **`4.85 to 5.55 s`** (straddling `5.00 s` on SwiftShader; called neither MET nor NOT MET for `rough`; the 5 s limit stays NOT MET on software drawing and UNKNOWN on a headset).
