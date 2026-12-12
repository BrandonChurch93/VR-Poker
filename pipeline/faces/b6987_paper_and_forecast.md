# B6987 (2)-(3): Six-Line Cause Note & Pre-Run Forecast (`scratch/faces-b6987-stills`)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; earlier branches `6a1ca711`, `1006bcd21`, `a39da813b`, `f76c05af`, `f7e170aad` untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: paper & forecast pushed before start — not offered, not laid, nothing called MET. No head file touched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**.

## 1. B6987 (2): Remaining Cut-Tail Steps & Short-Laugh Head Height (6 lines, no start)

1. The `31` remaining `cutTailGt2` steps and the `5.5555 deg` peak (`night.first:5 t = 57204`, `night.first:1987 t = 107612`, `night.later:1987 t = 93488`, `+72` to `+76` ticks after cut) come from `src/faces/live.ts` look-target turns after the laugh-cap ease-out has released past the look's downward pitch (identical on base and `ca8375b75`).
2. In `src/faces/live.ts:407-425`, downward head pitch is positive (`+deg` = lower head, `-2.0 deg` = lifted/higher head).
3. On base (`0743e0b4e`, `src/faces/face.ts:65` with `easeOut = 16`), any laugh of `>= 32` ticks already reaches `ease = 1.0` (`-2.0 deg`); only `28`-tick laughs peak slightly below `1.0` (`smooth01(14/16) = 0.957`).
4. On `ca8375b75` (`src/faces/face.ts:65-70`), `ease = smooth01((tick - winSince) / 16)` holds `1.0` (`-2.0 deg`) from `since + 16` to `until`, so its downward pitch cap is always `<=` base (higher or matching head, never lower by code).
5. On drawn stills, short-laugh head height is **NOT READ** until Start 1 below.
6. No head file is touched here.

## 2. B6987 (3): Pre-Run Forecast (ONE Start, Pushed First, STATED)

- Script: `pipeline/faces/render_b6987_sal_rough.mjs` (draws **as the page draws them** via Playwright loading `index.html?tier=rough&capture=1`, `v.makeTake`, `v.frame`, from player's seat `[0, 1.15, 0.95]` aimed at `sal_head_mount`, `FOV = 16 deg`, `320x240` per cell).
- Night: `night.first`, `seed = 2`, cut laugh `since = 9252`, `until = 9292` (`dur = 40`, `cut = true`):
  - Cut laugh 5 steps: `t = 9284, 9288, 9292, 9296, 9300` (`f = 4642, 4644, 4646, 4648, 4650`).
  - Short laugh at its lowest head: scanned across `t = 9252..9288` (`f = 4626..4644`) on base, rendered on both `base` (`0743e0b4e`) and `ca8375b75`.
- Outputs: lead strip `pipeline/faces/b6987_sal_strip.png` (base top, `ca8375b75` bottom, head pitch under each cell) and blind sheet `pipeline/faces/b6987_blind_sheet.png` (4 randomized rows by lot with one same-picture band; key held ONLY in `/tmp/b6987_sheet_key.md` outside the repo and sent to the lead alone).
- Forecast: `55 s`, bound: `100 s`, disk gate: `/` free `>= 1,640 MB`, stop at `1,600 MB`.
