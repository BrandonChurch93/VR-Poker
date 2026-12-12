# B6822 (1): Forecast & 200 s bound for 6-reload one-clock trace on parent `0743e0b4e`

Headset: UNKNOWN.

## Lead's reading (recorded per B6822)
- On `0905d6706` (`scratch/engine-beforeunload-hold`), the Beforeunload Draw Hold trial removes the case of a second picture begun after the ask (`9.1 s` read). It does not bring the commit under 5 s: all six read 5.0 s or more (`5.024 to 5.608 s`), since the picture in work at the ask still drains under software drawing.
- The reload row and its 5 s limit stay; neither Way A nor Way B replaces it; nothing is offered tonight.

## Step (1) Forecast (6-reload one-clock trace on parent `0743e0b4e`, STATED)
- Setup: rebuild `dist/` for `0743e0b4e` (`~21 s`, `~0 MB` net disk delta overwriting `dist/` in place; root stays ~3,849 MB, well above 1,640 MB), then run `/tmp/b6786_trace.mjs` (6 reloads, 1 fresh browser per read, rough tier, SwiftShader) with a **200 s** bound.
- Forecast:
  - **Draws entered after `beforeunload`**: **1 to 3 of 6 reads** will enter a second draw after `beforeunload` (based on `1 of 3` in B6786).
  - **`pagehide` end**: `~150 to 310 ms` on reads with 0 post-`beforeunload` draws, and `~5,200 to 5,700 ms` on reads with a post-`beforeunload` draw.
  - **Commits**: `~4.90 to 5.65 s` on 1-frame reads, and **`~8.8 to 9.6 s`** (**1 to 3 reads near 9 s**) on reads with a post-`beforeunload` draw.
  - **Total elapsed**: `~135 to 155 s` (within `200 s` bound).
