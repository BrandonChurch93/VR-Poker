# B6959: Tool-Miss Note, Pre-Run Forecast (`before_p2` Unread Nights), and Donnie Lid Summary

- Branch: `scratch/faces-b6946-diag` (off `0743e0b4e5e8990add0835022de9bcdd1b7c9ec5`; no `src/` lines changed; `scratch/faces-b6946-eyewide-up` `f76c05af` closed negative and untouched; held branches `scratch/faces-b6720-pitchlid-trial-a` `a39da813b` and `scratch/faces-b6915-laugh-cap-96` `1006bcd21` untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: diagnostic read and paper only — not offered, not laid, nothing called MET. `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays **NOT READ** and is not started again on `film`.

## 1. Miss of the Tool: `pipeline/faces/b6946_donnie_cells.ts` (B6959 (1), MEASURED)

Every number read by `pipeline/faces/b6946_donnie_cells.ts` using the still seat `DONNIE_SEAT = [0.86, 1.29, 0.03]` and `HEAD_NUMBERS_STATED` is the tool's own reading and **not** the live build's reading (in the live build `src/scenes/donnie/built/man.ts:326-340` passes `donnie_head_mount`'s posed world `seat` and `.glb` `head.numbers`, yielding `eyeLookUp = 0` at both `f=1216` and `t=46284`).

Lines of papers since B6946 (1) that rest on `pipeline/faces/b6946_donnie_cells.ts`:
- `pipeline/faces/b6946_forecasts.md` (`f923c1ed4`), lines `13-16`: forecast and scope of the Step A read.
- `pipeline/faces/b6946_eyewide_print.md` (`f76c05af`), lines `32-37`: Section 3 Step A re-run values (`rest_t0`, `f1216_t2432`, `t46284_f23142`, including `eyeLookUp = 0.4170` and `eyeWide = 0.0935`).
- 4:48 AM MT mail to `/root`, B6946 (2) Step A block (`rest_t0`, `f=1216`, `t=46284`, including `eyeLookUp = 0.4170` that triggered B6946 (3)).

## 2. Pre-Run Forecast: Unread `before_p2` Nights of B6946 (1) (B6959 (2), STATED)

- Script: `pipeline/faces/b6946_diag_cuttail.ts` (`SET = before_p2_unread`; fixed `rawPitch` via `lookAtTick(..., SAL_SEAT, HEAD_NUMBERS_STATED)` + `addsAt(...)` with `maxInlineErrDeg` check).
- Nights (`3` unread nights of `before_p2`, omitting `night.first:9` already read in Start 1): `night.first:1987` (`113,921` ticks), `night.later:2` (`63,649` ticks), `night.later:3` (`93,128` ticks); `270,698` ticks total.
- Logs `(night, tick, dBefore, dAfter, pBefore, pAfter, action, cut, cutOf, laughSoundActive)` for `easeOut 16` beside `96` at `maxCutTailDeg` and every `nonLaughGt2` delta.
- Forecast: `75 s`, bound: `105 s`, disk gate: `/` free `>= 1,640 MB`, stop at `1,600 MB`.

## 3. What Sets Donnie's Upper Lid at the Two Cells (B6959 (3), MEASURED, 6 lines)

1. `src/scenes/donnie/built/man.ts:326-340` passes `donnie_head_mount`'s posed world `seat` and `.glb` `head.numbers` to `faceAt`, yielding `eyeLookUp = 0` at both `f=1216` (`t=2432`) and `t=46284` (`f=23142`).
2. `src/faces/live.ts:763-764` maps eye pitch to `eyeLookDown = 0.45` at `f=1216` and `eyeLookDown = 0.02857` at `t=46284`, with `eyeLookUp = 0` at both cells.
3. `src/faces/lids.ts:44-82` applies the non-additive downward-look drop (`eyeLookDown` owns the drop at `f=1216`, leaving `eyeBlink = 0`; `pitchLid` sets `eyeBlink = 0.044187` at `t=46284`).
4. `src/faces/lids.ts:83-88` leaves `eyeWide = 0` at both cells (`eyeWide` is `0` in rest and live shapes when `eyeLookUp = 0`).
5. `public/assets/heads/donnie_rough.glb` (and `donnie_film.glb`) holds Donnie's rest lid edge geometry and `eyeLookDown`/`eyeBlink`/`eyeWide` morph targets, which set the flat upper-lid silhouette even at `eyeBlink = 0.044`.
6. No head file is touched here; Donnie's lid and head path stays the lead's to pass on.
