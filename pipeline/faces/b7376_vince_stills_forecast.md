# B7385 (5) Pre-Start Forecast — Vince Laugh 16 Stills & Sheet at `320x240` on `0743e0b4`

- Base: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5` (`src/` and tests of record untouched).
- Own branch `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Scratch script: `tools/b7376_vince_laugh_stills.mjs` (not offered, not laid; `320x240`, `13.3 deg` FOV).
- Processes inside ONE start (sequential, one at a time): `1` Node driver spawning `1` frozen Vite build, `2` sequential headless Chromium instances (`film`, then `rough`), and `1` Python PIL contact-sheet stitch (`4` sequential child steps).
- Proxy scope (B7381 (3) / B7385 (6)): the `morphTargetInfluences` Proxy intercepts only string numeric indices present in `activeOverrides` and passes every other get/set (including Symbols) straight through via `Reflect`, so it cannot change anything the page draws beyond the overridden morph weights; setting `A` seat is also drawn before installing the Proxy on both tiers and checked byte-for-byte against `A` seat with the Proxy at `{}`.

## Forecast Against A (`BASE`: `j=0.36, ld=0.20, uu=0.14, eyeSquintR=0.57`, seat opening `~15 px` film / `~13 px` rough at `320x240` `13.3 deg` FOV) (`STATED`)
- **B (`j=0.32, ld=0.60, uu=0.28`) vs A**: chin sits `~1 px` higher at seat; mouth opening widens by `+3–4 px` (`~19 px` film / `~17 px` rough) and lip gap widens `+4 px`, exposing markedly more lower teeth (and lower-gum rim) plus slightly more upper teeth, risking a bared-teeth read.
- **C (`j=0.32, ld=0.40, uu=0.28`) vs A**: chin sits `~1 px` higher at seat; mouth opening widens by `+2 px` (`~17 px` film / `~15 px` rough) and lip gap widens `+2 px`, exposing moderately more lower and upper teeth with less lower-lip retraction than B.
- **D (`BASE` + `eyeSquintR=0.50`) vs A**: mouth, teeth, chin, and left eye are unchanged (`0 px`); right-eye vertical opening rises `+1` step (`ratio 0.370 -> 0.407`, `+0.5–1 px` at seat / `+1 px` close on both tiers).

## Time Forecast & Bound (Reckoned from B7376/B7381 Stops)
- Build + first browser load (`film`) took `~43 s`; `10` draws at `640x480` exceeded `107 s` (`> 10.7 s`/draw). At `320x240` (`4x` fewer pixels) with `9` draws per tier (`18` total): `~15 s` build + `~28 s` film load + `~27–45 s` film draws + `~22 s` rough load + `~18–36 s` rough draws + `~2 s` sheet stitch = `~112–148 s`.
- Forecast: **`95` to `180 s`** wall.
- Bound (25% over top of `180 s`, under `300 s`): **`225 s`**.
