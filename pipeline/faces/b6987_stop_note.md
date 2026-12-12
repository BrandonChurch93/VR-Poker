# B6987 (3): Stop Note After One Start (`autoplay: false` Miss in `render_b6987_sal_rough.mjs`)

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; forecast pushed first at `389e2f68a7a47c132e5b2d7c4fb8fbc60389477b`).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- File sha256s (MEASURED, printed before numbers):
  - `pipeline/faces/b6987_paper_and_forecast.md`: `d1fddd0278863c077d9a2a48f8856d6e14f89a4273b9119f0cbc31ab33ab9cd9`
  - `pipeline/faces/render_b6987_sal_rough.mjs`: `9904cbef653e734c3ef413edc056500e66ca7e937c03f98f85b7d4f9e433b912`
- Status: stopped after the ONE granted start (B6987 (3)) — no strip and no blind sheet posted from non-laugh frames; not offered, not laid, nothing called MET; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; no head file touched.

## What Happened on Start 1 (MEASURED)

- Drawn **as the page draws them** (Playwright `index.html?tier=rough&capture=1`, `v.makeTake`, `v.frame`, live `sal_head_mount`, NOT the cells tool's still seat).
- Elapsed `59.2 s` against forecast `55 s` (bound `100 s`, timing forecast missed by `+4.2 s`), `0` page errors.
- Miss cause by file and line: `pipeline/faces/render_b6987_sal_rough.mjs:69` called `v.makeTake({ preset: "night.first", seed: 2, ticks: 9320, captions: false })` without `autoplay: true`. `src/capture/presets.ts:70` sets `night.first` to `autoplay: false`, so the take waited for player input and never reached Sal's laugh (`t = 9252..9292`). All 6 frames (`t = 9252, 9284, 9288, 9292, 9296, 9300`) rendered Sal looking down at `30.0 deg`, bit-identical between `0743e0b4e` and `ca8375b75`.
- One-line fix ready for a granted retry (not started without the lead's word): add `autoplay: true` to `v.makeTake(...)` at `pipeline/faces/render_b6987_sal_rough.mjs:69` (and verify `world.men.Sal.action === "laugh"` at `t = 9284` inside `page.evaluate`), forecast `62 s`, bound `105 s`.
