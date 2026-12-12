# B6964 (3): Pre-Run Forecast (`scratch/faces-b6964-tail-beforeslong`)

- Scratch branch: `scratch/faces-b6964-tail-beforeslong` (off `scratch/faces-b6915-laugh-cap-96` at `1006bcd21ed45c62c13c8b158c2cc107f85b43d5`, leaving `1006bcd21` untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: scratch trial only — not offered, not laid, nothing called MET. No test file edited. `tests/faces.eye-disc-drawn.test.ts` (`film` half) stays NOT READ.
- Changed file: `src/faces/face.ts` (`laughCapAt`, lines `68-95`: scans `wm.beforesLong` from `i = 1` when `wm.cut`/`wm.cutOf` was cleared by a later action; `src/faces/types.ts` already inherits `ManState.beforesLong`, so no edit needed there).

## Forecasts (Pushed First, ONE Start Each, STATED)

1. **Start 1 — 4 unit test files** (`tests/faces.laugh-pitch-cap.test.ts`, `tests/faces.laugh-beat-squint.test.ts`, `tests/faces.lid-rule.test.ts`, `tests/faces.shapes-left-out.test.ts`): forecast `8 s`, bound `30 s`.
2. **Start 2 — `p1` tally** (`pipeline/faces/tally_b6915.ts /tmp/b6964_trial_p1.json trial_p1 0 4`): `night.first:2, 3, 5, 7`, forecast `70 s`, bound `105 s`.
3. **Start 3 — `p2` tally** (`pipeline/faces/tally_b6915.ts /tmp/b6964_trial_p2.json trial_p2 4 4`): `night.first:9, 1987, night.later:2, 3`, forecast `85 s`, bound `120 s`.
4. **Start 4 — `p3` tally** (`pipeline/faces/tally_b6915.ts /tmp/b6964_trial_p3.json trial_p3 8 4`): `night.later:5, 7, 9, 1987`, forecast `88 s`, bound `125 s`.
- Expected 12-night numbers (STATED): `nonLaughGt2 <= 27,291` (eliminating all `+7` mid-tail snaps vs `1006bcd21`'s `27,298`), `allGt2 ~ 27,374` (`~ -51` vs `before` `27,425`), `maxCutTailDeg = 6.5787` unchanged (active-to-cut jump at `face.ts:65` vs `90-92` not in scope of this change).
- Disk gate before every start: `/` free `>= 1,640 MB`, stop at `1,600 MB`.
