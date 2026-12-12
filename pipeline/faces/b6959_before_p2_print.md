# B6959 (2): Unread `before_p2` Nights Diagnostic Print (`easeOut 16` beside `96`)

- Branch: `scratch/faces-b6946-diag` (base: `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; forecast commit pushed first: `5b2c616c43c83cb12cdd16c760e0b8e01b793fea`)
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- File sha256s (MEASURED, printed before numbers):
  - `pipeline/faces/b6946_diag_cuttail.ts`: `f10bf832769bdebaeb6499708d7bbd24cd7a0628562be36ff80a5916e8e86aa0`
  - `pipeline/faces/b6959_forecast_and_notes.md`: `c2f2c702fff669e4ef6b8a784bf480f8781d28dab5d4f572f6408dfe7edfcf91`
  - `/tmp/b6959_before_p2_unread.json`: `0e33c18cd71b1eaa4fa9eac9496c07e60b9df465040307b1d9eb082db7217a6b`
- Status: diagnostic read only — not offered, not laid, nothing called MET. `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays **NOT READ**.

## Run Summary (MEASURED)

- Set: `before_p2_unread` (`night.first:1987` `113,921` ticks `27.25 s`, `night.later:2` `63,649` ticks `12.47 s`, `night.later:3` `93,128` ticks `19.47 s`).
- Forecast `75 s`, bound `105 s`, elapsed `59.19 s`, exit `0`.
- Inline verification error (`maxInlineErrDeg`): `0` (exact match between inline `easeOut 16` and `turnAt`).

## Findings (MEASURED)

1. **`before` `maxCutTailDeg = 5.5724` located**:
   - Night `night.later:3`, tick `75808` (`+56` ticks after cut at `actionSince = 75752`, `action = idle`, `actionUntil = 75768`, `cut = true`, `cutOf = laugh`, `laughSoundActive = false`, `lineId = B1.07`).
   - `dBefore` (`easeOut 16`): `5.5724 deg` (`pBefore = 18.0438 deg`); `dAfter` (`easeOut 96`): `5.4916 deg` (`pAfter = 17.9630 deg`).
   - Cause: Sal's own look/line turn `+56` ticks after the cut (already past `easeOut 16`, inside the `+100`-tick `inCutTail` window); `easeOut 96` slightly trims the step by `0.0808 deg`.

2. **`after` `maxCutTailDeg = 5.5555` in `before_p2_unread` located**:
   - Night `night.first:1987`, tick `107612` (`+72` ticks after cut at `actionSince = 107540`, `action = idle`, `actionUntil = 107556`, `cut = true`, `cutOf = laugh`, `laughSoundActive = false`, `lineId = null`).
   - `dBefore = 5.5555 deg`, `dAfter = 5.5555 deg` (`pBefore = 16.7877 deg`, `pAfter = 16.7877 deg`): Sal's own look turn `+72` ticks after the cut, untouched by `easeOut 96`.

3. **`nonLaughGt2` delta (`+1` in `before_p2_unread`) located**:
   - Night `night.later:3`, tick `41756` (`+52` ticks after the cut laugh at `41672..41704`): `action = idle`, `actionSince = 41756`, `actionUntil = 41772`, `cut = false`, `cutOf = null`, `laughSoundActive = false`, `lineId = null`.
   - `dBefore = 0 deg`, `dAfter = 5.5363 deg` (`pBefore = 19.5363 deg`, `pAfter = 19.5363 deg`).
   - Same root cause as the 4 deltas in Start 1: a new action begins `52` ticks into the `96`-tick cut-laugh tail and clears `wm.cut`/`wm.cutOf`, snapping the cap off in one 4-tick step.

4. **Note on `6.5787`**:
   - `before_p2` holds `5.5724` (`before`) and `5.5555` (`after`); `6.5787` resides in `after_p1` (`night.first:2, 3, 5, 7`) and `after_p3` (`night.later:5, 7, 9, 1987`), not in `before_p2`. Not started without the lead's word.
