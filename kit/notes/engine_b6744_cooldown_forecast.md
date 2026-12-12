# B6744 (2)-(4): Words and forecast for 1-rAF `fenceGate` cooldown trial (pushed before build or run)

Headset: UNKNOWN
Base commit: `e705dfa18` (`scratch/engine-lobby-warm` stays untouched at `e705dfa18`; on this renderer the wait is moved before the offer, about 5.3 to 5.6 s of it, not removed).
Trial branch: `scratch/engine-livefence-cooldown` (cut from `e705dfa18`, 1 commit touching `src/capture/api.ts` alone, not offered, not laid).

## 1. The edit's words (`src/capture/api.ts` alone)

- File touched: `src/capture/api.ts` only (owner: engine `src/capture/`); 0 non-engine files touched.
- Inside `createStage`'s `if (o.mode !== "capture")` live loop (`src/capture/api.ts:549–677` on `e705dfa18`), add `let holdOneLiveRaf = false;`.
- When `!frozenIdle && !stepped && !o.continuousIdle && !o.syncLiveFrames && holdOneLiveRaf`, clear `holdOneLiveRaf = false` and return early once before checking `liveFence` or drawing.
- After a live non-idle draw, when `fenceGate.record(frameMs)` returns `true` (mean drawn frame time > `50 ms`), set `holdOneLiveRaf = true` alongside arming `liveFence`.
- Clear `holdOneLiveRaf = false` on context loss (`contextHold.lost()`), `compiling`, headset session (`headset` / `session`), `api.step()`, and `api.stand()`.
- Cannot arm in `o.mode === "capture"`, `api.still()`, `api.frame()`, `api.step()`, or headset sessions.

## 2. Forecast for the changed commit (`scratch/engine-livefence-cooldown`)

- **Rough reload row's seconds** (`tests/page.b3635-reload.test.ts`, `-t "rough: the reload of a seated page is committed within 5 s"`, `BAR_S = 5`): **`~0.1 to 3.9 s`** (bounded above by 1 software swap `~3.4–3.85 s`, under the `5 s` bar).
- **Reds of 10 on the changed commit**: **`0 of 10`** (at most `0 to 1 of 10` if a single software swap spikes over `5 s`).
- **`T3` to `T4` gap** (not run in B6744; forecast on software drawing): drops from `7,060–7,362 ms` (2 queued swaps) to **`~3,400–3,850 ms`** (1 queued swap).
- **Cost to a renderer that draws at `50 to 100 ms` a frame**: **the lead's reading is RIGHT** — skipping 1 rAF on every drawn frame while `fenceGate.active()` is true adds **one more rAF** (`~16.7 ms` at 60 Hz, or `~11.1–13.9 ms` at 72–90 Hz) to every drawn frame while mean frame time stays above `offBelowMs = 33 ms` (turning `50 ms` / 20 fps into `~67 ms` / 15 fps, or `100 ms` / 10 fps into `~117 ms` / 8.5 fps — a `~14–25%` cadence cost at `50–100 ms/frame`; zero cost on any renderer drawing `< 33 ms/frame` where `fenceGate.active()` is `false`).

## 3. Standing forecasts for `e705dfa18` and `0743e0b4` (`N = 10` rough reload reads each)

- **`e705dfa18`**: `2 to 5 reds of 10` (both `~3.6 s` 1-swap and `~6.9 s` 2-swap reads).
- **`0743e0b4`**: `1 to 2 reds of 10` (range `0 to 3`, set side by side with the third reader's stated `6/62` whole-file rate, not added).

## 4. Forecasts for (4) on the changed commit (after its ten)

- `tests/page.b5071-heldframe.test.ts`: **GREEN (`3/3` passed)** (`o.mode === "capture"` skips the `loop`/`holdOneLiveRaf` block entirely).
- Rough still at rest (`night.first`, view `eyes`, frame 0, `640x360`, tier `rough`) pixel diff against `e705dfa18` (`/tmp/still_scratch.png`): **`diff_px = 0` of `230,400`** (`max_abs_diff = 0`).
