# B6768 Pre-Draw Forecast, `/dev/shm` Plan, and Git Tree-Identity Check (`0743e0b4` vs `1345832c`)

- `agent/tripo-heads-in-game`: `c6afede2f05a744a56fac20bff3817c676bd317c`
- Line for every commit: `tests/faces.shapes-left-out`
- Branch: `scratch/faces-b6720-pitchlid-trial-a` (nothing offered, placed, or laid; sealed key untouched; no `src/` line beyond the guard at `1345832c`)
- Nothing is called MET.

## 1. B6768 (1): Donnie Open-Cards Moment (Page-Number Read, No Still) & Pre-Draw Forecast

Moment chosen from `hand.whole`, seed `1987`, `ticks: 2600` (read from the page with no still on `rough` tier, `--disable-dev-shm-usage`, `TMPDIR=/tmp`, MEASURED):
- **`frameNum = 1260`** (settled at cards, well past the `f = 1252` blink, steady through `1260..1280`):
  - `before` (`dist_b6425_tip`, `0743e0b4`): `eyeBlinkLeft = 0.000000`, `eyeBlinkRight = 0.000000`, `eyeLookDownLeft = 0.450000`, `eyeLookDownRight = 0.450000`, `eyeLookUpLeft = 0.000000`.
  - `guard` (`dist_b6749_guard`, `1345832c`): `eyeBlinkLeft = 0.000000`, `eyeBlinkRight = 0.000000`, `eyeLookDownLeft = 0.450000`, `eyeLookDownRight = 0.450000`, `eyeLookUpLeft = 0.000000`.
  - (Why `eyeBlink = 0` on both: at `eyeLookDown = 0.45`, `downEquiv = 0.9 * 0.45 = 0.405 >= 0.35`, so `pitchLid` already sat under `downEquiv` before the guard and stays `0` under the guard.)

Pre-draw forecast for the 4 stills (`donnie_{film,rough}_cards_f1260_{before,guard}.png`, `476x357`, `FOV 13.3`, `DIST 0.918`, one process, STATED):
- `film` (`4x`): `before` `R ~16 px` (`14..18 px`), `L ~16 px` (`14..18 px`); `guard` `R ~16 px` (`14..18 px`), `L ~16 px` (`14..18 px`); diff **`0 px`** on both eyes; **exact judge: NOT TOLD APART** (0 differing bytes).
- `rough` (`1x`): `before` `R ~15 px` (`13..17 px`), `L ~15 px` (`13..17 px`); `guard` `R ~15 px` (`13..17 px`), `L ~15 px` (`13..17 px`); diff **`0 px`** on both eyes; **exact judge: NOT TOLD APART** (0 differing bytes).

## 2. B6768 (2): `/dev/shm` at `21 MB`

- What the drawer needs in `/dev/shm`: Chromium with SwiftShader WebGL uses `/dev/shm` by default for shared-memory renderer/IPC buffers (`~64–128 MB` typical); `21 MB` is under its need and risks a `SIGBUS` renderer crash.
- Choice taken: **run the drawer with its shared memory on root** by passing `--disable-dev-shm-usage` to Chromium and setting `TMPDIR=/tmp` (root `/` has `4,254 MB` free), and writing the 4 stills (~`1.1 MB`) to `/tmp/b6768_donnie_cards` on root. Zero files removed from `/dev/shm`; no repo object store touched.
- Reading before draw: `/` `4,254 MB` free, `/dev/shm` `21 MB` free.

## 3. B6768 (3): Tree Identity Between `0743e0b4` and `1345832c` Outside `pipeline/faces` (Git Alone, No Run, MEASURED)

Paths differing between `0743e0b4` and `1345832c` outside `pipeline/faces` (`git diff --name-status 0743e0b4..1345832c -- ':!pipeline/faces'`):
- `M  src/faces/face.ts`
- `M  src/faces/live.ts`
- Count of other differing paths outside `pipeline/faces`: **0**.

14 test files of record (`sha256` at `0743e0b4` vs `1345832c`, all 14/14 **SAME** bytes):

| # | Test file | `0743e0b4` sha256 (12) | `1345832c` sha256 (12) | Same bytes |
|---:|---|---|---|---|
| 1 | `tests/faces.nod-lids.test.ts` | `2539a8843e4f` | `2539a8843e4f` | YES |
| 2 | `tests/faces.blink-tail-squeeze.test.ts` | `6094a45da78b` | `6094a45da78b` | YES |
| 3 | `tests/faces.vince-between-lines-rest.test.ts` | `da3f80879c0f` | `da3f80879c0f` | YES |
| 4 | `tests/faces.eased-step.test.ts` | `42a69da8b3ae` | `42a69da8b3ae` | YES |
| 5 | `tests/faces.lid-rule.test.ts` | `55864c1885d8` | `55864c1885d8` | YES |
| 6 | `tests/faces.vince-donnie-card-look.test.ts` | `c55cdc70682c` | `c55cdc70682c` | YES |
| 7 | `tests/faces.sal-card-look.test.ts` | `4ee32ec5c875` | `4ee32ec5c875` | YES |
| 8 | `tests/faces.donnie-m74-eye-aim.test.ts` | `7cf2f7322904` | `7cf2f7322904` | YES |
| 9 | `tests/faces.live.test.ts` | `a62c9cfa02a4` | `a62c9cfa02a4` | YES |
| 10 | `tests/faces.laugh.test.ts` | `69484ad01306` | `69484ad01306` | YES |
| 11 | `tests/faces.laugh-squeeze.test.ts` | `8bcc87376f13` | `8bcc87376f13` | YES |
| 12 | `tests/faces.smile-scowl.test.ts` | `3006992162af` | `3006992162af` | YES |
| 13 | `tests/faces.sal-whole-blink.test.ts` | `87a8670fa59f` | `87a8670fa59f` | YES |
| 14 | `tests/faces.eye-disc-drawn.test.ts` | `c4eb7d0fe5fa` | `c4eb7d0fe5fa` | YES |

Plain answer: the new commit's tree (the net 2-file change laid on `0743e0b4`), outside `pipeline/faces`, has **identical bytes at every single path** to the tree of `1345832c` that was read and tested; **0 files** must be run again on it due to tree differences outside `pipeline/faces`.
