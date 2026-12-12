# B7013 (2)-(3): Trial Condition Note, Tally Coverage, and Node Argument-Check Forecast

- Branch: `scratch/faces-b6987-stills` (base: `scratch/faces-b6979-cuttail-entry` at `ca8375b75f14f9363b8a1d64bde7b645ef8515ea`, held untouched; earlier held/closed branches untouched).
- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`.
- Status: pushed before the B7013 (3) Node start — no page start; no head file touched; `tests/faces.eye-disc-drawn.test.ts` stays **NOT READ**; not offered, not laid, nothing called MET.
- B7003 timing miss recorded (MEASURED): Way B ran `104.3 s` against the `65 s` forecast (`110 s` bound), so the forecast fell short by `+39.3 s`.

## 1. B7013 (2) What `ca8375b75` Changes, Condition Check on the Six Cells, and Tally Coverage (No Start)

Three lines on what `ca8375b75` changes and on which condition (MEASURED from `src/faces/face.ts:62-97` and `src/faces/live.ts:409-425`):

1. In `src/faces/face.ts:62-97`, `ca8375b75` holds `ease = smooth01((tick - winSince) / 16)` through the end of an active laugh (no trailing 16-tick ease-out during the laugh), reads `wm.beforesLong` as well as `wm.cutOf` after a cut laugh so a chained non-laugh action does not drop the tail, and lengthens the post-cut ease-out from `16` ticks to `96` ticks (`LAUGH_PITCH_CAP_EASE_OUT_TICKS`).
2. Because `downHeadPitchCapDeg` (`src/faces/live.ts:409-425`) only clamps downward head pitch down toward `-2.0 deg` (`+30.0 deg` at `ease = 0`, `-2.0 deg` at `ease = 1`), `ca8375b75` changes drawn head pitch only when both conditions hold: (a) `ease` differs between base and `ca8375b75` (last `16` ticks of an active laugh, or post-cut tail ticks `cutAt < tick < cutAt + 96`), and (b) Sal's unclamped downward pitch exceeds `ca8375b75`'s tighter ceiling (`rawDownPitchDeg > cap_trial(ease)`, at minimum `> -2.0 deg`).
3. Whenever `rawDownPitchDeg <= -2.0 deg` (Sal is already looking up past `-2.0 deg`) or `tick` is `winSince` (`ease = 0`, `cap = +30.0 deg` on both builds), base and `ca8375b75` produce the exact same pitch and pixels.

Condition check on each of the six B7003 cells (`night.first`, `seed = 2`, `since = 9600`, `until = 9668`, MEASURED):

- `cut-8t (t = 9660)`, `downPitchDeg = -7.76 deg`: **NO** (`ease` differed, but `-7.76 deg < -2.0 deg`).
- `cut-4t (t = 9664)`, `downPitchDeg = -7.40 deg`: **NO** (`ease` differed, but `-7.40 deg < -2.0 deg`).
- `cut (t = 9668)`, `downPitchDeg = -7.49 deg`: **NO** (`-7.49 deg < -2.0 deg`).
- `cut+4t (t = 9672)`, `downPitchDeg = -6.78 deg`: **NO** (`ease` differed on post-cut tail, but `-6.78 deg < -2.0 deg`).
- `cut+8t (t = 9676)`, `downPitchDeg = -11.32 deg`: **NO** (`ease` differed on post-cut tail, but `-11.32 deg < -2.0 deg`).
- `short low (t = 9600)`, `downPitchDeg = +5.23 deg`: **NO** (`t = 9600` is `winSince`, so `ease = 0` and `cap = +30.0 deg` on both builds; `+5.23 deg < +30.0 deg`).

Twelve-night tally coverage as the print lies (MEASURED):

- `b6979_p1.json`, `b6979_p2.json`, and `b6979_p3.json` stored only aggregate counts and `under112Samples` (`night, since, until, dur, cut`) without per-laugh pitch, so the tally's print as it lies **cannot** list all laughs across the twelve nights where the condition holds ranked by pitch difference (`night, ticks, pitch`, most first). (Only two single-tick peak rows from `b6964_after_p1/p3.json` show `-2.0 deg` clamping directly: `night.first:7` cut at `t = 55948` and `night.later:1987` cut at `t = 93416`.)
- The **ONE Node start** that would produce the complete ranked list: a single 12-night Node pass comparing base `0743e0b4e` vs `ca8375b75` `turnAt` across every Sal laugh and its 96-tick post-cut tail, recording `night`, `since..until`, peak `tick`, `basePitchDeg`, `trialPitchDeg`, and `|deltaDeg|` for every laugh with `|deltaDeg| > 0`, sorted most first (forecast `235 s`, bound `300 s`, or `4` nights at `~70 s` per slice).

## 2. B7013 (3) Pre-Run Forecast and Bound (One Granted Node Start, STATED)

- Script: `pipeline/faces/b7013_node_arg_check.ts` (`startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true, captions: false })` + `played.set.shop.takeEndsAt(played.startTick + 18000 - 1)`, stepping `18,000` ticks and printing Sal's first laugh window and all laugh windows).
- Forecast: `10 s`, bound: `25 s`.
- Disk gate: `/` free `>= 1,640 MB`, stop at `1,600 MB`, report lowest free MB on `/`.
